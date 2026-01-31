// #region agent log
fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H2",
    location: "postcss.config.cjs:1",
    message: "postcss config loaded",
    data: {
      tailwindVersion: require("tailwindcss/package.json").version,
      hasTailwindPlugin: true,
    },
    timestamp: Date.now(),
  }),
}).catch(() => {
  try {
    const fs = require("fs");
    fs.appendFileSync(
      "/Users/jonmitten/development/buy_nothing_picker_react/.cursor/debug.log",
      JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H2",
        location: "postcss.config.cjs:1",
        message: "postcss config loaded (fetch failed)",
        data: {
          tailwindVersion: require("tailwindcss/package.json").version,
          hasTailwindPlugin: true,
        },
        timestamp: Date.now(),
      }) + "\n",
    );
  } catch {}
});
// #endregion agent log

module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
