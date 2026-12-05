# jQuery (TS) — stack-auth

- Vite + jQuery 4 (TypeScript)
- Auth0 Universal Login (redirect flow, Authorization Code + PKCE) through the shared `@stack-auth/auth-spa` SDK

## Dev

```bash
cp .env.example .env
pnpm -C ../../ --filter jquery-ts dev
```

Runs at http://localhost:5191. Auth0 must allow callback `http://localhost:5191/callback`, logout `http://localhost:5191/` and web origin `http://localhost:5191`.

## Build

```bash
pnpm -C ../../ --filter jquery-ts build
pnpm -C ../../ --filter jquery-ts preview
```

