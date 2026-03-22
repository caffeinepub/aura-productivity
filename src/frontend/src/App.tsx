import { ParticlesCanvas } from "@/components/ParticlesCanvas";
import { Toaster } from "@/components/ui/sonner";
import { getXPProgress } from "@/lib/gameLogic";
import { playLevelUp, playXP, setSoundEnabled } from "@/lib/sounds";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { Dashboard } from "@/pages/Dashboard";
import { FocusPage } from "@/pages/FocusPage";
import { HabitsPage } from "@/pages/HabitsPage";
import { HealthPage } from "@/pages/HealthPage";
import { MemoryPage } from "@/pages/MemoryPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { TasksPage } from "@/pages/TasksPage";
import type {
  AppState,
  FocusSession,
  Habit,
  MealEntry,
  MoodEntry,
  Task,
  WeightEntry,
  WorkoutEntry,
} from "@/types";
import { useCallback, useState } from "react";
import { toast } from "sonner";

type Page =
  | "dashboard"
  | "tasks"
  | "focus"
  | "habits"
  | "health"
  | "memory"
  | "analytics"
  | "settings";

// ── Initial Sample Data ──────────────────────────────────
const INITIAL_STATE: AppState = {
  user: {
    name: "Arjun",
    level: 4,
    xp: 2840,
    maxXp: 3500,
    streak: 14,
  },
  tasks: [
    {
      id: "1",
      title: "Complete React unit tests",
      category: "study",
      priority: "high",
      completed: false,
      subtasks: ["Write test cases", "Mock dependencies"],
    },
    {
      id: "2",
      title: "Morning run 5km",
      category: "health",
      priority: "high",
      completed: true,
      subtasks: [],
    },
    {
      id: "3",
      title: "Read 30 pages of Atomic Habits",
      category: "growth",
      priority: "medium",
      completed: false,
      subtasks: [],
    },
    {
      id: "4",
      title: "Data structures revision",
      category: "study",
      priority: "high",
      completed: false,
      subtasks: ["Binary trees", "Graph traversal"],
    },
    {
      id: "5",
      title: "Meal prep for the week",
      category: "health",
      priority: "medium",
      completed: true,
      subtasks: [],
    },
    {
      id: "6",
      title: "Meditate 10 minutes",
      category: "growth",
      priority: "low",
      completed: true,
      subtasks: [],
    },
    {
      id: "7",
      title: "Study machine learning chapter 4",
      category: "study",
      priority: "high",
      completed: false,
      subtasks: [],
    },
    {
      id: "8",
      title: "Evening walk",
      category: "health",
      priority: "low",
      completed: false,
      subtasks: [],
    },
  ],
  habits: [
    {
      id: "h1",
      name: "Water",
      icon: "💧",
      color: "#38bdf8",
      streak: 14,
      completedToday: true,
      history: Array(14).fill(true),
    },
    {
      id: "h2",
      name: "Study",
      icon: "📚",
      color: "#818cf8",
      streak: 10,
      completedToday: true,
      history: [...Array(10).fill(true), ...Array(4).fill(false)],
    },
    {
      id: "h3",
      name: "Exercise",
      icon: "🏃",
      color: "#2dd4bf",
      streak: 7,
      completedToday: false,
      history: [...Array(7).fill(true), ...Array(7).fill(false)],
    },
    {
      id: "h4",
      name: "Diet",
      icon: "🥗",
      color: "#34d399",
      streak: 5,
      completedToday: true,
      history: Array(14)
        .fill(true)
        .map((_, i) => i % 3 !== 0),
    },
    {
      id: "h5",
      name: "Sleep",
      icon: "😴",
      color: "#a78bfa",
      streak: 3,
      completedToday: false,
      history: Array(14)
        .fill(false)
        .map((_, i) => i > 10),
    },
    {
      id: "h6",
      name: "Meditation",
      icon: "🧘",
      color: "#fb923c",
      streak: 2,
      completedToday: true,
      history: Array(14)
        .fill(false)
        .map((_, i) => i > 11),
    },
  ],
  focusSessions: [
    { duration: 25, date: new Date().toLocaleDateString() },
    { duration: 25, date: new Date().toLocaleDateString() },
    { duration: 50, date: new Date().toLocaleDateString() },
    { duration: 25, date: new Date().toLocaleDateString() },
    { duration: 15, date: new Date().toLocaleDateString() },
    { duration: 25, date: new Date().toLocaleDateString() },
    {
      duration: 90,
      date: new Date(Date.now() - 86400000).toLocaleDateString(),
    },
  ],
  moodHistory: [
    { value: 7.5, note: "", date: "" },
    { value: 8.0, note: "", date: "" },
    { value: 6.5, note: "", date: "" },
    { value: 8.5, note: "", date: "" },
    { value: 7.0, note: "", date: "" },
    { value: 9.0, note: "", date: "" },
    { value: 8.2, note: "", date: "" },
  ],
  waterGlasses: 5,
  weightHistory: [
    { weight: 78.5, date: "3/16/2026" },
    { weight: 78.2, date: "3/17/2026" },
    { weight: 77.9, date: "3/18/2026" },
    { weight: 78.1, date: "3/19/2026" },
    { weight: 77.7, date: "3/20/2026" },
    { weight: 77.5, date: "3/21/2026" },
    { weight: 77.3, date: "3/22/2026" },
  ],
  workouts: [
    { type: "Running", duration: 30, intensity: "medium", date: "3/20/2026" },
    { type: "Weights", duration: 45, intensity: "high", date: "3/21/2026" },
    { type: "Yoga", duration: 20, intensity: "low", date: "3/22/2026" },
  ],
  meals: [
    {
      slot: "breakfast",
      description: "Oats with banana and almond milk",
      calories: 380,
      date: "3/22/2026",
    },
    {
      slot: "lunch",
      description: "Grilled chicken salad with quinoa",
      calories: 520,
      date: "3/22/2026",
    },
    {
      slot: "snack",
      description: "Greek yogurt with berries",
      calories: 180,
      date: "3/22/2026",
    },
  ],
};

