// #region agent log
const fs = require("fs");
const path = require("path");

try {
  fs.mkdirSync(path.join(__dirname, "..", ".cursor"), { recursive: true });
} catch {}

fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H0",
    location: "scripts/debug-log.cjs:4",
    message: "dev script started",
    data: { pid: process.pid },
    timestamp: Date.now(),
  }),
}).catch(() => {
  try {
    fs.appendFileSync(
      "/Users/jonmitten/development/buy_nothing_picker_react/.cursor/debug.log",
      JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H0",
        location: "scripts/debug-log.cjs:4",
        message: "dev script started (fetch failed)",
        data: { pid: process.pid },
        timestamp: Date.now(),
      }) + "\n",
    );
  } catch {}
});

try {
  fs.appendFileSync(
    "/Users/jonmitten/development/buy_nothing_picker_react/.cursor/debug.log",
    JSON.stringify({
      sessionId: "debug-session",
      runId: "pre-fix",
      hypothesisId: "H0",
      location: "scripts/debug-log.cjs:28",
      message: "dev script started (file write)",
      data: { pid: process.pid },
      timestamp: Date.now(),
    }) + "\n",
  );
} catch {}
// #endregion agent log
