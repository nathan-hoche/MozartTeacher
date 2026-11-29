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

  const clearTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  useEffect(
    () => () => {
      clearTimer();
      recorder.current?.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  const start = async () => {
    setError(null);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      stream.current = media;
      const next = new MediaRecorder(media);
      recorder.current = next;
      chunks.current = [];
      next.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      next.onstop = () => {
        const blob = new Blob(chunks.current, { type: next.mimeType || "audio/webm" });
        if (url) URL.revokeObjectURL(url);
        setUrl(URL.createObjectURL(blob));
        media.getTracks().forEach((track) => track.stop());
        stream.current = null;
        clearTimer();
        setRecording(false);
      };
      next.start();
      setRecording(true);
      setSeconds(0);
      timer.current = setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      setError(t("recorder.error"));
      setRecording(false);
    }
  };

  const stop = () => {
    recorder.current?.stop();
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
