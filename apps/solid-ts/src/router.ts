import { createSignal } from "solid-js";
import { toUrl, routePath } from "./base";

export type Route = "/" | "/callback" | "/home";

function getPath(): Route {
  const p = routePath();
  if (p === "/callback" || p === "/home" || p === "/") return p as Route;
  return "/";
}

const [currentPath, setCurrentPath] = createSignal<Route>(getPath());

export { currentPath };

export function navigate(path: Route): void {
  window.history.pushState({}, "", toUrl(path));
  setCurrentPath(path);
}

window.addEventListener("popstate", () => setCurrentPath(getPath()));
