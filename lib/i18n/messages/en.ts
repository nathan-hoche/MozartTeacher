import type { Messages } from "./fr";

// English catalog. Typed as `Messages`, so this file is checked against the
// French one: missing keys fail the build.
export const en: Messages = {
  meta: {
    home: "Mozart Teacher — learn piano from zero",
    lessons: "Lessons — Mozart Teacher",
    reading: "Read notes — Mozart Teacher",
    play: "Play a piece — Mozart Teacher",
    setup: "Audio setup — Mozart Teacher",
    description:
      "Eight short lessons, a microphone-based note reader, and pieces to play. Learn to read music and play it on your own piano, from zero.",
  },

  nav: {
    lessons: "Lessons",
    reading: "Read notes",
    play: "Play",
    micOn: "Listening",
    micStarting: "Opening mic…",
    micDenied: "Mic blocked",
    micOff: "Mic off",
    micOnShort: "Live",
    micOffShort: "Mic",
    startListening: "Let the app hear your piano",
    stopListening: "Stop listening",
    language: "Language",
    settings: "Settings",
  },

  footer: {
    privacy: "Audio is analysed in your browser. Nothing is recorded, stored, or uploaded.",
    settings: "Settings",
    tagline: "Made for practising at your own keys",
  },

  common: {
    minutes: "{{count}} min",
    noteCount_one: "{{count}} note",
    noteCount_other: "{{count}} notes",
    start: "Start",
    continue: "Continue",
    finish: "Finish",
    skip: "Skip",
    hearIt: "♪ Hear it",
    showKey: "Show me the key",
    hideKey: "Hide key",
    level: "Level {{level}}",
    lessonNumber: "Lesson {{number}}",
    exactOctave: "exact octave",
    anyOctave: "any octave",
  },

  home: {
    eyebrow: "From zero, at your own piano",
    hero1: "Music looks like",
    hero2: "a secret code.",
    hero3: "It isn't.",
    intro:
      "Eight short lessons take you from finding middle C to playing your first melody. The app listens through your microphone, so you practise on your real piano — no MIDI cable, no guesswork, no teacher required.",
    startLesson: "Start: {{title}}",
    continueLesson: "Continue: {{title}}",
    tryReading: "Try reading a note",
    firstLessonHint: "Lesson 1 takes about six minutes. You can do it tonight.",
    progressLine_one: "{{completed}} of {{total}} lessons complete · {{count}} day streak",
    progressLine_other: "{{completed}} of {{total}} lessons complete · {{count}} day streak",
    noMic: "No microphone? The computer keyboard works as a fallback:",
    keyboardLegend: "= C D E F G A B C",
    mapTitle: "Your piano map",
    mapText: "Every C is just left of a group of two black keys. Click a key to hear it.",
    mapLink: "Lesson 1: find your way around →",
    toolReadingTitle: "Sight-reading drill",
    toolReadingText:
      "A note appears on the staff. Play it. Tracks accuracy and how quickly you recognise each one.",
    toolReadingCta: "Open drill →",
    toolPlayTitle: "Play a piece",
    toolPlayText:
      "Pieces graded by level, from the simplest to the fullest. The music waits for you to find each key.",
    toolPlayCta: "Open player →",
    toolSetupTitle: "Audio setup",
    toolSetupText:
      "Check the app can hear your piano clearly, choose where to place your laptop, and see live pitch detection.",
    toolSetupCta: "Open setup →",
    statStreak: "Day streak",
    statAnswered: "Notes answered",
    statAccuracy: "Accuracy",
  },

  path: {
    title: "The path",
    subtitle: "Short, sequential, and built to be played — not just read.",
    complete: "{{completed}} / {{total}} complete",
    levelFoundation: "Foundation",
    levelReading: "Reading",
    levelPlaying: "Playing",
    levelTitle1: "Find the notes",
    levelTitle2: "Read the page",
    levelTitle3: "Play music",
    best: "best {{percent}}%",
    drill: "drill",
    readingOnly: "reading",
  },

  mic: {
    title: "Microphone",
    live: "live",
    off: "off",
    clarity: "{{hz}} Hz · {{percent}}% clear",
    waiting: "waiting for a note",
    notListening: "not listening",
    listening: "Listening",
    enable: "Let the app hear your piano",
    opening: "Opening microphone…",
    privacy:
      "Allow microphone access when your browser asks. Nothing is recorded or uploaded — the audio is analysed in this tab and thrown away.",
    errorDenied:
      "Microphone permission was blocked. Allow it in the address bar, then try again.",
    errorNotFound: "No microphone found. Check that one is connected.",
    errorGeneric:
      "Couldn't open the microphone. Close other apps using it and try again.",
    errorUnsupported: "This browser can't access the microphone.",
  },

  keyboard: {
    aria: "Piano keyboard",
    range: "Keyboard from {{low}} to {{high}}",
  },

  drill: {
    sightReading: "Sight-reading drill",
    findNote: "Find the note",
    ready: "Ready?",
    step1Staff:
      "A note appears on the staff. Work out its name, then play it on your piano.",
    step1Play: "A note name appears. Find and play that key on your piano.",
    step2:
      "The app listens through your microphone and tells you what it heard. Wrong notes are fine — they're how the app learns what to drill next.",
    step3:
      "{{count}} notes per round. You can stop anytime; progress is saved in this browser.",
    start: "Start ({{count}} notes)",
    micOffHint:
      "Without a microphone you can answer by clicking the on-screen keys, or with A S D F G on your computer keyboard.",
    roundComplete: "Round complete",
    resultClean: "That was clean.",
    resultSolid: "Solid work.",
    resultLearning: "Good — wrong notes teach more.",
    accuracy: "Accuracy",
    bestStreak: "Best streak",
    avgAnswer: "Avg. answer",
    seconds: "{{value}}s",
    weakest: "Weakest note this round: {{note}}. It has been weighted into your next round.",
    again: "Again",
    trebleClef: "Treble clef",
    bassClef: "Bass clef",
    playThisNote: "Play this note",
    whichNote: "Which note is this? Play it.",
    findByName: "Find it by name — the hint below can help.",
    playPiano: "Play your piano — listening",
    micOffBar: "Microphone off — click a key or use A–K on your keyboard",
    streak: "Streak",
    answered: "Answered",
    best: "Best",
    readingTip: "Reading tip",
    tipStaff:
      "Don't guess by shape. Anchor on a note you know — middle C, or the nearest line — then count up one step for each line or space.",
    tipPlay:
      "Find a group of two black keys. C is the white key just to the left. Then walk up the white keys: C, D, E, F, G, A, B.",
    yourNotes: "Your notes",
    correct: "Yes — {{note}}",
    wrong: "You played {{played}}. The answer is {{target}} — {{distance}}.",
    sameNote: "the same note",
    above: "higher",
    below: "lower",
    oneKey: "one key {{direction}}",
    keysAway: "{{count}} keys {{direction}}",
    octaveAway: "an octave {{direction}}",
  },

  player: {
    start: "Start — the music waits for you",
    listenFirst: "♪ Listen first",
    noteCountBpm: "{{count}} notes · {{bpm}} bpm when you're ready for the pulse",
    noteOf: "Note {{current}} of {{total}}",
    showNames: "Show names",
    hideNames: "Hide names",
    playNote: "Play {{note}} — the highlighted note.",
    correct: "Yes — keep going",
    hearThisNote: "♪ Hear this note",
    doneEyebrow: "You played it",
    doneClean:
      "Every note, first time. Now try it with the metronome at a slow tempo — even playing is the next skill.",
    doneErrors_one:
      "{{count}} wrong note on the way. That's normal; play it twice more and it'll disappear.",
    doneErrors_other:
      "{{count}} wrong notes on the way. That's normal; play it twice more and they'll disappear.",
    playAgain: "Play again",
    hearWhole: "♪ Hear the whole piece",
  },

  metronome: {
    start: "Start metronome",
    stop: "Stop",
    bpm: "{{bpm}} bpm",
    hint: "Four beats per bar, accent on beat one. Count out loud: 1 – 2 – 3 – 4.",
    tempo: "Tempo in beats per minute",
  },

  reading: {
    eyebrow: "Practice",
    title: "Read notes, not shapes",
    intro:
      "Notes appear one at a time. Play each one on your piano and the app tells you what it heard. It quietly tracks which notes you miss or hesitate on, and brings those back more often.",
    range: "Range",
    trebleOctave: "Treble · C4–C5",
    trebleOctaveNote: "the beginner range",
    trebleLines: "Treble · lines",
    trebleLinesNote: "E G B D F",
    trebleSpaces: "Treble · spaces",
    trebleSpacesNote: "F A C E",
    bassOctave: "Bass · C3–C4",
    bassOctaveNote: "left-hand range",
    bassLines: "Bass · lines",
    bassLinesNote: "G B D F A",
    exactOctave: "Require the exact octave",
    roundLength: "Round length",
  },

  playPage: {
    eyebrow: "Repertoire",
    title: "Play a real piece",
    intro:
      "In wait mode the music stops at every note until you play it. Nothing runs away from you, so you can hunt for the key, read the staff, and keep the shape of the melody in your ear.",
    pulseTitle: "Then add the pulse",
    pulseText:
      "Once the notes are under your fingers, play them with the metronome — one note per click to start, then two clicks per note, then the real rhythm.",
  },

  songbook: {
    eyebrow: "Repertoire",
    title: "The songbook",
    intro:
      "Pieces graded by level, from the simplest to the fullest. Each one stops at every note until you play it.",
    all: "All levels",
    level: "Level {{level}}",
    notes: "{{count}} notes",
    new: "New",
    best: "Best {{percent}}%",
    back: "← Songbook",
    categoryChildren: "Children's songs",
    categoryTraditional: "Traditional",
    categoryClassical: "Classical",
    categoryChristmas: "Christmas",
  },

  learn: {
    eyebrow: "Curriculum",
    title: "Eight lessons, in order",
    intro:
      "Each lesson is one idea plus one thing to play. Do them in sequence: reading music is cumulative, and skipping the keyboard geography makes everything after it harder.",
    howTitle: "How to practise",
    how1Title: "Little and often",
    how1Text:
      "Ten focused minutes a day beats an hour on Sunday. Your hands need sleep between sessions, not volume.",
    how2Title: "Slow is fast",
    how2Text:
      "If you make a mistake, the tempo is too high. Slow down until you can play it evenly, then raise it slightly.",
    how3Title: "Wrong notes are data",
    how3Text:
      "The app uses your misses to decide what to drill next. Don't skip a note to protect your score.",
  },

  lessonUI: {
    back: "← All lessons",
    complete: "complete",
    best: "best {{percent}}%",
    nowPlay: "Now play it",
    nowPlayText: "Your turn at the keys. This is what makes it stick.",
    finished: "Finished reading?",
    finishedText:
      "No drill in this lesson — mark it complete when the ideas feel clear.",
    markComplete: "Mark as complete",
    completed: "Completed ✓",
    previous: "Previous",
    next: "Next",
    keepGoing: "Keep going",
    playFull: "Play a full piece →",
    tryAgain: "Try again",
    nextLabel: "Next: {{title}}",
  },

  settings: {
    eyebrow: "Preferences",
    title: "Settings",
    intro: "Choose how the app names notes, and which language it speaks.",
    noteNamesTitle: "Note names",
    noteNamesText:
      "Everything follows this choice: keyboard, staff, exercises and feedback.",
    lettersName: "Letters",
    lettersDesc: "C, D, E… the international notation.",
    solfegeName: "Solfège",
    solfegeDesc: "do, ré, mi… the French system.",
    numbersName: "Numbers",
    numbersDesc: "1 = C, 2 = D… octave as a superscript.",
    octaveNote: "The digit is the octave: 4 is middle C (C4).",
    languageTitle: "Language",
    languageText:
      "The interface and lessons are available in French and English. French is the default.",
    progressTitle: "Progress",
    progressText:
      "{{count}} notes answered · {{percent}}% accuracy. Stored only in this browser.",
    reset: "Reset progress",
    resetConfirm: "Yes, erase it",
    cancel: "Cancel",
    audioTitle: "Audio",
    audioText: "Check that the app can hear your piano, and watch live pitch detection.",
    audioLink: "Open audio setup →",
  },

  setup: {
    eyebrow: "Setup",
    title: "Make sure it can hear you",
    intro:
      "Your piano has no MIDI output, so the app listens through the microphone. A laptop microphone is plenty — a phone or USB mic is better. Nothing is recorded.",
    step1Title: "Place the laptop",
    step1Text:
      "Put it within a metre of the piano, lid open, speakers facing away from the keys. Sound reflects off hard surfaces, so a soft surface behind you helps.",
    step2Title: "Allow the microphone",
    step2Text:
      "Click the button and accept the browser prompt. If you blocked it by accident, use the microphone icon in the address bar to reset the permission.",
    step3Title: "Play one note at a time",
    step3Text:
      "Detection is monophonic: single notes are rock solid, chords are not (yet). Let each note ring for about half a second.",
    liveTitle: "Live check",
    liveText: "Play middle C on your piano. The card should show C4.",
    hearC4: "♪ Hear a reference C4",
    lastNote: "Last note heard",
    ready: "That's middle C — you're ready.",
    wrong: "Not C4. Try the white key left of a group of two black keys.",
    waiting: "Waiting for you to play…",
    micOff: "Microphone is off.",
    engineTitle: "Audio engine",
    fieldMic: "Microphone",
    fieldPiano: "Piano sound",
    fieldRate: "Sample rate",
    fieldPitch: "Pitch engine",
    listening: "Listening",
    opening: "Opening…",
    off: "Off",
    sampled: "Recorded grand piano",
    loading: "Loading samples…",
    synth: "Synth fallback (offline)",
    notStarted: "Not started",
    progressTitle: "Progress",
    progressText:
      "{{count}} notes answered · {{percent}}% accuracy. Stored only in this browser.",
    reset: "Reset progress",
    resetConfirm: "Yes, erase it",
    cancel: "Cancel",
    troubleTitle: "If it isn't hearing you",
    troubleQ1: "It shows the wrong note, usually one octave off",
    troubleA1:
      "Low notes have weak fundamentals, so the detector can lock onto a harmonic. Play closer to the laptop, or play an octave higher while practising. C4–C6 is the most reliable range.",
    troubleQ2: "The meter stays flat",
    troubleA2:
      "Check the browser prompt was accepted, that no other app is using the mic, and that the input isn't muted in your system sound settings.",
    troubleQ3: "It hears the app's own piano sounds",
    troubleA3:
      "If you play reference tones through speakers, the microphone can hear them. Use headphones, or keep the app volume low while practising.",
    troubleQ4: "Notes are detected twice",
    troubleA4:
      "A sustained note with heavy reverb can retrigger. Stop the note cleanly (lift the key) and give about half a second before the next one.",
    troubleQ5: "It can't hear quiet playing",
    troubleA5:
      "The detector has a volume floor around −42 dBFS. Play at a normal practice volume; very soft playing may need a closer mic.",
  },
};
