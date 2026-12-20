"use client";

import * as Tone from "tone";
import { PitchDetector } from "pitchy";
import { frequencyToMidi, midiToName } from "./music";
import { withBasePath } from "./base-path";

export type MicState = "idle" | "starting" | "on" | "denied" | "error" | "unsupported";
export type PianoState = "idle" | "loading" | "ready" | "fallback";
export type MicErrorCode = "denied" | "notFound" | "generic" | "unsupported" | null;

export type PitchFrame = {
  midi: number;
  freq: number;
  clarity: number;
  rms: number;
  at: number;
};

export type NoteEvent = PitchFrame & {
  name: string;
  /** Where the note came from: the microphone or a MIDI device. */
  source?: "mic" | "midi";
};

export type EngineState = {
  mic: MicState;
  piano: PianoState;
  errorCode: MicErrorCode;
  sampleRate: number;
};

const INITIAL: EngineState = { mic: "idle", piano: "idle", errorCode: null, sampleRate: 0 };

const SALAMANDER = withBasePath("/audio/salamander/");
const SAMPLE_NOTES = [
  "A1", "C2", "D#2", "F#2",
  "A2", "C3", "D#3", "F#3",
  "A3", "C4", "D#4", "F#4",
  "A4", "C5", "D#5", "F#5",
  "A5", "C6", "D#6", "F#6",
  "A6", "C7",
];

/**
 * One audio engine for the whole app:
 *  - Tone.js sampler for a real recorded piano (with a synth fallback)
 *  - Tone.Clock for a drift-free metronome
 *  - pitchy (McLeod Pitch Method) on the microphone signal
 *
 * Lives outside React so navigating between pages doesn't kill the mic stream
 * or restart the AudioContext.
 */
class Engine {
  private state: EngineState = INITIAL;
  private stateSubs = new Set<() => void>();
  private frameSubs = new Set<(frame: PitchFrame | null) => void>();
  private noteSubs = new Set<(event: NoteEvent) => void>();
  private levelSubs = new Set<(rms: number) => void>();
  private onsetSubs = new Set<(at: number) => void>();
  private lastEnergyOnsetAt = 0;
  private rmsBaseline = 0;

  private sampler: Tone.Sampler | null = null;
  private synth: Tone.PolySynth | null = null;
  private clickSynth: Tone.Synth | null = null;
  private lastClickTime = 0;
  private pianoStarted = false;

  private clock: Tone.Clock | null = null;
  private beatIndex = 0;
  private metronomeTimers = new Set<number>();
  private sequencePart: Tone.Part<{ time: number; midi: number; duration: number }> | null = null;

  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private detector: PitchDetector<Float32Array> | null = null;
  private raf = 0;
  private lastAnalysis = 0;
  /** Ignore microphone input while the app's own reference/demo audio rings. */
  private selfAudioUntil = 0;

  // frame histogram -> discrete note onsets
  private candidateMidi = -1;
  private candidateFreq = 0;
  private stableFrames = 0;
  private lastOnsetAt = 0;
  private lastEmittedMidi = -1;
  private lastFrameAt = 0;

  private held = new Set<number>();

  // ---------------------------------------------------------------- state
  getState = (): EngineState => this.state;

  subscribe = (callback: () => void) => {
    this.stateSubs.add(callback);
    return () => {
      this.stateSubs.delete(callback);
    };
  };

  private setState(patch: Partial<EngineState>) {
    this.state = { ...this.state, ...patch };
    this.stateSubs.forEach((fn) => fn());
  }

  onFrame(cb: (frame: PitchFrame | null) => void) {
    this.frameSubs.add(cb);
    return () => {
      this.frameSubs.delete(cb);
    };
  }

  onNote(cb: (event: NoteEvent) => void) {
    this.noteSubs.add(cb);
    return () => {
      this.noteSubs.delete(cb);
    };
  }

  onLevel(cb: (rms: number) => void) {
    this.levelSubs.add(cb);
    return () => {
      this.levelSubs.delete(cb);
    };
  }

  /** Energy attacks (claps, key presses) for the rhythm trainer. */
  onOnset(cb: (at: number) => void) {
    this.onsetSubs.add(cb);
    return () => {
      this.onsetSubs.delete(cb);
    };
  }

  // ---------------------------------------------------------------- piano
  /** Must be called from a user gesture (click / key press) to unlock audio. */
  async unlock() {
    if (Tone.getContext().state !== "running") {
      await Tone.start();
    }
    if (!this.pianoStarted) {
      this.pianoStarted = true;
      this.loadPiano();
      this.setState({ sampleRate: Tone.getContext().sampleRate });
    }
  }

