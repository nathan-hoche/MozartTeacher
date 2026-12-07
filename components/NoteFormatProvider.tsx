"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { resolveNoteFormat, type NoteFormat } from "@/lib/notes";
import { persistNoteFormat, readNoteFormatCookie } from "@/lib/notes-cookie";
import { useLocale } from "@/lib/i18n/client";

type NoteFormatContextValue = {
  format: NoteFormat;
  setFormat: (format: NoteFormat) => void;
};

const NoteFormatContext = createContext<NoteFormatContextValue>({
  format: "letters",
  setFormat: () => {},
});

export function NoteFormatProvider({
  initialFormat = "solfege",
  children,
}: {
  initialFormat?: NoteFormat;
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const [format, setFormatState] = useState<NoteFormat>(initialFormat);
  const explicit = useRef(false);

  useEffect(() => {
    const stored = readNoteFormatCookie();
    if (stored) {
      explicit.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormatState(stored);
      return;
    }
    if (!explicit.current) {
      setFormatState(resolveNoteFormat(undefined, locale));
    }
  }, [locale]);

  const setFormat = useCallback((next: NoteFormat) => {
    persistNoteFormat(next);
    explicit.current = true;
    setFormatState(next);
  }, []);

  return (
    <NoteFormatContext.Provider value={{ format, setFormat }}>
      {children}
    </NoteFormatContext.Provider>
  );
}

/** How the app should print note names: letters, solfège or numbers. */
export function useNoteFormat(): NoteFormat {
  return useContext(NoteFormatContext).format;
}

export function useSetNoteFormat(): (format: NoteFormat) => void {
  return useContext(NoteFormatContext).setFormat;
}
