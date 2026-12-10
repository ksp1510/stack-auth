// Base-path helpers so the app works both at "/" (dev) and under a sub-path
// such as "/react-ts/" (Vercel build, set via Vite's --base flag).
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/** "/home" -> "/react-ts/home" */
export function toUrl(path: string): string {
  return BASE + path;
}

/** Current app route without the base prefix, e.g. "/home". */
export function routePath(): string {
  const p = window.location.pathname;
  const rest = BASE && p.startsWith(BASE) ? p.slice(BASE.length) : p;
  return rest || "/";
}

/** Absolute URL for an app route, e.g. for Auth0 redirect_uri. */
export function absUrl(path: string): string {
  return window.location.origin + toUrl(path);
}