// ── Nav Config ───────────────────────────────────────────
const NAV_ITEMS: {
  page: Page;
  icon: string;
  label: string;
  section: string;
}[] = [
  { page: "dashboard", icon: "🏠", label: "Dashboard", section: "CORE" },
  { page: "tasks", icon: "✅", label: "Tasks", section: "CORE" },
  { page: "focus", icon: "⏱️", label: "Study & Focus", section: "CORE" },
  {
    page: "habits",
    icon: "🔁",
    label: "Habit Tracker",
    section: "HABITS & HEALTH",
  },
  {
    page: "health",
    icon: "💪",
    label: "Health & Fitness",
    section: "HABITS & HEALTH",
  },
  { page: "memory", icon: "🧠", label: "Memory Boost", section: "TOOLS" },
  { page: "analytics", icon: "📈", label: "Analytics", section: "TOOLS" },
  { page: "settings", icon: "⚙️", label: "Settings", section: "TOOLS" },
];

// ── Mood Modal ───────────────────────────────────────────
function MoodModal({
  onClose,
  onSave,
}: { onClose: () => void; onSave: (v: number, note: string) => void }) {
  const [val, setVal] = useState(7);
  const [note, setNote] = useState("");
  const moodEmoji =
    val <= 2
      ? "😢"
      : val <= 4
        ? "😕"
        : val <= 6
          ? "😐"
          : val <= 8
            ? "🙂"
            : "😄";
  return (
    <div
      className="overlay flex items-center justify-center"
      data-ocid="mood.dialog"
    >
      <div className="glass-card p-6 w-full max-w-sm mx-4">
        <h3 className="font-display font-bold text-lg mb-1">
          Daily Mood Check-in
        </h3>
        <p className="text-muted-foreground text-sm mb-5">
          How are you feeling right now?
        </p>
        <div className="text-center mb-4">
          <div className="text-5xl mb-2">{moodEmoji}</div>
          <div
            className="text-2xl font-bold"
            style={{ color: "oklch(0.75 0.18 290)" }}
          >
            {val}/10
          </div>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={val}
          onChange={(e) => setVal(Number(e.target.value))}
          className="w-full mb-4"
          data-ocid="mood.slider"
        />
        <textarea
          rows={2}
          placeholder="Optional note..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-4 py-2 rounded-xl text-sm mb-4 resize-none"
          data-ocid="mood.textarea"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onSave(val, note)}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "oklch(0.52 0.24 290)" }}
            data-ocid="mood.submit_button"
          >
            Log Mood
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm glass text-muted-foreground"
            data-ocid="mood.cancel_button"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Breathing Modal ──────────────────────────────────────
