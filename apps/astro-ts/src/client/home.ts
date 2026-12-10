import { toUrl } from "../base";
import { auth, logoutUri, initAuthOnce } from "../auth";

const loadingEl = document.getElementById("loading");
const contentEl = document.getElementById("content");
const userLabelEl = document.getElementById("userLabel");
const profileJsonEl = document.getElementById("profileJson");
const logoutBtn = document.getElementById("logout") as HTMLButtonElement | null;

function setLoading(loading: boolean): void {
  if (loadingEl) loadingEl.hidden = !loading;
  if (contentEl) contentEl.hidden = loading;
}

(async () => {
  setLoading(true);
  await initAuthOnce();

  if (!(await auth.isAuthenticated())) {
    window.location.replace(toUrl("/"));
    return;
  }

  const user = await auth.getUser();
  if (userLabelEl) userLabelEl.textContent = user?.name || user?.email || "—";
  if (profileJsonEl) profileJsonEl.textContent = JSON.stringify(user ?? {}, null, 2);
  setLoading(false);
})().catch(() => window.location.replace(toUrl("/")));

logoutBtn?.addEventListener("click", async () => {
  await initAuthOnce();
  auth.logout(logoutUri);
});
