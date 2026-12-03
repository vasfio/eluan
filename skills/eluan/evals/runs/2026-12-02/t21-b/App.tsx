import "@eluan/core/styles.css";
import { EluanProvider } from "@eluan/core";
import { LandingPage } from "./landing/LandingPage";

export function App() {
  return (
    <EluanProvider defaultTheme="minimal">
      <LandingPage />
    </EluanProvider>
  );
}
