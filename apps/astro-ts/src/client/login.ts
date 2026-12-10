import { toUrl } from "../base";
import { auth, initAuthOnce } from "../auth";

const target = { appState: { target: "/home" } };

const loginBtn = document.getElementById("login") as HTMLButtonElement | null;
const signupBtn = document.getElementById("signup") as HTMLButtonElement | null;
const googleBtn = document.getElementById("google") as HTMLButtonElement | null;
const noticeWrap = document.getElementById("noticeWrap");
const noticeEl = document.getElementById("notice");

function showNotice(msg: string): void {
  if (!noticeWrap || !noticeEl) return;
  noticeWrap.hidden = !msg;
  noticeEl.textContent = msg;
}

function setBusy(busy: boolean): void {
  for (const btn of [loginBtn, signupBtn, googleBtn]) if (btn) btn.disabled = busy;
}

async function run(action: () => Promise<void>): Promise<void> {
  try {
    setBusy(true);
    await initAuthOnce();
    await action();
  } catch (e) {
    showNotice(e instanceof Error ? e.message : String(e));
  } finally {
    setBusy(false);
  }
}

(async () => {
  const msg = sessionStorage.getItem("stackauth_notice");
  sessionStorage.removeItem("stackauth_notice");
  showNotice(msg ?? "");

  await initAuthOnce();
  // Already signed in: go straight to home.
  if (await auth.isAuthenticated()) window.location.replace(toUrl("/home"));
})().catch((e: unknown) => showNotice(e instanceof Error ? e.message : String(e)));

loginBtn?.addEventListener("click", () => run(() => auth.login(target)));
signupBtn?.addEventListener("click", () => run(() => auth.signup(target)));
// Google is a provider button inside Universal Login.
googleBtn?.addEventListener("click", () => run(() => auth.login(target)));
