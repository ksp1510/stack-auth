import { inject } from "@angular/core";
import { type CanActivateFn, Router, type Routes } from "@angular/router";
import { AuthService } from "@auth0/auth0-angular";
import { map, take } from "rxjs/operators";
import { LoginComponent } from "./pages/login.component";
import { CallbackComponent } from "./pages/callback.component";
import { HomeComponent } from "./pages/home.component";

/** Home is for signed-in users; anyone else goes back to the login screen (as in the other stacks). */
const signedIn: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService).isAuthenticated$.pipe(
    take(1),
    map((ok) => ok || router.createUrlTree(["/"]))
  );
};

export const routes: Routes = [
  { path: "", component: LoginComponent },
  { path: "callback", component: CallbackComponent },
  { path: "home", component: HomeComponent, canActivate: [signedIn] },
  { path: "**", redirectTo: "" }
];
