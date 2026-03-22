import { AnimatedRing } from "@/components/AnimatedRing";
import { playComplete, playXP } from "@/lib/sounds";
import type { AppState, Habit } from "@/types";
import { useState } from "react";

interface Props {
  state: AppState;
  onAddXP: (amount: number, reason: string) => void;
  onToggleHabit: (id: string) => void;
  onAddHabit: (habit: Habit) => void;
}

const HABIT_ICONS: Record<string, string> = {
  Water: "💧",
  Study: "📚",
  Exercise: "🏃",
  Diet: "🥗",
  Sleep: "😴",
  Meditation: "🧘",
  Reading: "📖",
  Journaling: "✍️",
};

const DAYS_SHORT = ["M", "T", "W", "T", "F", "S", "S"];

export function HabitsPage({
  state,
  onAddXP,
  onToggleHabit,
  onAddHabit,
}: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: "",
    icon: "🎯",
    color: "#818cf8",
  });
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);

  const overallConsistency =
    state.habits.length > 0
      ? Math.round(
          (state.habits.filter((h) => h.completedToday).length /
            state.habits.length) *
            100,
        )
      : 0;

  const handleToggle = (habit: Habit) => {
    onToggleHabit(habit.id);
    if (!habit.completedToday) {
      playComplete();
      onAddXP(15, "Habit completed");
    }
  };

  const handleAdd = () => {
    if (!newHabit.name.trim()) return;
    onAddHabit({
      id: Date.now().toString(),
      name: newHabit.name,
      icon: HABIT_ICONS[newHabit.name] ?? newHabit.icon,
      color: newHabit.color,
      streak: 0,
      completedToday: false,
      history: [],
    });
    setNewHabit({ name: "", icon: "🎯", color: "#818cf8" });
    setShowAdd(false);
    playXP();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="text-2xl font-display font-bold">Habit Tracker</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {overallConsistency}% overall consistency today
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white glow-purple"
          style={{ background: "oklch(0.52 0.24 290)" }}
          data-ocid="habits.add_button"
        >
          ➕ New Habit
        </button>
      </div>

      {/* Overall Progress */}
      <div className="glass-card p-5 flex items-center gap-6 fade-up-delay-1">
        <AnimatedRing
          value={overallConsistency}
          size={80}
          strokeWidth={7}
          color="#2dd4bf"
        >
          <span className="text-xs font-bold" style={{ color: "#2dd4bf" }}>
            {overallConsistency}%
          </span>
        </AnimatedRing>
        <div>
          <div className="font-display font-bold text-lg">
            {state.habits.filter((h) => h.completedToday).length}/
            {state.habits.length} habits done
          </div>
          <p className="text-muted-foreground text-sm">
            Keep building your streak!
          </p>
          <div className="flex gap-1 mt-2">
            {DAYS_SHORT.map((d, i) => (
              <div
                key={i}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold ${
                  i === new Date().getDay() ? "" : "glass"
                }`}
                style={
                  i === new Date().getDay()
                    ? { background: "oklch(0.52 0.24 290)", color: "white" }
                    : { color: "oklch(0.55 0.04 265)" }
                }
              >
                {d}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Habit Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 fade-up-delay-2">
        {state.habits.length === 0 ? (
          <div
            className="col-span-2 glass-card p-10 text-center"
            data-ocid="habits.empty_state"
          >
            <div className="text-5xl mb-3">✨</div>
            <p className="text-muted-foreground">
              No habits yet. Start building yours!
            </p>
          </div>
        ) : (
          state.habits.map((habit, idx) => (
            <button
              type="button"
              key={habit.id}
              className={`glass-card p-5 cursor-pointer transition-all stat-card text-left w-full ${
                habit.completedToday ? "habit-complete" : ""
              }`}
              onClick={() =>
                setSelectedHabit(selectedHabit?.id === habit.id ? null : habit)
              }
              data-ocid={`habits.item.${idx + 1}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: `${habit.color}22` }}
                >
                  {habit.icon}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-foreground">
                    {habit.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    🔥 {habit.streak} day streak
                  </div>
                  <div
                    className="w-full h-1.5 rounded-full mt-2"
                    style={{ background: "oklch(0.22 0.04 268)" }}
                  >
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, habit.streak * 7)}%`,
                        background: habit.color,
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(habit);
                  }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all hover:scale-110 active:scale-90 ${
                    habit.completedToday ? "" : "glass"
                  }`}
                  style={
                    habit.completedToday
                      ? { background: "oklch(0.52 0.24 290)", color: "white" }
                      : {}
                  }
                  data-ocid={`habits.checkbox.${idx + 1}`}
                >
                  {habit.completedToday ? "✓" : "○"}
                </button>
              </div>
              {selectedHabit?.id === habit.id && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-muted-foreground mb-2">
                    Last 14 days
                  </p>
                  <div className="flex gap-1 flex-wrap">
                    {Array.from({ length: 14 }, (_, i) => {
                      const done =
                        habit.history[habit.history.length - 14 + i] ?? false;
                      return (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-md"
                          style={{
                            background: done
                              ? habit.color
                              : "oklch(0.22 0.04 268)",
                          }}
                          title={`Day ${i + 1}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </button>
          ))
        )}
      </div>

      {/* Add Habit Modal */}
      {showAdd && (
        <div
          className="overlay flex items-center justify-center"
          data-ocid="habits.add.dialog"
        >
          <div className="glass-card p-6 w-full max-w-sm mx-4">
            <h3 className="font-display font-bold text-lg mb-4">New Habit</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Habit name (e.g. Meditate)..."
                value={newHabit.name}
                onChange={(e) =>
                  setNewHabit((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="habits.add.input"
              />
              <div>
                <span className="text-xs text-muted-foreground block mb-1">
                  Color
                </span>
                <div className="flex gap-2">
                  {[
                    "#818cf8",
                    "#2dd4bf",
                    "#fb923c",
                    "#fbbf24",
                    "#f472b6",
                    "#34d399",
                  ].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setNewHabit((p) => ({ ...p, color: c }))}
                      className={`w-8 h-8 rounded-full transition-all ${newHabit.color === c ? "scale-110 ring-2 ring-white/50" : ""}`}
                      style={{ background: c }}
                      data-ocid="habits.add.color.button"
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="habits.add.submit_button"
              >
                Add Habit
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-muted-foreground glass"
                data-ocid="habits.add.cancel_button"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
