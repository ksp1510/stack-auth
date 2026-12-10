/**
 * Base Vite config. `qwik build` runs the client build with this file, then the static
 * adapter (adapters/static/vite.config.ts) prerenders every route to HTML in dist/.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { qwikVite } from "@builder.io/qwik/optimizer";
import { qwikCity } from "@builder.io/qwik-city/vite";
import tsconfigPaths from "vite-tsconfig-paths";

/**
 * Preview serves dist/ like a static host: /callback?code=… is answered by dist/callback/index.html
 * (query kept), so Auth0's redirect URI can stay http://localhost:<port>/callback as in the other apps.
 */
function staticDirectoryIndex(): Plugin {
  return {
    name: "stack-auth:static-directory-index",
    configurePreviewServer(server) {
      const dist = server.config.build.outDir;
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? "/").split("?");
        if (!path.endsWith("/") && !path.includes(".") && existsSync(join(dist, path, "index.html"))) {
          req.url = `${path}/${query ? `?${query}` : ""}`;
        }
        next();
      });
    }
  };
}

export default defineConfig(({ isPreview }) => ({
  // Sub-path for the combined Vercel build (scripts/build-vercel.mjs sets it); "/" otherwise.
  base: process.env.STACK_AUTH_BASE || "/",
  // Preview only serves the prerendered pages; the Qwik plugins expect a server build there.
  plugins: isPreview ? [staticDirectoryIndex()] : [qwikCity(), qwikVite(), tsconfigPaths({ root: "." })],
  // Every route is its own page, so no single-page-app fallback to index.html.
  appType: isPreview ? "mpa" : undefined,
  server: { port: 5189, strictPort: true, headers: { "Cache-Control": "public, max-age=0" } },
  preview: { port: 5189, strictPort: true }
}));
