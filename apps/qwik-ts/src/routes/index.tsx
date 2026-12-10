import { $, component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { type DocumentHead, useNavigate } from "@builder.io/qwik-city";
import { errorMessage, getAuth, LABEL, LANDING, LOGIN_TARGET, maskedConfig, missingConfig, NOTICE_KEY, PORT, toUrl } from "~/lib/auth";

export default component$(() => {
  const nav = useNavigate();
  const missing = missingConfig();
  const notice = useSignal("");
  const initError = useSignal("");
  const busy = useSignal(false);

  useVisibleTask$(async () => {
    const msg = sessionStorage.getItem(NOTICE_KEY);
    if (msg) {
      notice.value = msg;
      sessionStorage.removeItem(NOTICE_KEY);
    }
    if (missing.length) return;
    try {
      const auth = await getAuth();
      // Already signed in: go straight to home.
      if (await auth.isAuthenticated()) await nav(toUrl("/home/"), { replaceState: true });
    } catch (e) {
      initError.value = errorMessage(e);
    }
  });

  const go = $(async (kind: "login" | "signup") => {
    busy.value = true;
    try {
      const auth = await getAuth();
      await (kind === "signup" ? auth.signup(LOGIN_TARGET) : auth.login(LOGIN_TARGET));
    } catch (e) {
      notice.value = errorMessage(e);
      busy.value = false;
    }
  });

  if (missing.length) {
    return (
      <main class="app">
        <section class="card wide" style={{ borderColor: "rgba(239,68,68,.35)", background: "rgba(239,68,68,.08)" }}>
          <div class="title">stack-auth: {LABEL} config error</div>
          <div class="sub">Missing required environment variables. Update the app's .env and rebuild (or restart the dev server).</div>
          <div class="panel">
            <div class="panelTitle">Missing</div>
            <pre>{missing.join("\n")}</pre>
          </div>
          <div class="panel">
            <div class="panelTitle">Current values (masked)</div>
            <pre>{maskedConfig()}</pre>
          </div>
          <div class="small">
            Auth0 must allow callback http://localhost:{PORT}/callback, web origin http://localhost:{PORT} and logout http://localhost:{PORT}/.
          </div>
        </section>
      </main>
    );
  }

  return (
    <main class="app">
      <section class="card">
        <header class="head">
          <div>
            <div class="title">{LABEL}</div>
            <div class="sub">Auth0 Universal Login · Google · No backend</div>
          </div>
          <a class="ghost" href={LANDING}>
            Landing
          </a>
        </header>

        <div class="actions">
          <button class="btn primary" type="button" disabled={busy.value} onClick$={() => go("login")}>
            Login
          </button>
          <button class="btn" type="button" disabled={busy.value} onClick$={() => go("signup")}>
            Sign up
          </button>
        </div>

        <div class="divider">
          <span>or</span>
        </div>

        {/* Google is a provider button inside Universal Login. */}
        <button class="btn google" type="button" disabled={busy.value} onClick$={() => go("login")}>
          Continue with Google
        </button>

        {(notice.value || initError.value) && (
          <div class="status warn" style={{ marginTop: "14px" }}>
            <span>{initError.value ? `Auth initialization failed: ${initError.value}` : notice.value}</span>
          </div>
        )}

        <p class="hint">Email/password and Google sign-in both happen inside Auth0 Universal Login. Your app never sees passwords.</p>
      </section>
    </main>
  );
});

export const head: DocumentHead = { title: `${LABEL} · stack-auth` };
