export const environment = {
  production: false,
  auth0: {
    domain: "dev-z14lzhpmcliyx5bx.us.auth0.com",
    clientId: "3EWvi7nDCPejAIbyrxAPGWyDiB2ghDyd",
    redirectUri: new URL("callback", document.baseURI).href,
    logoutUri: new URL("./", document.baseURI).href,
    audience: ""
  }
};
