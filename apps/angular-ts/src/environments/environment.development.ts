export const environment = {
  production: false,
  auth0: {
    domain: "dev-ef81elo8soa00i4u.ca.auth0.com",
    clientId: "XKZtY3bgZM33yTzGFHhHYpqA403CfKYO",
    redirectUri: new URL("callback", document.baseURI).href,
    logoutUri: new URL("./", document.baseURI).href,
    audience: ""
  }
};