  private loadPiano() {
    const urls: Record<string, string> = {};
    for (const note of SAMPLE_NOTES) {
      urls[note] = `${note.replace("#", "s")}.mp3`;
    }

    this.setState({ piano: "loading" });
    try {
      this.sampler = new Tone.Sampler({
        urls,
        baseUrl: SALAMANDER,
        release: 1.6,
        attack: 0.001,
        onload: () => this.setState({ piano: "ready" }),
        onerror: () => this.setState({ piano: "fallback" }),
      }).toDestination();
      this.sampler.volume.value = -3;
    } catch {
      this.setState({ piano: "fallback" });
    }
  }

  private getSynth(): Tone.PolySynth {
    if (!this.synth) {
      this.synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle" },
        envelope: { attack: 0.004, decay: 0.5, sustain: 0.18, release: 1.1 },
        volume: -10,
      }).toDestination();
    }
    return this.synth;
  }

  private trigger(midi: number, duration: number, velocity: number, when: number) {
    const note = Tone.Frequency(midi, "midi").toNote();
    // The app's own piano is audible through the microphone on laptop speakers.
    // Suppress mic note/onset tracking while a reference tone or demo note rings,
    // otherwise the trainer grades the app instead of the player.
    this.selfAudioUntil = Math.max(
      this.selfAudioUntil,
      performance.now() + Math.max(0, duration) * 1000 + 1000,
    );
    if (this.sampler && this.state.piano === "ready") {
      this.sampler.triggerAttackRelease(note, duration, when, velocity);
    } else {
      this.getSynth().triggerAttackRelease(note, duration, when, velocity);
    }
  }

  /** Play a reference tone. `duration` is in seconds. */
  noteOn(midi: number, duration = 1.6, velocity = 0.8) {
    void this.unlock();
    this.trigger(midi, duration, velocity, Tone.now() + 0.01);
  }

  /** Play several notes together, for chord and harmony training. */
  chordOn(midis: number[], duration = 1.8, velocity = 0.7) {
    void this.unlock();
    const when = Tone.now() + 0.01;
    midis.forEach((midi) => this.trigger(midi, duration, velocity, when));
  }

  /**
   * Play a whole piece as a demonstration and return its length in seconds.
   *
   * The notes are positioned on the audio clock through the Transport, not with
   * `setTimeout` + `noteOn` (the previous approach). Timers lost the first notes:
   * they were queued while the AudioContext was still suspended, so they piled
   * up at the frozen context time and came out as one chord — or not at all —
   * the moment it resumed. Timer scheduling also drifts once the tab is
   * throttled. Going through the Transport keeps the grid exact and lets
   * `stopSequence` cancel the notes that have not sounded yet.
   */
  async playSequence(
    tracks: { midi: number; beats: number; midis?: number[] }[][],
    bpm: number,
    isCancelled?: () => boolean,
  ): Promise<number> {
    await this.unlock();
    // Unlocking the AudioContext is asynchronous: the caller may have started a
    // drill (or left the page) in the meantime, so never schedule after that.
    if (isCancelled?.()) return 0;
    this.stopSequence();

    const secondsPerBeat = 60 / bpm;
    const events: { time: number; midi: number; duration: number }[] = [];
    let length = 0;

    for (const track of tracks) {
      let offset = 0;
      for (const entry of track) {
        const duration = Math.max(0.12, entry.beats * secondsPerBeat * 0.95);
        const midis = entry.midis && entry.midis.length > 0 ? entry.midis : [entry.midi];
        // Chord tones share one onset; each becomes its own scheduled event.
        midis.forEach((midi) => {
          events.push({ time: offset, midi, duration });
        });
        offset += entry.beats * secondsPerBeat;
      }
      length = Math.max(length, offset);
    }
    if (events.length === 0) return 0;

    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
    transport.position = 0;
    this.sequencePart = new Tone.Part<
      { time: number; midi: number; duration: number }
    >((time, event) => {
      this.trigger(event.midi, event.duration, 0.8, time);
    }, events).start(0);
    transport.start();
    return length;
  }

  /** Silence a running `playSequence`, including notes still in the future. */
  stopSequence() {
    if (!this.sequencePart) return;
    this.sequencePart.dispose();
    this.sequencePart = null;
    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
    this.sampler?.releaseAll();
    this.synth?.releaseAll();
  }

  private getClickSynth(): Tone.Synth {
    if (!this.clickSynth) {
      this.clickSynth = new Tone.Synth({
        oscillator: { type: "square" },
        envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
        volume: -16,
      }).toDestination();
    }
    return this.clickSynth;
  }

  click(accent = false, time?: number) {
    void this.unlock();
    // Tone.Synth refuses a start time that is not strictly later than the
    // previous one. Restarting the metronome quickly can hand us a time that
    // overlaps the last click, so keep the clock monotonic.
    const at = Math.max(time ?? Tone.now(), this.lastClickTime + 0.001);
    this.lastClickTime = at;
    this.getClickSynth().triggerAttackRelease(accent ? "C6" : "G5", 0.04, at, accent ? 1 : 0.6);
  }

  // ---------------------------------------------------------------- metronome
  startMetronome(bpm: number, beatsPerBar: number, onBeat: (beat: number, count: number) => void) {
    void this.unlock();
    this.stopMetronome();
    this.beatIndex = 0;
    const clock = new Tone.Clock((time) => {
      const beat = this.beatIndex % beatsPerBar;
      const count = this.beatIndex;
      this.click(beat === 0, time);
      // UI callbacks go through a timer aligned to the audio clock: Tone's draw
      // loop can drop events when the tab is throttled (and read a stale index).
      const delay = Math.max(0, (time - Tone.now()) * 1000);
      const timer = window.setTimeout(() => {
        this.metronomeTimers.delete(timer);
        onBeat(beat, count);
      }, delay);
      this.metronomeTimers.add(timer);
      this.beatIndex++;
    }, bpm / 60);
    clock.start();
    this.clock = clock;
  }

  setMetronomeBpm(bpm: number) {
    if (this.clock) this.clock.frequency.value = bpm / 60;
  }

  stopMetronome() {
    if (this.clock) {
      this.clock.stop();
      this.clock.dispose();
      this.clock = null;
    }
    this.metronomeTimers.forEach((timer) => window.clearTimeout(timer));
    this.metronomeTimers.clear();
  }

  // ---------------------------------------------------------------- input
  async startMic(): Promise<void> {
    if (this.state.mic === "on" || this.state.mic === "starting") return;
    if (!navigator.mediaDevices?.getUserMedia) {
      this.setState({ mic: "unsupported", errorCode: "unsupported" });
      return;
    }

    this.setState({ mic: "starting", errorCode: null });
    try {
      await this.unlock();
      const raw = Tone.getContext().rawContext as AudioContext;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // Never process an instrument signal: these three wreck pitch tracking.
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
        },
        video: false,
      });
      this.stream = stream;

      const source = raw.createMediaStreamSource(stream);
      const analyser = raw.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      // A silent path to the destination keeps the graph "live" in every browser.
      const mute = raw.createGain();
      mute.gain.value = 0;
      source.connect(mute);
      mute.connect(raw.destination);

      const detector = PitchDetector.forFloat32Array(analyser.fftSize);
      detector.minVolumeDecibels = -42;
      detector.clarityThreshold = 0.86;

      this.analyser = analyser;
      this.detector = detector;
      this.buffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      this.setState({ mic: "on", sampleRate: raw.sampleRate });
      this.loop();
    } catch (error) {
      // A failure after getUserMedia (e.g. graph creation) must not leave the
      // microphone live while the UI says error.
      this.stream?.getTracks().forEach((track) => track.stop());
      this.stream = null;
      this.analyser = null;
      this.detector = null;
      this.buffer = null;
      const name = (error as DOMException)?.name ?? "";
      const denied = name === "NotAllowedError" || name === "SecurityError";
      const errorCode: MicErrorCode = denied
        ? "denied"
        : name === "NotFoundError"
          ? "notFound"
          : "generic";
      this.setState({ mic: denied ? "denied" : "error", errorCode });
    }
  }

  /**
   * Capture a short microphone clip and decode it for polyphonic analysis.
   * MediaRecorder is used instead of a ScriptProcessor so the existing live
   * pitch loop is not disturbed.
   */
  async recordClip(durationMs = 1400): Promise<AudioBuffer> {
    await this.unlock();
    if (!this.stream) throw new Error("Start the microphone first.");
    if (typeof MediaRecorder === "undefined") {
      throw new Error("This browser cannot record audio.");
    }
    // Never capture the app's own reference tone or demo tail.
    const wait = this.selfAudioUntil - performance.now();
    if (wait > 0) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, wait));
    }
    const raw = Tone.getContext().rawContext as AudioContext;
    const recorder = new MediaRecorder(this.stream);
    const chunks: Blob[] = [];
    return new Promise<AudioBuffer>((resolve, reject) => {
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => reject(new Error("Could not record the clip."));
      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const data = await blob.arrayBuffer();
          const buffer = await raw.decodeAudioData(data.slice(0));
          resolve(buffer);
        } catch (error) {
          reject(error);
        }
      };
      recorder.start();
      window.setTimeout(() => recorder.stop(), durationMs);
    });
  }

  stopMic() {
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.analyser = null;
    this.detector = null;
    this.buffer = null;
    this.candidateMidi = -1;
    this.lastEmittedMidi = -1;
    this.lastFrameAt = 0;
    this.held.clear();
    this.lastOnsetAt = 0;
    this.lastEnergyOnsetAt = 0;
    this.rmsBaseline = 0;
    // Clear meters immediately; otherwise the UI keeps showing the last note.
    this.frameSubs.forEach((cb) => cb(null));
    this.levelSubs.forEach((cb) => cb(0));
    this.setState({ mic: "idle", errorCode: null });
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const analyser = this.analyser;
    const buffer = this.buffer;
    const detector = this.detector;
    if (!analyser || !buffer || !detector) return;

    const now = performance.now();
    if (now - this.lastAnalysis < 22) return; // ~45 analyses per second
    this.lastAnalysis = now;
    const appAudio = now < this.selfAudioUntil;

    analyser.getFloatTimeDomainData(buffer);

    let sum = 0;
    for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
    const rms = Math.sqrt(sum / buffer.length);
    this.levelSubs.forEach((cb) => cb(rms));

    if (
      !appAudio &&
      rms > 0.012 &&
      rms > this.rmsBaseline * 1.8 &&
      now - this.lastEnergyOnsetAt > 140
    ) {
      this.lastEnergyOnsetAt = now;
      // A fresh attack re-arms pitch tracking, so repeated notes are not
      // ignored just because the previous pitch is still ringing.
      this.lastEmittedMidi = -1;
      this.candidateMidi = -1;
      this.stableFrames = 0;
      this.onsetSubs.forEach((cb) => cb(now));
    }
    this.rmsBaseline = this.rmsBaseline * 0.85 + rms * 0.15;

    const [freq, clarity] = detector.findPitch(buffer, analyser.context.sampleRate);

    let frame: PitchFrame | null = null;
    if (freq > 0 && clarity > 0.7) {
      frame = {
        midi: Math.round(frequencyToMidi(freq)),
        freq,
        clarity,
        rms,
        at: now,
      };
    }

    this.frameSubs.forEach((cb) => cb(frame));
    if (frame && !appAudio) {
      this.track(frame);
    } else if (!frame && now - this.lastFrameAt > 260) {
      this.lastEmittedMidi = -1;
      this.candidateMidi = -1;
      this.stableFrames = 0;
    }
  };

  /** Turn a stream of frames into "a note was played" onsets. */
  private track(frame: PitchFrame) {
    this.lastFrameAt = frame.at;

    const samePitch =
      this.candidateMidi >= 0 &&
      Math.abs(12 * Math.log2(frame.freq / this.candidateFreq)) < 0.35;

    if (samePitch) {
      this.stableFrames++;
      this.candidateFreq = this.candidateFreq * 0.7 + frame.freq * 0.3;
    } else {
      this.candidateMidi = frame.midi;
      this.candidateFreq = frame.freq;
      this.stableFrames = 1;
    }

    const settled = this.stableFrames >= 3;
    const changed = this.candidateMidi !== this.lastEmittedMidi;
    const retrigger = frame.at - this.lastOnsetAt > 80;

    if (settled && changed && retrigger) {
      const midi = this.candidateMidi;
      this.lastEmittedMidi = midi;
      this.lastOnsetAt = frame.at;
      const event: NoteEvent = {
        ...frame,
        midi,
        name: midiToName(midi),
        source: "mic",
      };
      this.noteSubs.forEach((cb) => cb(event));
      this.held.add(midi);
      window.setTimeout(() => this.held.delete(midi), 500);
    }
  }

  isHeld(midi: number): boolean {
    return this.held.has(midi);
  }
}

let instance: Engine | null = null;

export function getEngine(): Engine {
  if (!instance) instance = new Engine();
  return instance;
}

export type { Engine };
