import React, { useEffect, useMemo, useRef, useState } from "react";
import { Trash2, Shuffle, Plus, Trophy, Sparkles, Volume2, VolumeX } from "lucide-react";

type ClassValue = string | undefined | null | false;

function cx(...values: ClassValue[]) {
  return values.filter(Boolean).join(" ");
}

type ButtonVariant = "default" | "ghost" | "outline";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = "default", ...props }, ref) => {
  const variantClasses: Record<ButtonVariant, string> = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    ghost: "bg-transparent hover:bg-muted",
    outline: "border border-input bg-background hover:bg-muted",
  };
  return (
    <button
      ref={ref}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
});
Button.displayName = "Button";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cx(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

type CardProps = React.HTMLAttributes<HTMLDivElement>;

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cx("rounded-lg border border-border bg-card text-card-foreground shadow-sm", className)}
      {...props}
    />
  );
});
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cx("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  );
});
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => {
    return (
      <h3
        ref={ref}
        className={cx("text-lg font-semibold leading-none tracking-tight", className)}
        {...props}
      />
    );
  },
);
CardTitle.displayName = "CardTitle";

const CardContent = React.forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cx("p-6 pt-0", className)}
      {...props}
    />
  );
});
CardContent.displayName = "CardContent";

type BadgeVariant = "default" | "secondary" | "outline";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(({ className, variant = "default", ...props }, ref) => {
  const variantClasses: Record<BadgeVariant, string> = {
    default: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    outline: "border border-border text-foreground",
  };
  return (
    <span
      ref={ref}
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
});
Badge.displayName = "Badge";

type SeparatorProps = React.HTMLAttributes<HTMLDivElement>;

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cx("h-px w-full bg-border", className)}
      role="separator"
      {...props}
    />
  );
});
Separator.displayName = "Separator";

type MotionDivProps = React.HTMLAttributes<HTMLDivElement> & {
  layout?: boolean;
  initial?: unknown;
  animate?: unknown;
  exit?: unknown;
  transition?: unknown;
};

const MotionDiv = React.forwardRef<HTMLDivElement, MotionDivProps>(
  ({ layout, initial, animate, exit, transition, ...props }, ref) => {
    return <div ref={ref} {...props} />;
  },
);
MotionDiv.displayName = "MotionDiv";

const motion = {
  div: MotionDiv,
};

type AnimatePresenceProps = {
  children?: React.ReactNode;
  mode?: "sync" | "wait" | "popLayout";
};

function AnimatePresence({ children }: AnimatePresenceProps) {
  return <>{children}</>;
}

/**
 * Random Contestant Picker
 * - Add/remove names
 * - "Game show" spin animation that cycles through contestants
 * - Fair selection: final winner is chosen uniformly at random
 * - Fun UI: confetti-ish particles, spotlight, winner reveal
 */

type Contestant = {
  id: string;
  name: string;
};

type SpinPhase = "idle" | "spinning" | "revealed";

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Tiny synth beep using WebAudio (no assets required)
function useBeep() {
  const ctxRef = useRef<AudioContext | null>(null);

  const beep = (freq = 880, durationMs = 55, type: OscillatorType = "square") => {
    try {
      const AudioCtx = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.value = freq;

      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
    } catch {
      // Ignore audio errors (autoplay policies, etc.)
    }
  };

  return { beep };
}

function normalizeName(s: string) {
  return s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

function pickUniformIndex(n: number) {
  // crypto if available for better randomness
  const cryptoObj: Crypto | undefined = (window as any).crypto;
  if (cryptoObj?.getRandomValues) {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    // rejection sampling to avoid modulo bias
    const max = 0xffffffff;
    const limit = max - (max % n);
    let x = arr[0];
    while (x >= limit) {
      cryptoObj.getRandomValues(arr);
      x = arr[0];
    }
    return x % n;
  }
  return Math.floor(Math.random() * n);
}

function ParticleBurst({ seed }: { seed: string }) {
  // purely decorative; new seed triggers new burst
  const particles = useMemo(() => {
    const count = 22;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const r = 140 + Math.random() * 120;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      return {
        key: `${seed}-${i}`,
        x,
        y,
        size: 6 + Math.random() * 10,
        dur: 0.7 + Math.random() * 0.5,
        delay: Math.random() * 0.05,
      };
    });
  }, [seed]);

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {particles.map((p) => (
        <motion.div
          key={p.key}
          initial={{ opacity: 0, scale: 0.4, x: 0, y: 0, rotate: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.9], x: p.x, y: p.y, rotate: 260 }}
          transition={{ duration: p.dur, delay: p.delay, ease: "easeOut" }}
          className="absolute rounded-full bg-foreground/70"
          style={{ width: p.size, height: p.size }}
        />
      ))}
    </div>
  );
}

