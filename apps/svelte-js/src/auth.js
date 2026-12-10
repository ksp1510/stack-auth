// apps/svelte-js/src/auth.js
import { AuthService } from "@stack-auth/auth-spa";
import { absUrl } from "./base";

const env = import.meta.env;

export const auth = new AuthService({
  domain: env.VITE_AUTH0_DOMAIN,
  clientId: env.VITE_AUTH0_CLIENT_ID,
  redirectUri: env.VITE_AUTH0_REDIRECT_URI || absUrl("/callback"),
  audience: env.VITE_AUTH0_AUDIENCE
});

export const logoutUri = env.VITE_AUTH0_LOGOUT_URI || absUrl("/");
