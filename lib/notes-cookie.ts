import { isNoteFormat, NOTE_FORMAT_COOKIE, type NoteFormat } from "./notes";

/** Persist the choice for the client-side preference provider. */
export function persistNoteFormat(format: NoteFormat) {
  document.cookie = `${NOTE_FORMAT_COOKIE}=${format}; path=/; max-age=31536000; samesite=lax`;
}

export function readNoteFormatCookie(): NoteFormat | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${NOTE_FORMAT_COOKIE}=`));
  if (!match) return null;
  const value = match.split("=")[1];
  return isNoteFormat(value) ? value : null;
}
