import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/space-grotesk";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/space-mono/latin-400.css";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <App initialUrl={location.pathname + location.search + location.hash} />,
);
