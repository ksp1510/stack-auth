import { createAuth0Client, type Auth0Client, type RedirectLoginOptions } from "@auth0/auth0-spa-js";

/** Options for login/signup; the redirect and audience always come from the config. */
export type LoginOptions = Omit<RedirectLoginOptions, "authorizationParams">;

export type AuthConfig = {
  domain: string;
  clientId: string;
  redirectUri: string;
  audience?: string;
};

export type UserProfile = {
  name?: string;
  email?: string;
  picture?: string;
  [key: string]: unknown;
};

export class AuthService {
  private client: Auth0Client | null = null;
  private config: AuthConfig;

  constructor(config: AuthConfig) {
    this.config = config;
  }

  async init(): Promise<void> {
    // An object literal (not an Auth0ClientOptions variable) lets TypeScript pick the
    // default "offline" refresh-token overload of createAuth0Client.
    this.client = await createAuth0Client({
      domain: this.config.domain,
      clientId: this.config.clientId,
      authorizationParams: this.authorizationParams()
    });
  }

  private authorizationParams(extra: RedirectLoginOptions["authorizationParams"] = {}) {
    return {
      ...extra,
      redirect_uri: this.config.redirectUri,
      ...(this.config.audience ? { audience: this.config.audience } : {})
    };
  }

  private mustClient(): Auth0Client {
    if (!this.client) {
      throw new Error("AuthService not initialized. Call auth.init() first.");
    }
    return this.client;
  }

  /** Auth0 Universal Login (email/password and social providers such as Google). */
  login(options: LoginOptions = {}): Promise<void> {
    return this.mustClient().loginWithRedirect({ ...options, authorizationParams: this.authorizationParams() });
  }

  /** Universal Login opened on its sign-up screen. */
  signup(options: LoginOptions = {}): Promise<void> {
    return this.mustClient().loginWithRedirect({
      ...options,
      authorizationParams: this.authorizationParams({ screen_hint: "signup" })
    });
  }

  async handleRedirectCallback(): Promise<void> {
    const client = this.mustClient();
    await client.handleRedirectCallback();
  }

  logout(returnTo: string): void {
    const client = this.mustClient();
    client.logout({ logoutParams: { returnTo } });
  }

  isAuthenticated(): Promise<boolean> {
    return this.mustClient().isAuthenticated();
  }

  getUser(): Promise<UserProfile | undefined> {
    return this.mustClient().getUser() as Promise<UserProfile | undefined>;
  }

  async getAccessToken(): Promise<string> {
    const token = await this.mustClient().getTokenSilently();
    if (!token) throw new Error("No access token was returned. Check the Auth0 audience and session.");
    return token;
  }
}
