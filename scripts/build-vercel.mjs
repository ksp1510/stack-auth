#!/usr/bin/env node
// Builds every app under its own sub-path and assembles a single static site
// in .vercel-out/ for Vercel:
//
//   /              -> apps/landing
//   /react-ts/     -> apps/react-ts
//   /angular-js/   -> apps/angular-js
//   ...
//
// Usage: node scripts/build-vercel.mjs [app ...]   (no args = all apps)

import { execSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, ".vercel-out");

// kind: how the app is built. dist: where its build output lands (relative to the app).
const APPS = {
  "core-js": { kind: "vite" },
  "core-sass-js": { kind: "vite" },
  "core-ts": { kind: "vite" },
  "react-js": { kind: "vite" },
  "react-ts": { kind: "vite" },
  "solid-js": { kind: "vite" },
  "solid-ts": { kind: "vite" },
  "svelte-js": { kind: "vite" },
  "svelte-ts": { kind: "vite" },
  "vue-js": { kind: "vite" },
  "vue-ts": { kind: "vite" },
  "astro-js": { kind: "astro" },
  "astro-ts": { kind: "astro" },
  "jquery-js": { kind: "vite" },
  "jquery-ts": { kind: "vite" },
  "qwik-js": { kind: "qwik", dist: "dist/qwik-js" },
  "qwik-ts": { kind: "qwik", dist: "dist/qwik-ts" },
  "angular-js": { kind: "angular", dist: "dist/angular-js/browser" },
  "angular-ts": { kind: "angular", dist: "dist/angular-ts/browser" }
};

const only = process.argv.slice(2);
const selected = only.length ? only : Object.keys(APPS);

function run(cmd, cwd, extraEnv = {}) {
  console.log(`\n$ (${cwd.replace(ROOT, "")}) ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, NG_CLI_ANALYTICS: "false", ...extraEnv } });
}

rmSync(OUT, { recursive: true, force: true });

// Landing page at the root.
run("pnpm exec vite build", join(ROOT, "apps/landing"));
cpSync(join(ROOT, "apps/landing/dist"), OUT, { recursive: true });

for (const name of selected) {
  const app = APPS[name];
  if (!app) throw new Error(`Unknown app: ${name}`);
  const dir = join(ROOT, "apps", name);
  const base = `/${name}/`;

  if (app.kind === "vite") run(`pnpm exec vite build --base ${base}`, dir);
  else if (app.kind === "astro") run(`pnpm exec astro build --base ${base}`, dir);
  // `qwik build` runs several Vite builds; they read the base path from STACK_AUTH_BASE.
  else if (app.kind === "qwik") run("pnpm run build", dir, { STACK_AUTH_BASE: base });
  else if (app.kind === "angular") run(`pnpm exec ng build --base-href ${base}`, dir);

  cpSync(join(dir, app.dist ?? "dist"), join(OUT, name), { recursive: true });
}

// The apps link back to the landing page at http://localhost:3000/ (dev).
// In the deployed site the landing page is the site root.
function rewriteLandingLinks(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) rewriteLandingLinks(p);
    else if (/\.(html|js|mjs)$/.test(entry)) {
      const s = readFileSync(p, "utf8");
      if (s.includes("http://localhost:3000/")) writeFileSync(p, s.replaceAll("http://localhost:3000/", "/"));
    }
  }
}
rewriteLandingLinks(OUT);

if (!existsSync(join(OUT, "index.html"))) throw new Error("Build produced no index.html");
console.log(`\nBuilt ${selected.length} apps + landing into ${OUT}`);
