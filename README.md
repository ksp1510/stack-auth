# stack-auth (monorepo)

The same secure sign-in, implemented in every major front-end stack: 19 reference apps (JavaScript and TypeScript variants) using Auth0 Universal Login with Authorization Code + PKCE, plus a landing page that links them all. No backend.

## Apps

| App | Stack | Port |
| --- | --- | --- |
| `landing` | Landing page linking every app (no auth) | 3000 |
| `core-ts` | HTML + TypeScript | 5173 |
| `react-ts` | React (TS) | 5174 |
| `core-js` | HTML + JavaScript | 5175 |
| `core-sass-js` | HTML + Sass + JavaScript | 5176 |
| `react-js` | React (JS) | 5177 |
| `angular-ts` | Angular (TS) | 5178 |
| `angular-js` | Angular (JS) | 5179 |
| `vue-js` | Vue (JS) | 5180 |
| `vue-ts` | Vue (TS) | 5181 |
| `svelte-js` | Svelte 5 (JS) | 5182 |
| `svelte-ts` | Svelte 5 (TS) | 5183 |
| `solid-js` | SolidJS (JS) | 5184 |
| `solid-ts` | SolidJS (TS) | 5185 |
| `astro-js` | Astro (JS) | 5186 |
| `astro-ts` | Astro (TS) | 5187 |
| `qwik-js` | Qwik City (JS), prerendered to static pages | 5188 |
| `qwik-ts` | Qwik City (TS), prerendered to static pages | 5189 |
| `jquery-js` | jQuery 4 (JS) | 5190 |
| `jquery-ts` | jQuery 4 (TS) | 5191 |

Every app has the same three screens: **login** (Login, Sign up, Continue with Google), **callback** (finishes the redirect; a cancelled login returns to the login screen with a notice) and **home** (the signed-in user's profile, and Logout).

## Shared packages

- `packages/auth-spa`: `AuthService`, a small wrapper over `@auth0/auth0-spa-js` (`init`, `login`, `signup`, `handleRedirectCallback`, `isAuthenticated`, `getUser`, `getAccessToken`, `logout`). Every app except Angular uses it; the Angular apps use `@auth0/auth0-angular`, Auth0's Angular SDK.
- `packages/ui-tokens`: shared design tokens.

## Prereqs

- Node.js 20+
- pnpm 9 (`corepack enable`, or `npx pnpm@9`)

## Auth0 settings

One Auth0 application (`stack-auth`, type **Single Page Application**) serves every app. Enable the **Google** social connection and a **Database** connection (email/password).

For each app you run, add its port (5173 to 5191) to:

- **Allowed Callback URLs:** `http://localhost:<port>/callback`
- **Allowed Logout URLs:** `http://localhost:<port>/`
- **Allowed Web Origins:** `http://localhost:<port>`

The landing page (port 3000) doesn't authenticate, so it needs no entries. Auth0 accepts comma-separated lists in each field.

## Quick start

```bash
pnpm install

# Each app reads VITE_AUTH0_* from its own .env (the Angular apps use src/environments/ instead):
for f in apps/*/.env.example; do cp -n "$f" "${f%.example}"; done

pnpm dev            # every app at once
pnpm --filter qwik-ts dev   # or just one
pnpm build          # build every app
```

Then open the landing page at http://localhost:3000.

## How auth works (no backend)

- Login and sign-up happen on Auth0 Universal Login; Google is a provider button there. Apps never see passwords.
- After the redirect, the app exchanges the code (PKCE) and shows a home page with the user's profile.

## Add a backend later

When you add an API, you typically:

- Configure an Auth0 API (audience) and set `VITE_AUTH0_AUDIENCE`
- Request an access token for that audience (`auth.getAccessToken()`)
- Validate JWTs server-side and enforce authorization
