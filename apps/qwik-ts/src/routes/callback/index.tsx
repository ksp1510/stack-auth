import { component$, useVisibleTask$ } from "@builder.io/qwik";
import { type DocumentHead, useNavigate } from "@builder.io/qwik-city";
import { errorMessage, getAuth, LABEL, NOTICE_KEY, toUrl } from "~/lib/auth";

/** Auth0 redirects here with ?code&state (or ?error); finish the sign-in, then go on. */
export default component$(() => {
  const nav = useNavigate();

  useVisibleTask$(async () => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (error) {
      const description = params.get("error_description");
      sessionStorage.setItem(NOTICE_KEY, error === "access_denied" ? "Login cancelled." : `${error}${description ? `: ${description}` : ""}`);
      await nav(toUrl("/"), { replaceState: true });
      return;
    }
    if (!params.has("code") || !params.has("state")) {
      await nav(toUrl("/"), { replaceState: true });
      return;
    }
    try {
      const auth = await getAuth();
      await auth.handleRedirectCallback();
      await nav(toUrl("/home/"), { replaceState: true });
    } catch (e) {
      sessionStorage.setItem(NOTICE_KEY, errorMessage(e));
      await nav(toUrl("/"), { replaceState: true });
    }
  });

  return (
    <main class="app">
      <section class="card">
        <div class="title">Signing you in…</div>
        <div class="sub">Handling the Auth0 callback</div>
        <div class="small">If this page doesn't move along, your callback URL probably doesn't match Auth0's settings.</div>
      </section>
    </main>
  );
});

export const head: DocumentHead = { title: `Signing in · ${LABEL}` };
