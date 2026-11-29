"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export function Recorder({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const starting = useRef(false);
  const mounted = useRef(true);
  const urlRef = useRef<string | null>(null);

  const clearTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimer();
      if (recorder.current && recorder.current.state !== "inactive") {
        recorder.current.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const start = async () => {
    if (starting.current || recording) return;
    starting.current = true;
    setError(null);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (!mounted.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      let next: MediaRecorder;
      try {
        next = new MediaRecorder(media);
      } catch {
        media.getTracks().forEach((track) => track.stop());
        stream.current = null;
        throw new Error("recorder unsupported");
      }
      recorder.current = next;
      chunks.current = [];
      next.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      next.onstop = () => {
        const blob = new Blob(chunks.current, { type: next.mimeType || "audio/webm" });
        media.getTracks().forEach((track) => track.stop());
        if (stream.current === media) stream.current = null;
        clearTimer();
        if (!mounted.current) return;
        const nextUrl = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = nextUrl;
        setUrl(nextUrl);
        setRecording(false);
      };
      next.start();
      setRecording(true);
      setSeconds(0);
      timer.current = setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      if (stream.current) {
        stream.current.getTracks().forEach((track) => track.stop());
        stream.current = null;
      }
      if (mounted.current) {
        setError(t("recorder.error"));
        setRecording(false);
      }
    } finally {
      starting.current = false;
    }
  };

  const stop = () => {
    if (recorder.current && recorder.current.state !== "inactive") {
      recorder.current.stop();
    }
  };

  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-brass">
            {t("recorder.title")}
          </p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
            {t("recorder.intro")}
          </p>
        </div>
        <button
          type="button"
          className={recording ? "btn btn-ghost px-3 py-1.5 text-xs text-rose" : "btn btn-ghost px-3 py-1.5 text-xs"}
          onClick={() => (recording ? stop() : void start())}
        >
          {recording ? t("recorder.stop", { seconds }) : t("recorder.start")}
        </button>
      </div>

      {error ? <p className="mt-3 text-xs text-rose">{error}</p> : null}

      {url ? (
        <div className="mt-4 space-y-2">
          <audio controls src={url} className="w-full" />
          <a href={url} download="mozart-teacher-practice.webm" className="text-xs text-brass hover:underline">
            {t("recorder.download")}
          </a>
        </div>
      ) : null}
    </div>
  );
}
