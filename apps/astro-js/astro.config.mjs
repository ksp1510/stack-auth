import { defineConfig } from "astro/config";

export default defineConfig({
  server: { port: 5186 },
  // Astro only exposes PUBLIC_* variables to browser code by default; this app (like the
  // others in the repo) reads its Auth0 settings from VITE_AUTH0_*.
  vite: { envPrefix: ["PUBLIC_", "VITE_"] }
});
