import fs from "node:fs";
import type { Config } from "tailwindcss";

const config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./buy_nothing_picker.tsx"],
  theme: {
    extend: {
      colors: {
        background: "hsl(210 40% 98%)",
        foreground: "hsl(222.2 47.4% 11.2%)",
        card: "hsl(0 0% 100%)",
        "card-foreground": "hsl(222.2 47.4% 11.2%)",
        primary: "hsl(222.2 47.4% 11.2%)",
        "primary-foreground": "hsl(210 40% 98%)",
        secondary: "hsl(210 40% 96.1%)",
        "secondary-foreground": "hsl(222.2 47.4% 11.2%)",
        muted: "hsl(210 40% 96.1%)",
        "muted-foreground": "hsl(215.4 16.3% 46.9%)",
        border: "hsl(214.3 31.8% 91.4%)",
        input: "hsl(214.3 31.8% 91.4%)",
        ring: "hsl(222.2 84% 4.9%)",
      },
    },
  },
  plugins: [],
} satisfies Config;


// #region agent log
fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    sessionId: "debug-session",
    runId: "pre-fix",
    hypothesisId: "H1",
    location: "tailwind.config.ts:27",
    message: "tailwind config loaded",
    data: {
      hasBorderColor: Boolean(config.theme?.extend?.colors?.border),
      contentCount: config.content.length,
    },
    timestamp: Date.now(),
  }),
}).catch(() => {
  try {
    fs.appendFileSync(
      "/Users/jonmitten/development/buy_nothing_picker_react/.cursor/debug.log",
      JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H1",
        location: "tailwind.config.ts:27",
        message: "tailwind config loaded (fetch failed)",
        data: {
          hasBorderColor: Boolean(config.theme?.extend?.colors?.border),
          contentCount: config.content.length,
        },
        timestamp: Date.now(),
      }) + "\n",
    );
  } catch {}
});
// #endregion agent log

export default config;
