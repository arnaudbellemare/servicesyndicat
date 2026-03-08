import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { AppProvider, type AppProviderProps } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import { Link } from "react-router-dom";
import { initSentry } from "./lib/sentry";
import { App } from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initializePageTracking } from "./analytics/pageTracking";
import { startWebVitalsTracking } from "./analytics/webVitals";
import { AuthProvider } from "./auth/AuthProvider";
import { LocaleProvider } from "./i18n/LocaleProvider";
import "@shopify/polaris/build/esm/styles.css";
import "./styles/globals.css";

initSentry();

if (import.meta.env.PROD) {
  registerSW();
}

initializePageTracking();
startWebVitalsTracking();

const linkComponent = ({ url, children, ...rest }: { url: string; children?: React.ReactNode }) =>
  url.startsWith("http") ? (
    <a href={url} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
  ) : (
    <Link to={url} {...rest}>{children}</Link>
  );

function PolarisApp() {
  return (
    <AppProvider
      i18n={enTranslations as AppProviderProps["i18n"]}
      linkComponent={linkComponent}
    >
      <LocaleProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LocaleProvider>
    </AppProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <PolarisApp />
  </ErrorBoundary>
);
