import { cookies } from "next/headers";
import type { Locale } from "@/lib/i18n/config";
import { NOTE_FORMAT_COOKIE, resolveNoteFormat, type NoteFormat } from "./notes";

/** The note-naming system for this request (French default: solfège). */
export async function getNoteFormat(locale: Locale): Promise<NoteFormat> {
  const store = await cookies();
  return resolveNoteFormat(store.get(NOTE_FORMAT_COOKIE)?.value, locale);
}
