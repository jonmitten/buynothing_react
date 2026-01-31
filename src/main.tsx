import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

// #region agent log
fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H1",
    location: "src/main.tsx:10",
    message: "entry before createRoot",
    data: { hasRoot: Boolean(root) },
    timestamp: Date.now(),
  }),
}).catch(() => {});
// #endregion agent log

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// #region agent log
fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H2",
    location: "src/main.tsx:29",
    message: "render invoked",
    data: { rootId: root.id },
    timestamp: Date.now(),
  }),
}).catch(() => {});
// #endregion agent log
