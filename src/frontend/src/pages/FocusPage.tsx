import { AnimatedRing } from "@/components/AnimatedRing";
import { playComplete, playTick } from "@/lib/sounds";
import type { AppState } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  state: AppState;
  onAddXP: (amount: number, reason: string) => void;
  onLogSession: (minutes: number) => void;
}

type TimerMode = "work" | "short" | "long";

const DEFAULTS = { work: 25, short: 5, long: 15 };

export function FocusPage({ state, onAddXP, onLogSession }: Props) {
  const [mode, setMode] = useState<TimerMode>("work");
  const [durations, setDurations] = useState({ work: 25, short: 5, long: 15 });
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [autoStart, setAutoStart] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [editMode, setEditMode] = useState<TimerMode | null>(null);
  const [editVal, setEditVal] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalSeconds = durations[mode] * 60;
  const pct = Math.round(((totalSeconds - timeLeft) / totalSeconds) * 100);
  const todayFocus = state.focusSessions.reduce((a, s) => a + s.duration, 0);

  const resetTimer = useCallback(
    (m?: TimerMode) => {
      const tMode = m ?? mode;
      setTimeLeft(durations[tMode] * 60);
      setRunning(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [mode, durations],
  );

  useEffect(() => {
    resetTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, durations]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          playComplete();
          const mins = durations[mode];
          if (mode === "work") {
            onAddXP(5, "Pomodoro session");
            onLogSession(mins);
            setSessions((s) => s + 1);
          }
          if (autoStart) {
            const next: TimerMode =
              mode === "work"
                ? sessions % 3 === 2
                  ? "long"
                  : "short"
                : "work";
            setMode(next);
            setTimeLeft(durations[next] * 60);
            setTimeout(() => setRunning(true), 500);
          } else {
            setRunning(false);
          }
          return 0;
        }
        if (prev % 60 === 0) playTick();
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, mode, durations, autoStart, onAddXP, onLogSession, sessions]);

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  const modeColors = { work: "#818cf8", short: "#2dd4bf", long: "#fbbf24" };
  const modeLabels = {
    work: "🎯 Work",
    short: "☕ Short Break",
    long: "😴 Long Break",
  };

  const saveEdit = () => {
    if (!editMode) return;
    const v = Math.max(
      1,
      Math.min(90, Number.parseInt(editVal) || DEFAULTS[editMode]),
    );
    setDurations((p) => ({ ...p, [editMode]: v }));
    setEditMode(null);
  };

  return (
    <div className={`space-y-6 ${focusMode ? "" : ""}`}>
      <div
        className={`flex items-center justify-between fade-up ${focusMode ? "focus-dim" : ""}`}
      >
        <div>
          <h1 className="text-2xl font-display font-bold">Study & Focus</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {Math.floor(todayFocus / 60)}h {todayFocus % 60}m focused today ·{" "}
            {sessions} session{sessions !== 1 ? "s" : ""} completed
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFocusMode((f) => !f)}
          className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            focusMode
              ? "text-white"
              : "glass text-muted-foreground hover:text-foreground"
          }`}
          style={focusMode ? { background: "oklch(0.52 0.24 290)" } : {}}
          data-ocid="focus.toggle"
        >
          {focusMode ? "🟣 Exit Focus" : "🎯 Focus Mode"}
        </button>
      </div>

      {/* Mode selector */}
      <div
        className={`flex gap-2 fade-up-delay-1 ${focusMode ? "focus-dim" : ""}`}
        data-ocid="focus.mode.tab"
      >
        {(["work", "short", "long"] as TimerMode[]).map((m) => (
          <div key={m} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setMode(m);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === m
                  ? "text-white"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
              style={mode === m ? { background: `${modeColors[m]}cc` } : {}}
              data-ocid={`focus.${m}.tab`}
            >
              {modeLabels[m]}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditMode(m);
                setEditVal(String(durations[m]));
              }}
              className="text-xs text-muted-foreground hover:text-foreground px-1 transition-colors"
              title="Edit duration"
              data-ocid={`focus.${m}.edit_button`}
            >
              ✏️
            </button>
          </div>
        ))}
      </div>

      {/* Edit duration modal */}
      {editMode && (
        <div
          className="overlay flex items-center justify-center"
          data-ocid="focus.edit.dialog"
        >
          <div className="glass-card p-6 w-80">
            <h3 className="font-display font-bold mb-3 capitalize">
              {editMode} duration (minutes)
            </h3>
            <input
              type="number"
              min={1}
              max={90}
              value={editVal}
              onChange={(e) => setEditVal(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm"
              data-ocid="focus.edit.input"
            />
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={saveEdit}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="focus.edit.save_button"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditMode(null)}
                className="px-4 py-2 rounded-xl text-sm glass text-muted-foreground"
                data-ocid="focus.edit.cancel_button"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timer */}
      <div className="glass-card p-8 flex flex-col items-center gap-8 fade-up-delay-2">
        <AnimatedRing
          value={pct}
          size={220}
          strokeWidth={12}
          color={modeColors[mode]}
        >
          <div className="text-center">
            <div
              className={`text-5xl font-display font-bold ${running ? "" : ""}`}
              style={{ color: modeColors[mode] }}
            >
              {mm}:{ss}
            </div>
            <div className="text-xs text-muted-foreground mt-1 capitalize">
              {modeLabels[mode]}
            </div>
          </div>
        </AnimatedRing>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-8 py-3 rounded-2xl text-base font-bold text-white transition-all hover:scale-105 active:scale-95 glow-purple"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.24 290), oklch(0.45 0.2 310))",
            }}
            data-ocid="focus.timer.toggle"
          >
            {running ? "⏸ Pause" : "▶️ Start"}
          </button>
          <button
            type="button"
            onClick={() => resetTimer()}
            className="px-6 py-3 rounded-2xl text-sm font-semibold glass text-muted-foreground hover:text-foreground transition-all"
            data-ocid="focus.timer.reset_button"
          >
            ↺ Reset
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-muted-foreground">
            Auto-start next session
          </label>
          <button
            type="button"
            onClick={() => setAutoStart((a) => !a)}
            className={`w-12 h-6 rounded-full transition-all relative ${
              autoStart ? "" : "glass"
            }`}
            style={autoStart ? { background: "oklch(0.52 0.24 290)" } : {}}
            data-ocid="focus.autostart.toggle"
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${
                autoStart ? "left-6" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Session history */}
      <div className={`glass-card p-5 fade-up ${focusMode ? "focus-dim" : ""}`}>
        <h2 className="font-display font-semibold mb-3">
          Focus Sessions Today
        </h2>
        {state.focusSessions.length === 0 ? (
          <p
            className="text-muted-foreground text-sm"
            data-ocid="focus.sessions.empty_state"
          >
            No sessions yet. Start your first Pomodoro!
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.focusSessions.slice(-8).map((s, i) => (
              <div
                key={i}
                className="px-3 py-1.5 rounded-lg text-xs font-medium badge-purple"
                data-ocid={`focus.sessions.item.${i + 1}`}
              >
                ⏱ {s.duration}min
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
