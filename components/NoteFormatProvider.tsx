"use client";

import { createContext, useContext } from "react";
import type { NoteFormat } from "@/lib/notes";

const NoteFormatContext = createContext<NoteFormat>("letters");

export function NoteFormatProvider({
  format,
  children,
}: {
  format: NoteFormat;
  children: React.ReactNode;
}) {
  return <NoteFormatContext.Provider value={format}>{children}</NoteFormatContext.Provider>;
}

/** How the app should print note names: letters, solfège or numbers. */
export function useNoteFormat(): NoteFormat {
  return useContext(NoteFormatContext);
}
