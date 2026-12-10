import "./style.css";
import $ from "jquery";
import type { UserProfile } from "@stack-auth/auth-spa";
import { auth, logoutUri } from "./auth";
import { toUrl, routePath } from "./base";

const LABEL = "jQuery (TS)";
const PORT = 5191;
const LANDING = "http://localhost:3000/";
const NOTICE_KEY = "stackauth_notice";
const REQUIRED = ["VITE_AUTH0_DOMAIN", "VITE_AUTH0_CLIENT_ID"] as const;

type Route = "/" | "/callback" | "/home";

const $app = $("#app");

// ---- helpers ----------------------------------------------------------------

function env(key: string): string {
  return (import.meta.env[key] as string | undefined) ?? "";
}

function mask(value: string): string {
  if (!value) return "(empty)";
  if (value.length <= 8) return "********";
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

function message(e: unknown): string {
  return e instanceof Error ? `${e.name}: ${e.message}` : String(e);
}

function currentRoute(): Route {
  const p = routePath();
  return p === "/callback" || p === "/home" ? p : "/";
}

function navigate(to: Route, replace = false): void {
  if (replace) window.history.replaceState({}, "", toUrl(to));
  else window.history.pushState({}, "", toUrl(to));
  void render();
}

function setNotice(msg: string): void {
  sessionStorage.setItem(NOTICE_KEY, msg);
}

function takeNotice(): string | null {
  const msg = sessionStorage.getItem(NOTICE_KEY);
  if (msg) sessionStorage.removeItem(NOTICE_KEY);
  return msg;
}

/** A card with a title, subtitle and an optional element on the right. Text is always set with .text(). */
function card(title: string, subtitle: string, right?: JQuery, wide = false): { card: JQuery; body: JQuery } {
  const $card = $("<section>").addClass("card").toggleClass("wide", wide);
  const $head = $("<header>").addClass("head").appendTo($card);
  $("<div>")
    .append($("<div>").addClass("title").text(title), $("<div>").addClass("sub").text(subtitle))
    .appendTo($head);
  if (right) $head.append(right);
  const $body = $("<div>").appendTo($card);
  $app.empty().append($("<main>").addClass("app").append($card));
  return { card: $card, body: $body };
}

function panel(title: string, content: string): JQuery {
  return $("<div>").addClass("panel").append($("<div>").addClass("panelTitle").text(title), $("<pre>").text(content));
}

// ---- screens ----------------------------------------------------------------

function renderConfigError(missing: readonly string[]): void {
  const { card: $card, body } = card(`stack-auth: ${LABEL} config error`, "Missing required environment variables. Update apps/jquery-ts/.env and restart the dev server.", undefined, true);
  $card.css({ borderColor: "rgba(239,68,68,.35)", background: "rgba(239,68,68,.08)" });
  body.append(
    panel("Missing", missing.join("\n")),
    panel(
      "Current values (masked)",
      JSON.stringify(
        {
          VITE_AUTH0_DOMAIN: env("VITE_AUTH0_DOMAIN") || "(empty)",
          VITE_AUTH0_CLIENT_ID: mask(env("VITE_AUTH0_CLIENT_ID")),
          VITE_AUTH0_REDIRECT_URI: env("VITE_AUTH0_REDIRECT_URI") || "(empty)",
          VITE_AUTH0_LOGOUT_URI: env("VITE_AUTH0_LOGOUT_URI") || "(empty)"
        },
        null,
        2
      )
    ),
    $("<div>")
      .addClass("small")
      .text(`Auth0 must allow callback http://localhost:${PORT}/callback, web origin http://localhost:${PORT} and logout http://localhost:${PORT}/.`)
  );
}

function renderInitError(error: unknown): void {
  const { card: $card, body } = card(`stack-auth: ${LABEL} init error`, "Auth initialization failed (usually a URL mismatch or blocked cookies/storage).");
  $card.css({ borderColor: "rgba(245,158,11,.35)", background: "rgba(245,158,11,.08)" });
  body.append(panel("Error", message(error)));
}

function renderLogin(): void {
  const landing = $("<a>").addClass("ghost").attr("href", LANDING).text("Landing");
  const { body } = card(LABEL, "Auth0 Universal Login · Google · No backend", landing);
  const target = { appState: { target: "/home" } };

  const $buttons = $("<div>").addClass("actions");
  const button = (label: string, primary = false) =>
    $("<button>").attr("type", "button").addClass("btn").toggleClass("primary", primary).text(label);
  const $login = button("Login", true).appendTo($buttons);
  const $signup = button("Sign up").appendTo($buttons);
  const $google = button("Continue with Google").addClass("google");
  const $all = $login.add($signup).add($google);

  const go = (action: () => Promise<void>) => async () => {
    $all.prop("disabled", true);
    try {
      await action();
    } catch (e) {
      showNotice(message(e));
      $all.prop("disabled", false);
    }
  };
  $login.on("click", go(() => auth.login(target)));
  $signup.on("click", go(() => auth.signup(target)));
  // Google is a provider button inside Universal Login.
  $google.on("click", go(() => auth.login(target)));

  const $notice = $("<div>").addClass("status warn").css("margin-top", "14px").hide();
  function showNotice(msg: string): void {
    $notice.empty().append($("<span>").text(msg)).show();
  }
  const pending = takeNotice();
  if (pending) showNotice(pending);

  body.append(
    $buttons,
    $("<div>").addClass("divider").append($("<span>").text("or")),
    $google,
    $notice,
    $("<p>").addClass("hint").text("Email/password and Google sign-in both happen inside Auth0 Universal Login. Your app never sees passwords.")
  );
}

function renderCallback(): void {
  const { body } = card("Signing you in…", "Handling the Auth0 callback");
  body.append($("<div>").addClass("small").text("If this page doesn't move along, your callback URL probably doesn't match Auth0's settings."));
}

async function renderHome(): Promise<void> {
  const $logout = $("<button>").attr("type", "button").addClass("btn").text("Logout");
  $logout.on("click", () => auth.logout(logoutUri));
  const { body } = card("Home", `${LABEL} · Authenticated area`, $logout, true);
  body.append($("<div>").addClass("small").text("Loading…"));

  if (!(await auth.isAuthenticated())) {
    navigate("/", true);
    return;
  }
  const user: UserProfile | undefined = await auth.getUser();

  const box = (k: string, v: string) => $("<div>").addClass("box").append($("<div>").addClass("k").text(k), $("<div>").addClass("v").text(v));
  body.empty().append(
    $("<div>").addClass("grid").append(box("Authenticated", "Yes"), box("User", String(user?.name || user?.email || "—"))),
    panel("Profile JSON", JSON.stringify(user ?? {}, null, 2)),
    $("<a>").addClass("link").attr("href", LANDING).text("Back to landing")
  );
}

async function render(): Promise<void> {
  const route = currentRoute();
  if (route === "/home") await renderHome();
  else if (route === "/callback") renderCallback();
  else renderLogin();
}

// ---- start ------------------------------------------------------------------

async function start(): Promise<void> {
  const missing = REQUIRED.filter((k) => !env(k));
  if (missing.length) {
    renderConfigError(missing);
    return;
  }

  try {
    await auth.init();
  } catch (e) {
    renderInitError(e);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const error = params.get("error");
  if (error) {
    const description = params.get("error_description");
    setNotice(error === "access_denied" ? "Login cancelled." : `${error}${description ? `: ${description}` : ""}`);
    window.history.replaceState({}, "", toUrl("/"));
  } else if (params.has("code") && params.has("state")) {
    renderCallback();
    try {
      await auth.handleRedirectCallback();
      window.history.replaceState({}, "", toUrl("/home"));
    } catch (e) {
      setNotice(message(e));
      window.history.replaceState({}, "", toUrl("/"));
    }
  } else if (currentRoute() === "/callback") {
    // Opened /callback directly, without a code: nothing to complete.
    window.history.replaceState({}, "", toUrl("/"));
  }

  $(window).on("popstate", () => void render());
  await render();
}

void start();
