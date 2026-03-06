import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { Theme } from "frosted-ui";
import { initSentry } from "./lib/sentry";
import { App } from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initializePageTracking } from "./analytics/pageTracking";
import { startWebVitalsTracking } from "./analytics/webVitals";
import { AuthProvider } from "./auth/AuthProvider";
import { LocaleProvider } from "./i18n/LocaleProvider";
import "frosted-ui/styles.css";
import "./styles/globals.css";

initSentry();

if (import.meta.env.PROD) {
  registerSW();
}

initializePageTracking();
startWebVitalsTracking();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <Theme appearance="inherit" accentColor="green">
      <LocaleProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LocaleProvider>
    </Theme>
  </ErrorBoundary>
);
