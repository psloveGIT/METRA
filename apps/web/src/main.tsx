import "./core/theme/fonts.css";
import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { installStaleChunkRecovery } from "./core/runtime/chunkRecovery";

installStaleChunkRecovery();

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("METRA root element (#root) was not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
window.__METRA_BOOTED__ = true;
