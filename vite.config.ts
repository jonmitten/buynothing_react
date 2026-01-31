import fs from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// #region agent log
fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H4",
    location: "vite.config.ts:5",
    message: "vite config loaded",
    data: {},
    timestamp: Date.now(),
  }),
}).catch(() => {
  try {
    fs.appendFileSync(
      "/Users/jonmitten/development/buy_nothing_picker_react/.cursor/debug.log",
      JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H4",
        location: "vite.config.ts:5",
        message: "vite config loaded (fetch failed)",
        data: {},
        timestamp: Date.now(),
      }) + "\n",
    );
  } catch {}
});
// #endregion agent log

export default defineConfig({
  plugins: [react()],
});