function Spotlight() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-b from-foreground/18 to-transparent blur-2xl"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.2, 0.45, 0.25] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-t from-foreground/14 to-transparent blur-2xl"
      />
    </div>
  );
}

export default function RandomContestantPicker() {
  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/ca016d97-0b04-434a-9ff1-b2fe93c3602a", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: "debug-session",
        runId: "pre-fix",
        hypothesisId: "H4",
        location: "buy_nothing_picker.tsx:307",
        message: "RandomContestantPicker mounted",
        data: {},
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log
  }, []);

  const [nameInput, setNameInput] = useState("");
  const [contestants, setContestants] = useState<Contestant[]>([
    { id: uid(), name: "Alice" },
    { id: uid(), name: "Bob" },
    { id: uid(), name: "Charlie" },
  ]);

  const [phase, setPhase] = useState<SpinPhase>("idle");
  const [activeIndex, setActiveIndex] = useState(0);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [burstSeed, setBurstSeed] = useState<string>("");
  const [soundOn, setSoundOn] = useState(true);

  const spinTimer = useRef<number | null>(null);
  const { beep } = useBeep();

  const canSpin = contestants.length >= 2 && phase !== "spinning";

  const addContestant = () => {
    const n = normalizeName(nameInput);
    if (!n) return;
    const exists = contestants.some((c) => c.name.toLowerCase() === n.toLowerCase());
    if (exists) {
      setNameInput("");
      return;
    }
    setContestants((prev) => [...prev, { id: uid(), name: n }]);
    setNameInput("");
  };

  const removeContestant = (id: string) => {
    setContestants((prev) => prev.filter((c) => c.id !== id));
  };

  const clearAll = () => {
    setContestants([]);
    setWinnerIndex(null);
    setPhase("idle");
  };

  const reset = () => {
    setWinnerIndex(null);
    setPhase("idle");
  };

  const stopSpinTimer = () => {
    if (spinTimer.current) {
      window.clearInterval(spinTimer.current);
      spinTimer.current = null;
    }
  };

  useEffect(() => {
    return () => stopSpinTimer();
  }, []);

  const startSpin = () => {
    if (!canSpin) return;

    // Choose winner uniformly before animation so the animation doesn't bias the result.
    const w = pickUniformIndex(contestants.length);
    setWinnerIndex(w);

    setPhase("spinning");

    // Spin behavior: fast at first, then slow down (by increasing interval delay).
    // We'll implement via a recursive timeout loop rather than a fixed interval.
    stopSpinTimer();

    const totalMs = 3000; // animation length
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = clamp(elapsed / totalMs, 0, 1);

      // Ease-out slowdown curve. Higher value => more dramatic slowdown.
      const ease = 1 - Math.pow(1 - t, 3);
      // step rate drops over time
      const baseStepsPerSec = 18;
      const minStepsPerSec = 4;
      const stepsPerSec = baseStepsPerSec - (baseStepsPerSec - minStepsPerSec) * ease;
      const delay = 1000 / stepsPerSec;

      setActiveIndex((i) => (i + 1) % contestants.length);
      if (soundOn) beep(760 + Math.random() * 120, 40, "square");

      if (elapsed >= totalMs) {
        // Snap to winner
        setActiveIndex(w);
        setPhase("revealed");
        setBurstSeed(uid());
        if (soundOn) {
          beep(1040, 90, "sine");
          setTimeout(() => beep(1320, 110, "sine"), 110);
        }
        return;
      }

      spinTimer.current = window.setTimeout(() => tick(performance.now()), delay) as unknown as number;
    };

    spinTimer.current = window.setTimeout(() => tick(performance.now()), 60) as unknown as number;
  };

  const winner = winnerIndex != null ? contestants[winnerIndex] : null;
  const active = contestants[activeIndex];

  return (
    <div className="min-h-[100dvh] w-full bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Random Contestant Picker</h1>
              <p className="text-sm text-muted-foreground">
                Add names, then hit <span className="font-medium">Spin</span> for a game-show style pick.
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => setSoundOn((s) => !s)}
              className="rounded-2xl"
              aria-label={soundOn ? "Sound on" : "Sound off"}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Contestants</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={reset}
                  className="rounded-2xl"
                  disabled={phase === "spinning"}
                >
                  Reset
                </Button>
                <Button
                  variant="ghost"
                  onClick={clearAll}
                  className="rounded-2xl"
                  disabled={phase === "spinning" || contestants.length === 0}
                >
                  Clear
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Type a name and press Enter"
                onKeyDown={(e) => {
                  if (e.key === "Enter") addContestant();
                }}
                className="rounded-2xl"
                disabled={phase === "spinning"}
              />
              <Button
                onClick={addContestant}
                className="rounded-2xl"
                disabled={phase === "spinning"}
              >
                <Plus className="h-4 w-4 mr-2" /> Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {contestants.length === 0 ? (
                <p className="text-sm text-muted-foreground">No contestants yet. Add a few names to get started.</p>
              ) : (
                contestants.map((c, idx) => {
                  const isActive = idx === activeIndex && phase === "spinning";
                  const isWinner = idx === winnerIndex && phase === "revealed";
                  return (
                    <motion.div
                      key={c.id}
                      layout
                      className="group"
                      initial={false}
                      animate={{
                        scale: isWinner ? 1.06 : isActive ? 1.03 : 1,
                      }}
                      transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    >
                      <Badge
                        variant={isWinner ? "default" : "secondary"}
                        className="rounded-2xl px-3 py-1.5 text-sm flex items-center gap-2"
                      >
                        {isWinner && <Trophy className="h-4 w-4" />}
                        {c.name}
                        <button
                          onClick={() => removeContestant(c.id)}
                          disabled={phase === "spinning"}
                          className="ml-1 opacity-60 hover:opacity-100 disabled:opacity-30"
                          aria-label={`Remove ${c.name}`}
                          title="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </Badge>
                    </motion.div>
                  );
                })
              )}
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <div className="relative">
                <Card className="relative rounded-2xl overflow-hidden">
                  <Spotlight />
                  <CardContent className="relative p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Sparkles className="h-4 w-4" />
                        <span>{phase === "spinning" ? "Spinning…" : phase === "revealed" ? "Winner!" : "Ready"}</span>
                      </div>
                      <Badge
                        variant="outline"
                        className="rounded-2xl"
                      >
                        {contestants.length} names
                      </Badge>
                    </div>

                    <div className="mt-6 sm:mt-8">
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">Now highlighting</div>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={active?.id ?? "none"}
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.98 }}
                          transition={{ duration: 0.18 }}
                          className="mt-2"
                        >
                          <div className="text-2xl sm:text-4xl font-semibold tracking-tight">{active?.name ?? "—"}</div>
                        </motion.div>
                      </AnimatePresence>

                      <AnimatePresence>
                        {phase === "revealed" && winner ? (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-4 text-sm text-muted-foreground"
                          >
                            Selected at random: <span className="font-medium text-foreground">{winner.name}</span>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-2">
                      <Button
                        onClick={startSpin}
                        className="rounded-2xl"
                        disabled={!canSpin}
                      >
                        <Shuffle className="h-4 w-4 mr-2" /> Spin
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setContestants((prev) => {
                            const copy = [...prev];
                            for (let i = copy.length - 1; i > 0; i--) {
                              const j = Math.floor(Math.random() * (i + 1));
                              [copy[i], copy[j]] = [copy[j], copy[i]];
                            }
                            return copy;
                          });
                        }}
                        className="rounded-2xl"
                        disabled={phase === "spinning" || contestants.length < 2}
                      >
                        Randomize order
                      </Button>
                    </div>

                    {!canSpin && contestants.length < 2 ? (
                      <div className="mt-3 text-xs text-muted-foreground">Add at least two contestants to spin.</div>
                    ) : null}
                  </CardContent>

                  <AnimatePresence>
                    {phase === "revealed" ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0"
                      >
                        <ParticleBurst seed={burstSeed} />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </Card>
              </div>

              <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    <span className="text-foreground font-medium">Fair pick:</span> the winner is chosen uniformly
                    before the animation starts.
                  </p>
                  <p>
                    <span className="text-foreground font-medium">Stage-ready:</span> press{" "}
                    <span className="font-medium">Enter</span> to add a name quickly.
                  </p>
                  <p>
                    <span className="text-foreground font-medium">Sound:</span> toggle the speaker icon if you want
                    clicky beeps.
                  </p>
                  <div className="pt-1">
                    <div className="text-xs uppercase tracking-wider">Nice-to-have upgrades</div>
                    <ul className="mt-2 space-y-1 list-disc pl-5">
                      <li>Save/load lists via localStorage</li>
                      <li>Import/export names (CSV)</li>
                      <li>Full-screen "host mode"</li>
                      <li>Remove winner after draw</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <div className="text-xs text-muted-foreground">
          Built with React, shadcn/ui components, and Framer Motion. No assets required.
        </div>
      </div>
    </div>
  );
}
