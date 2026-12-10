import { createSignal } from "solid-js";
import { toUrl, routePath } from "./base";

function getPath() {
  const p = routePath();
  if (p === "/callback" || p === "/home" || p === "/") return p;
  return "/";
}

const [currentPath, setCurrentPath] = createSignal(getPath());

export { currentPath };

export function navigate(path) {
  window.history.pushState({}, "", toUrl(path));
  setCurrentPath(path);
}

window.addEventListener("popstate", () => setCurrentPath(getPath()));
