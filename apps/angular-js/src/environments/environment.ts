export const environment = {
  production: true,
  auth0: {
    domain: "dev-ef81elo8soa00i4u.ca.auth0.com",
    clientId: "XKZtY3bgZM33yTzGFHhHYpqA403CfKYO",
    redirectUri: new URL("callback", document.baseURI).href,
    logoutUri: new URL("./", document.baseURI).href,
    audience: ""
  }
};
