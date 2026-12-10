import { $, component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { type DocumentHead, useNavigate } from "@builder.io/qwik-city";
import type { UserProfile } from "@stack-auth/auth-spa";
import { getAuth, LABEL, LANDING, logoutUri, toUrl } from "~/lib/auth";

export default component$(() => {
  const nav = useNavigate();
  const loading = useSignal(true);
  const user = useSignal<UserProfile | null>(null);

  useVisibleTask$(async () => {
    try {
      const auth = await getAuth();
      if (!(await auth.isAuthenticated())) {
        await nav(toUrl("/"), { replaceState: true });
        return;
      }
      user.value = (await auth.getUser()) ?? null;
      loading.value = false;
    } catch {
      await nav(toUrl("/"), { replaceState: true });
    }
  });

  const logout = $(async () => (await getAuth()).logout(logoutUri()));

  return (
    <main class="app">
      <section class="card wide">
        <header class="head">
          <div>
            <div class="title">Home</div>
            <div class="sub">{LABEL} · Authenticated area</div>
          </div>
          <button class="btn" type="button" onClick$={logout}>
            Logout
          </button>
        </header>

        {loading.value ? (
          <div class="small">Loading…</div>
        ) : (
          <>
            <div class="grid">
              <div class="box">
                <div class="k">Authenticated</div>
                <div class="v">Yes</div>
              </div>
              <div class="box">
                <div class="k">User</div>
                <div class="v">{String(user.value?.name || user.value?.email || "—")}</div>
              </div>
            </div>

            <div class="panel">
              <div class="panelTitle">Profile JSON</div>
              <pre>{JSON.stringify(user.value ?? {}, null, 2)}</pre>
            </div>

            <a class="link" href={LANDING}>
              Back to landing
            </a>
          </>
        )}
      </section>
    </main>
  );
});

export const head: DocumentHead = { title: `Home · ${LABEL}` };
