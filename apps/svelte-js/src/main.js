// apps/svelte-js/src/main.js
import "./style.css";
import App from "./App.svelte";
import { auth } from "./auth";
import { mount } from "svelte";
import { syncRoute } from "./router";
import { toUrl, routePath } from "./base";

function env(key) {
  return import.meta.env[key] ?? "";
}

const required = [
  "VITE_AUTH0_DOMAIN",
  "VITE_AUTH0_CLIENT_ID"
];

(async () => {
  const missing = required.filter((k) => !env(k));

  if (!missing.length) {
    await auth.init();

    const url = new URL(window.location.href);
    const err = url.searchParams.get("error");
    const desc = url.searchParams.get("error_description") ?? "";
    const hasAuthParams = url.searchParams.has("code") && url.searchParams.has("state");

    // Cancel/error callback -> store notice and go login
    if (err) {
      sessionStorage.setItem(
        "stackauth_notice",
        err === "access_denied" ? "Login cancelled." : `${err}${desc ? ": " + desc : ""}`
      );
      window.history.replaceState({}, "", toUrl("/"));
    }

    // Success callback -> handle and go home
    if (hasAuthParams) {
      try {
        await auth.handleRedirectCallback();
        window.history.replaceState({}, "", toUrl("/home"));
      } catch (e) {
        const msg = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
        sessionStorage.setItem("stackauth_notice", msg);
        window.history.replaceState({}, "", toUrl("/"));
      }
    }

    // If someone manually visits /callback with no params, bounce to login
    if (routePath() === "/callback" && !err && !hasAuthParams) {
      window.history.replaceState({}, "", toUrl("/"));
    }
  }

  const target = document.getElementById("app");
  if (!target) throw new Error("Missing #app mount element in index.html");

  mount(App, { target });

  // IMPORTANT: ensure the router store reflects whatever replaceState did above
  syncRoute();
})();
