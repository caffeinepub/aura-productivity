import { playXP } from "@/lib/sounds";
import type { AppState, MealEntry, WeightEntry, WorkoutEntry } from "@/types";
import { useState } from "react";

interface Props {
  state: AppState;
  onAddXP: (amount: number, reason: string) => void;
  onUpdateWater: (glasses: number) => void;
  onAddWeight: (entry: WeightEntry) => void;
  onAddWorkout: (entry: WorkoutEntry) => void;
  onAddMeal: (entry: MealEntry) => void;
}

export function HealthPage({
  state,
  onAddXP,
  onUpdateWater,
  onAddWeight,
  onAddWorkout,
  onAddMeal,
}: Props) {
  const [weightInput, setWeightInput] = useState("");
  const [workout, setWorkout] = useState({
    type: "Running",
    duration: "",
    intensity: "medium",
  });
  const [meal, setMeal] = useState({
    slot: "breakfast" as MealEntry["slot"],
    description: "",
    calories: "",
  });
  const [activeTab, setActiveTab] = useState<
    "water" | "weight" | "workout" | "meals"
  >("water");

  const handleWaterTap = (glass: number) => {
    const newVal = state.waterGlasses === glass ? glass - 1 : glass;
    onUpdateWater(Math.max(0, newVal));
    if (newVal > state.waterGlasses) {
      playXP();
      onAddXP(2, "Water");
    }
  };

  const handleAddWeight = () => {
    const w = Number.parseFloat(weightInput);
    if (Number.isNaN(w) || w < 20 || w > 300) return;
    onAddWeight({ date: new Date().toLocaleDateString(), weight: w });
    setWeightInput("");
    onAddXP(5, "Weight log");
    playXP();
  };

  const handleAddWorkout = () => {
    if (!workout.duration) return;
    onAddWorkout({
      type: workout.type,
      duration: Number.parseInt(workout.duration),
      intensity: workout.intensity as WorkoutEntry["intensity"],
      date: new Date().toLocaleDateString(),
    });
    setWorkout({ type: "Running", duration: "", intensity: "medium" });
    onAddXP(20, "Workout");
    playXP();
  };

  const handleAddMeal = () => {
    if (!meal.description.trim()) return;
    onAddMeal({
      slot: meal.slot,
      description: meal.description,
      calories: Number.parseInt(meal.calories) || 0,
      date: new Date().toLocaleDateString(),
    });
    setMeal({ slot: "breakfast", description: "", calories: "" });
    onAddXP(3, "Meal log");
    playXP();
  };

  const tabs = ["water", "weight", "workout", "meals"] as const;
  const tabLabels = {
    water: "💧 Water",
    weight: "⚖️ Weight",
    workout: "💪 Workout",
    meals: "🥗 Meals",
  };

  return (
    <div className="space-y-6">
      <div className="fade-up">
        <h1 className="text-2xl font-display font-bold">Health & Fitness</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Track your body, fuel your potential
        </p>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-2 flex-wrap fade-up-delay-1"
        data-ocid="health.filter.tab"
      >
        {tabs.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === t
                ? "text-white"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
            style={
              activeTab === t ? { background: "oklch(0.52 0.24 290)" } : {}
            }
            data-ocid={`health.${t}.tab`}
          >
            {tabLabels[t]}
          </button>
        ))}
      </div>

      {/* Water Tab */}
      {activeTab === "water" && (
        <div className="glass-card p-6 space-y-5 fade-up">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold">Daily Hydration</h2>
            <span
              className="badge-blue px-3 py-1 rounded-full text-sm font-semibold"
              style={{
                background: "oklch(0.55 0.2 220 / 0.2)",
                color: "oklch(0.7 0.18 220)",
              }}
            >
              {state.waterGlasses}/8 glasses
            </span>
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((glass) => (
              <button
                type="button"
                key={glass}
                onClick={() => handleWaterTap(glass)}
                className={`water-glass w-14 h-20 rounded-2xl border-2 flex flex-col items-center justify-end pb-2 transition-all ${
                  glass <= state.waterGlasses ? "filled" : ""
                }`}
                style={
                  glass <= state.waterGlasses
                    ? {
                        background: "oklch(0.55 0.2 220 / 0.8)",
                        borderColor: "oklch(0.6 0.18 220)",
                      }
                    : { borderColor: "oklch(0.28 0.04 268)" }
                }
                data-ocid={`health.water.glass.${glass}`}
              >
                <span className="text-xl">
                  {glass <= state.waterGlasses ? "💧" : "🫙"}
                </span>
                <span
                  className="text-xs mt-1 font-semibold"
                  style={{
                    color:
                      glass <= state.waterGlasses
                        ? "oklch(0.9 0.1 220)"
                        : "oklch(0.55 0.04 265)",
                  }}
                >
                  {glass}
                </span>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {state.waterGlasses >= 8
              ? "🎉 Daily goal achieved! Great job!"
              : `${8 - state.waterGlasses} more glass${8 - state.waterGlasses !== 1 ? "es" : ""} to reach your goal`}
          </p>
        </div>
      )}

      {/* Weight Tab */}
      {activeTab === "weight" && (
        <div className="glass-card p-6 space-y-5 fade-up">
          <h2 className="font-display font-bold">Weight Tracker</h2>
          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Enter weight (kg)..."
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm"
              data-ocid="health.weight.input"
            />
            <button
              type="button"
              onClick={handleAddWeight}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="health.weight.submit_button"
            >
              Log
            </button>
          </div>
          {state.weightHistory.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">History</p>
              <div className="flex gap-2 items-end h-24">
                {state.weightHistory.slice(-7).map((e, i) => {
                  const vals = state.weightHistory
                    .slice(-7)
                    .map((x) => x.weight);
                  const min = Math.min(...vals) - 2;
                  const max = Math.max(...vals) + 2;
                  const h = ((e.weight - min) / (max - min)) * 80 + 5;
                  return (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <span className="text-xs text-muted-foreground">
                        {e.weight}
                      </span>
                      <div
                        className="w-full rounded-t-lg transition-all"
                        style={{
                          height: `${h}px`,
                          background: "oklch(0.52 0.24 290 / 0.7)",
                        }}
                      />
                      <span
                        className="text-xs text-muted-foreground truncate w-full text-center"
                        style={{ fontSize: "10px" }}
                      >
                        {e.date.split("/")[0]}/{e.date.split("/")[1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p
              className="text-muted-foreground text-sm text-center py-4"
              data-ocid="health.weight.empty_state"
            >
              No weight logs yet. Start tracking!
            </p>
          )}
        </div>
      )}

      {/* Workout Tab */}
      {activeTab === "workout" && (
        <div className="space-y-4 fade-up">
          <div className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold">Log Workout</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={workout.type}
                onChange={(e) =>
                  setWorkout((p) => ({ ...p, type: e.target.value }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.workout.type.select"
              >
                {[
                  "Running",
                  "Cycling",
                  "Swimming",
                  "Weights",
                  "Yoga",
                  "HIIT",
                  "Walking",
                  "Other",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Duration (min)"
                value={workout.duration}
                onChange={(e) =>
                  setWorkout((p) => ({ ...p, duration: e.target.value }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.workout.duration.input"
              />
              <select
                value={workout.intensity}
                onChange={(e) =>
                  setWorkout((p) => ({ ...p, intensity: e.target.value }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.workout.intensity.select"
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddWorkout}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="health.workout.submit_button"
            >
              💪 Log Workout
            </button>
          </div>
          {state.workouts.length > 0 && (
            <div className="space-y-2">
              {state.workouts.slice(-5).map((w, i) => (
                <div
                  key={i}
                  className="glass-card p-4 flex items-center justify-between"
                  data-ocid={`health.workout.item.${i + 1}`}
                >
                  <div>
                    <span className="font-semibold text-sm">{w.type}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {w.date}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="badge-purple px-2 py-0.5 rounded-full text-xs">
                      {w.duration} min
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${w.intensity === "high" ? "badge-red" : w.intensity === "medium" ? "badge-orange" : "badge-green"}`}
                    >
                      {w.intensity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Meals Tab */}
      {activeTab === "meals" && (
        <div className="space-y-4 fade-up">
          <div className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold">Meal Log</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={meal.slot}
                onChange={(e) =>
                  setMeal((p) => ({
                    ...p,
                    slot: e.target.value as MealEntry["slot"],
                  }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.meal.slot.select"
              >
                <option value="breakfast">🌳 Breakfast</option>
                <option value="lunch">☀️ Lunch</option>
                <option value="dinner">🌝 Dinner</option>
                <option value="snack">🍪 Snack</option>
              </select>
              <input
                type="text"
                placeholder="What did you eat?"
                value={meal.description}
                onChange={(e) =>
                  setMeal((p) => ({ ...p, description: e.target.value }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.meal.input"
              />
              <input
                type="number"
                placeholder="Calories (est.)"
                value={meal.calories}
                onChange={(e) =>
                  setMeal((p) => ({ ...p, calories: e.target.value }))
                }
                className="px-4 py-2.5 rounded-xl text-sm"
                data-ocid="health.meal.calories.input"
              />
            </div>
            <button
              type="button"
              onClick={handleAddMeal}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="health.meal.submit_button"
            >
              🥗 Log Meal
            </button>
          </div>
          {state.meals.length > 0 && (
            <div className="space-y-2">
              {state.meals.slice(-6).map((m, i) => (
                <div
                  key={i}
                  className="glass-card p-3 flex items-center justify-between"
                  data-ocid={`health.meal.item.${i + 1}`}
                >
                  <div>
                    <span className="text-sm">{m.description}</span>
                    <span className="text-xs text-muted-foreground ml-2 capitalize">
                      {m.slot}
                    </span>
                  </div>
                  {m.calories > 0 && (
                    <span className="badge-orange px-2 py-0.5 rounded-full text-xs">
                      {m.calories} kcal
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
