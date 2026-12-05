# jQuery (JS) — stack-auth

- Vite + jQuery 4 (JavaScript)
- Auth0 Universal Login (redirect flow, Authorization Code + PKCE) through the shared `@stack-auth/auth-spa` SDK

## Dev

```bash
cp .env.example .env
pnpm -C ../../ --filter jquery-js dev
```

Runs at http://localhost:5190. Auth0 must allow callback `http://localhost:5190/callback`, logout `http://localhost:5190/` and web origin `http://localhost:5190`.

## Build

```bash
pnpm -C ../../ --filter jquery-js build
pnpm -C ../../ --filter jquery-js preview
```

