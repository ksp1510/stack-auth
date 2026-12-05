# Qwik (JS) — stack-auth

- Qwik City (JavaScript), prerendered to static pages
- Auth0 Universal Login (redirect flow, Authorization Code + PKCE) through the shared `@stack-auth/auth-spa` SDK

## Dev

```bash
cp .env.example .env
pnpm -C ../../ --filter qwik-js dev
```

Runs at http://localhost:5188. Auth0 must allow callback `http://localhost:5188/callback`, logout `http://localhost:5188/` and web origin `http://localhost:5188`.

## Build

```bash
pnpm -C ../../ --filter qwik-js build
pnpm -C ../../ --filter qwik-js preview
```

## How it works

Qwik renders on a server by default; this app has no backend, like the other stacks. `pnpm build` (`qwik build`) prerenders `/`, `/callback` and `/home` to static HTML in `dist/` with the static adapter, and all Auth0 calls run in the browser (`useVisibleTask$`, with the SDK imported lazily in `src/lib/auth`). Serve `dist/` from any static host; `pnpm preview` does that locally, answering `/callback` from `dist/callback/index.html` like a static host would.