function BreathingModal({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [running, setRunning] = useState(false);
  const phaseConfig = {
    inhale: { label: "Inhale", color: "#818cf8", duration: 4 },
    hold: { label: "Hold", color: "#fbbf24", duration: 4 },
    exhale: { label: "Exhale", color: "#2dd4bf", duration: 6 },
  };

  const startCycle = () => {
    setRunning(true);
    let p: "inhale" | "hold" | "exhale" = "inhale";
    const phases: ("inhale" | "hold" | "exhale")[] = [
      "inhale",
      "hold",
      "exhale",
    ];
    let idx = 0;
    const next = () => {
      p = phases[idx % 3];
      setPhase(p);
      idx++;
      setTimeout(next, phaseConfig[p].duration * 1000);
    };
    setTimeout(next, phaseConfig[p].duration * 1000);
  };

  const cfg = phaseConfig[phase];

  return (
    <div
      className="overlay flex items-center justify-center"
      data-ocid="breathing.dialog"
    >
      <div className="glass-card p-8 w-full max-w-sm mx-4 flex flex-col items-center gap-6">
        <h3 className="font-display font-bold text-lg">Breathing Exercise</h3>
        <div
          className="w-32 h-32 rounded-full flex items-center justify-center"
          style={{
            background: `${cfg.color}22`,
            border: `3px solid ${cfg.color}`,
            boxShadow: `0 0 30px ${cfg.color}44`,
            animation: running
              ? `breathe ${cfg.duration}s ease-in-out infinite`
              : "none",
          }}
        >
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: cfg.color }}>
              {cfg.label}
            </div>
            <div className="text-xs text-muted-foreground">{cfg.duration}s</div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          {phase === "inhale" && "Breathe in slowly through your nose..."}
          {phase === "hold" && "Hold your breath gently..."}
          {phase === "exhale" && "Exhale slowly through your mouth..."}
        </p>
        <div className="flex gap-3 w-full">
          {!running && (
            <button
              type="button"
              onClick={startCycle}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="breathing.start_button"
            >
              Start
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`${running ? "flex-1" : ""} px-4 py-2.5 rounded-xl text-sm glass text-muted-foreground`}
            data-ocid="breathing.close_button"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── XP Toast ─────────────────────────────────────────────
function XPToast({ amount, reason }: { amount: number; reason: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-yellow-400">⭐</span>
      <span className="font-semibold">+{amount} XP</span>
      <span className="text-muted-foreground text-xs">{reason}</span>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [soundOn, setSoundOn] = useState(true);
  const [showMood, setShowMood] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // ── State Mutations ──────────────────────────────────
  const addXP = useCallback((amount: number, reason: string) => {
    setState((prev) => {
      const newXP = prev.user.xp + amount;
      const _newLevel = prev.user.level;
      const xpInfo = getXPProgress(newXP);
      const didLevelUp = xpInfo.level > prev.user.level;
      if (didLevelUp) {
        playLevelUp();
        toast.success(`🎉 Level Up! You're now Level ${xpInfo.level}!`);
      } else {
        playXP();
        toast(<XPToast amount={amount} reason={reason} />, { duration: 1500 });
      }
      return {
        ...prev,
        user: {
          ...prev.user,
          xp: newXP,
          maxXp:
            prev.user.xp -
            getXPProgress(prev.user.xp).xpInLevel +
            getXPProgress(newXP).xpForNext,
          level: xpInfo.level,
        },
      };
    });
  }, []);

  const completeTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const addTask = useCallback((task: Task) => {
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    toast.success("Task added!");
  }, []);

  const toggleHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday
                ? h.streak + 1
                : Math.max(0, h.streak - 1),
            }
          : h,
      ),
    }));
  }, []);

  const addHabit = useCallback((habit: Habit) => {
    setState((prev) => ({ ...prev, habits: [...prev.habits, habit] }));
    toast.success("Habit added!");
  }, []);

  const logSession = useCallback((minutes: number) => {
    setState((prev) => ({
      ...prev,
      focusSessions: [
        ...prev.focusSessions,
        { duration: minutes, date: new Date().toLocaleDateString() },
      ],
    }));
    toast.success(`🎯 ${minutes}min focus session completed!`);
  }, []);

  const logMood = useCallback((value: number, note: string) => {
    setState((prev) => ({
      ...prev,
      moodHistory: [
        ...prev.moodHistory,
        { value, note, date: new Date().toLocaleDateString() },
      ],
    }));
    setShowMood(false);
    toast.success("Mood logged!");
  }, []);

  const updateWater = useCallback((glasses: number) => {
    setState((prev) => ({ ...prev, waterGlasses: glasses }));
  }, []);

  const addWeight = useCallback((entry: WeightEntry) => {
    setState((prev) => ({
      ...prev,
      weightHistory: [...prev.weightHistory, entry],
    }));
    toast.success("Weight logged!");
  }, []);

  const addWorkout = useCallback((entry: WorkoutEntry) => {
    setState((prev) => ({ ...prev, workouts: [...prev.workouts, entry] }));
    toast.success(`💪 ${entry.type} workout logged!`);
  }, []);

  const addMeal = useCallback((entry: MealEntry) => {
    setState((prev) => ({ ...prev, meals: [...prev.meals, entry] }));
    toast.success("Meal logged!");
  }, []);

  const updateUser = useCallback((name: string) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, name } }));
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  // ── Sections ─────────────────────────────────────────
  const sections = [...new Set(NAV_ITEMS.map((n) => n.section))];
  const xpInfo = getXPProgress(state.user.xp);

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "oklch(0.12 0.025 270)" }}
    >
      <ParticlesCanvas />
      <Toaster position="top-right" theme="dark" />

      {/* Mood Modal */}
      {showMood && (
        <MoodModal onClose={() => setShowMood(false)} onSave={logMood} />
      )}
      {showBreathing && (
        <BreathingModal onClose={() => setShowBreathing(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`flex-shrink-0 flex flex-col transition-all duration-300 ${sidebarOpen ? "w-56" : "w-14"}`}
        style={{
          background: "oklch(0.11 0.028 270)",
          borderRight: "1px solid oklch(0.19 0.03 268)",
          position: "sticky",
          top: 0,
          height: "100vh",
          zIndex: 10,
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 glow-purple"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.24 290), oklch(0.45 0.2 310))",
            }}
          >
            ⚡
          </div>
          {sidebarOpen && (
            <span className="font-display font-bold text-foreground text-base tracking-tight">
              LifeForge
            </span>
          )}
        </div>

        {/* XP Bar */}
        {sidebarOpen && (
          <div className="px-4 mb-4">
            <div className="text-xs text-muted-foreground mb-1">
              Level {xpInfo.level} · {state.user.xp.toLocaleString()} XP
            </div>
            <div className="xp-bar h-1.5">
              <div
                className="xp-fill h-1.5"
                style={{ width: `${xpInfo.pct}%` }}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {state.user.xp}/
              {state.user.xp - xpInfo.xpInLevel + xpInfo.xpForNext} ·{" "}
              {xpInfo.pct}%
            </div>
          </div>
        )}

        {/* Streak Card */}
        {sidebarOpen && (
          <div className="mx-3 mb-4 p-3 rounded-xl streak-card">
            <div className="text-xl font-display font-bold gradient-text-orange">
              🔥 {state.user.streak} Day Streak
            </div>
            <div className="text-xs text-muted-foreground">Keep it going!</div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 space-y-0.5">
          {sections.map((section) => (
            <div key={section}>
              {sidebarOpen && (
                <div className="text-xs font-bold text-muted-foreground px-3 pt-4 pb-1 tracking-wider">
                  {section}
                </div>
              )}
              {NAV_ITEMS.filter((n) => n.section === section).map((item) => (
                <button
                  type="button"
                  key={item.page}
                  onClick={() => setPage(item.page)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all nav-item ${
                    page === item.page ? "nav-active" : "text-muted-foreground"
                  }`}
                  data-ocid={`nav.${item.page}.link`}
                >
                  <span className="text-base flex-shrink-0">{item.icon}</span>
                  {sidebarOpen && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Sound toggle */}
        <div className="px-3 py-2">
          <button
            type="button"
            onClick={toggleSound}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all nav-item ${
              soundOn ? "text-foreground" : "text-muted-foreground"
            }`}
            data-ocid="nav.sound.toggle"
          >
            <span className="text-base flex-shrink-0">
              {soundOn ? "🔊" : "🔇"}
            </span>
            {sidebarOpen && (
              <span className="truncate">
                {soundOn ? "Sound On" : "Sound Off"}
              </span>
            )}
          </button>
        </div>

        {/* User profile */}
        <button
          type="button"
          className="mx-3 mb-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/5 w-full text-left"
          style={{ borderTop: "1px solid oklch(0.19 0.03 268)" }}
          onClick={() => setPage("settings")}
          data-ocid="nav.profile.link"
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{
                background: "oklch(0.52 0.24 290 / 0.3)",
                color: "oklch(0.75 0.18 290)",
              }}
            >
              {state.user.name[0]?.toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">
                  {state.user.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  Level {state.user.level} · Pro
                </div>
              </div>
            )}
          </div>
        </button>

        {/* Sidebar toggle */}
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="absolute top-4 right-0 translate-x-1/2 w-5 h-5 rounded-full glass flex items-center justify-center text-xs"
          style={{ border: "1px solid oklch(0.25 0.04 268)" }}
          data-ocid="nav.sidebar.toggle"
        >
          {sidebarOpen ? "‹" : "›"}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {page === "dashboard" && (
            <Dashboard
              state={state}
              onAddXP={addXP}
              onCompleteTask={completeTask}
              onSetPage={(p) => setPage(p as Page)}
              onOpenMood={() => setShowMood(true)}
              onOpenBreathing={() => setShowBreathing(true)}
              onAddTask={addTask}
            />
          )}
          {page === "tasks" && (
            <TasksPage
              state={state}
              onAddXP={addXP}
              onCompleteTask={completeTask}
              onDeleteTask={deleteTask}
              onAddTask={addTask}
              onSetPage={(p) => setPage(p as Page)}
            />
          )}
          {page === "focus" && (
            <FocusPage
              state={state}
              onAddXP={addXP}
              onLogSession={logSession}
            />
          )}
          {page === "habits" && (
            <HabitsPage
              state={state}
              onAddXP={addXP}
              onToggleHabit={toggleHabit}
              onAddHabit={addHabit}
            />
          )}
          {page === "health" && (
            <HealthPage
              state={state}
              onAddXP={addXP}
              onUpdateWater={updateWater}
              onAddWeight={addWeight}
              onAddWorkout={addWorkout}
              onAddMeal={addMeal}
            />
          )}
          {page === "memory" && <MemoryPage />}
          {page === "analytics" && <AnalyticsPage state={state} />}
          {page === "settings" && (
            <SettingsPage
              state={state}
              onUpdateUser={updateUser}
              soundOn={soundOn}
              onToggleSound={toggleSound}
            />
          )}
        </div>

        {/* Footer */}
        <footer
          className="text-center py-4 text-xs text-muted-foreground border-t"
          style={{ borderColor: "oklch(0.18 0.03 268)" }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </main>
    </div>
  );
}
