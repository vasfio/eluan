import "@eluan/core/styles.css";
import { EluanProvider, Toast } from "@eluan/core";
import { AppShell } from "./app/AppShell";
import { findRoute, normalisePath } from "./app/routes";
import { NotFoundScreen } from "./screens/NotFoundScreen";

function browserPath() {
  return typeof window === "undefined" ? "/" : window.location.pathname;
}

/**
 * The whole app. Mount it once at the root.
 *
 * There is no router: the sidebar links are plain anchors, so each one is a
 * page load, and the screen is picked from the path. Pass `pathname` to choose
 * the screen yourself (a server render, a test, a router added later);
 * otherwise it comes from `window.location`.
 */
export function App({ pathname }: { pathname?: string }) {
  const path = normalisePath(pathname ?? browserPath());
  const Screen = findRoute(path)?.Screen ?? NotFoundScreen;

  return (
    <EluanProvider defaultTheme="minimal">
      <AppShell pathname={path}>
        <Screen />
      </AppShell>
      <Toast />
    </EluanProvider>
  );
}

export default App;
