/** What the screens show: this app's name and port. */
export const LABEL = "Qwik (JS)";
export const PORT = 5188;
export const LANDING = "http://localhost:3000/";
export const NOTICE_KEY = "stackauth_notice";
export const LOGIN_TARGET = { appState: { target: "/home" } };

const env = import.meta.env;
const REQUIRED = ["VITE_AUTH0_DOMAIN", "VITE_AUTH0_CLIENT_ID"];

/** Base path the app is served from: "" in dev, e.g. "/qwik-ts" on Vercel (Vite's `base`). */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/** "/home/" -> "/qwik-ts/home/" */
export function toUrl(path) {
  return BASE + path;
}

/** Where Auth0 returns after logout. Browser only (pages are prerendered on the server). */
export function logoutUri() {
  return env.VITE_AUTH0_LOGOUT_URI || `${window.location.origin}${toUrl("/")}`;
}

/** Environment variables that are missing (checked at build time, since Vite inlines them). */
export function missingConfig() {
  return REQUIRED.filter((key) => !env[key]);
}

export function maskedConfig() {
  const clientId = env.VITE_AUTH0_CLIENT_ID ?? "";
  return JSON.stringify(
    {
      VITE_AUTH0_DOMAIN: env.VITE_AUTH0_DOMAIN || "(empty)",
      VITE_AUTH0_CLIENT_ID: !clientId ? "(empty)" : clientId.length <= 8 ? "********" : `${clientId.slice(0, 4)}…${clientId.slice(-4)}`,
      VITE_AUTH0_REDIRECT_URI: env.VITE_AUTH0_REDIRECT_URI || "(empty)",
      VITE_AUTH0_LOGOUT_URI: env.VITE_AUTH0_LOGOUT_URI || "(empty)"
    },
    null,
    2
  );
}

let client = null;

/**
 * The shared Auth0 client, created and initialised once, in the browser only. Pages are
 * prerendered at build time, so the SDK is imported lazily and never runs on the server.
 */
export function getAuth() {
  client ??= import("@stack-auth/auth-spa").then(async ({ AuthService }) => {
    const auth = new AuthService({
      domain: env.VITE_AUTH0_DOMAIN,
      clientId: env.VITE_AUTH0_CLIENT_ID,
      redirectUri: env.VITE_AUTH0_REDIRECT_URI || `${window.location.origin}${toUrl("/callback")}`,
      audience: env.VITE_AUTH0_AUDIENCE || undefined
    });
    await auth.init();
    return auth;
  });
  return client;
}

export function errorMessage(e) {
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}
