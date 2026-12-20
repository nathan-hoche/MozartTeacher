/**
 * Optional sub-path prefix for static hosting (e.g. GitHub Pages project sites
 * live under `/<repo>/`). Empty for the root-hosted Android/Capacitor build.
 * Set `NEXT_PUBLIC_BASE_PATH=/MozartTeacher` at build time to enable it.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-absolute public asset URL with the configured base path. */
export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}
