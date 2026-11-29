import { NOTE_FORMAT_COOKIE, type NoteFormat } from "./notes";

/** Persist the choice where the server can see it (kept out of components). */
export function persistNoteFormat(format: NoteFormat) {
  document.cookie = `${NOTE_FORMAT_COOKIE}=${format}; path=/; max-age=31536000; samesite=lax`;
}
