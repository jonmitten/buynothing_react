import React, { useEffect } from "react";
import RandomContestantPicker from "../buy_nothing_picker";

export default function App() {
  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H3",
        location: "src/App.tsx:6",
        message: "App mounted",
        data: {},
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log
  }, []);

  return <RandomContestantPicker />;
}
