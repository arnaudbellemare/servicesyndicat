import { RouterProvider } from "react-router-dom";
import { LocaleProvider } from "./i18n/LocaleProvider";
import { AuthProvider } from "./lib/auth";
import { router } from "./router";

export function App(): JSX.Element {
  return (
    <LocaleProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </LocaleProvider>
  );
}
