import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./css/tokens.css";
import "./css/base.css";
import "./css/components.css";
import "./css/ios26.css";
import "./css/emotion.css";
import "./css/pet.css";
import "./css/glass-controls.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
