import { AnimatedRing } from "@/components/AnimatedRing";
import { playComplete, playXP } from "@/lib/sounds";
import type { AppState, Task } from "@/types";
import { useState } from "react";

interface Props {
  state: AppState;
  onAddXP: (amount: number, reason: string) => void;
  onCompleteTask: (id: string) => void;
  onSetPage: (page: string) => void;
  onOpenMood: () => void;
  onOpenBreathing: () => void;
  onAddTask: (task: Task) => void;
}

const QUOTES = [
  "Small steps every day lead to massive results.",
  "Discipline is choosing between what you want now and what you want most.",
  "You don't have to be extreme, just consistent.",
  "Progress, not perfection.",
  "One focused hour beats ten distracted ones.",
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function Dashboard({
  state,
  onAddXP,
  onCompleteTask,
  onSetPage,
  onOpenMood,
  onOpenBreathing,
  onAddTask,
}: Props) {
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    category: "study" as Task["category"],
    priority: "medium" as Task["priority"],
  });
  const [startNowTask, setStartNowTask] = useState<Task | null>(null);
  const [countdown, setCountdown] = useState(0);

  const quote = QUOTES[new Date().getDay() % QUOTES.length];
  const { user, tasks, habits, waterGlasses, moodHistory, focusSessions } =
    state;

  const completedToday = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const habitsDoneToday = habits.filter((h) => h.completedToday).length;
  const totalHabits = habits.length;
  const todayFocusMin = focusSessions.reduce((a, s) => a + s.duration, 0);
  const lastMood = moodHistory[moodHistory.length - 1]?.value ?? 7.5;
  const prevMood = moodHistory[moodHistory.length - 2]?.value ?? 7.0;

  const { xp, maxXp, level, streak } = user;
  const xpPct = Math.round((xp / maxXp) * 100);
  const focusPct = Math.min(100, Math.round((todayFocusMin / 180) * 100));
  const habitPct =
    totalHabits > 0 ? Math.round((habitsDoneToday / totalHabits) * 100) : 0;
  const waterPct = Math.round((waterGlasses / 8) * 100);
  const taskPct =
    totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0;
  const moodPct = Math.round((lastMood / 10) * 100);

  const handleStartNow = (task: Task) => {
    setStartNowTask(task);
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setStartNowTask(null);
          onSetPage("focus");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    onAddTask({
      id: Date.now().toString(),
      title: newTask.title,
      category: newTask.category,
      priority: newTask.priority,
      completed: false,
      subtasks: [],
    });
    setNewTask({ title: "", category: "study", priority: "medium" });
    setShowAddTask(false);
    playXP();
  };

  const statCards = [
    {
      key: "focus",
      label: "Focus Score",
      icon: "⏱",
      value: focusPct,
      color: "#818cf8",
      main: `${Math.floor(todayFocusMin / 60)}h ${todayFocusMin % 60}m focused today`,
      badge: "+12% vs yesterday",
      badgeType: "green",
      delay: "fade-up-delay-1",
    },
    {
      key: "streak",
      label: "Streak",
      icon: "🔥",
      value: Math.min(100, streak * 5),
      color: "#fb923c",
      main: `${streak} days unbroken`,
      badge: streak >= 7 ? "Personal best!" : "Keep going!",
      badgeType: streak >= 7 ? "green" : "orange",
      delay: "fade-up-delay-2",
    },
    {
      key: "habits",
      label: "Habits",
      icon: "✅",
      value: habitPct,
      color: "#2dd4bf",
      main: `${habitsDoneToday}/${totalHabits} completed today`,
      badge: `${habitPct}% consistency`,
      badgeType: habitPct >= 70 ? "green" : "orange",
      delay: "fade-up-delay-3",
    },
    {
      key: "water",
      label: "Hydration",
      icon: "💧",
      value: waterPct,
      color: waterPct < 50 ? "#fb923c" : "#38bdf8",
      main: `${waterGlasses}/8 glasses today`,
      badge: waterPct < 50 ? "Needs Attention" : "On track!",
      badgeType: waterPct < 50 ? "red" : "green",
      delay: "fade-up-delay-4",
    },
    {
      key: "tasks",
      label: "Tasks Done",
      icon: "📊",
      value: taskPct,
      color: "#60a5fa",
      main: `${completedToday}/${totalTasks} tasks completed`,
      badge: `+${completedToday} today`,
      badgeType: "green",
      delay: "fade-up-delay-5",
    },
    {
      key: "mood",
      label: "Mood Index",
      icon: "😊",
      value: moodPct,
      color: "#fbbf24",
      main: `${lastMood.toFixed(1)} – feeling great`,
      badge: `+${(lastMood - prevMood).toFixed(1)} vs last week`,
      badgeType: lastMood >= prevMood ? "green" : "orange",
      delay: "fade-up-delay-6",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Countdown overlay */}
      {startNowTask && (
        <div
          className="overlay flex flex-col items-center justify-center"
          data-ocid="dashboard.modal"
        >
          <div className="glass-card p-10 flex flex-col items-center gap-6 text-center max-w-sm">
            <div className="text-6xl font-display font-bold gradient-text">
              {countdown}
            </div>
            <div className="text-lg font-semibold text-foreground">
              {startNowTask.title}
            </div>
            <p className="text-muted-foreground text-sm">
              Starting focus session in {countdown} second
              {countdown !== 1 ? "s" : ""}...
            </p>
            <p className="text-xs text-muted-foreground italic">
              "The secret of getting ahead is getting started."
            </p>
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setStartNowTask(null)}
              data-ocid="dashboard.cancel_button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between fade-up">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            {getGreeting()}, {user.name} 👋
          </h1>
          <p className="text-muted-foreground mt-1">{quote}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onOpenBreathing}
            className="px-3 py-2 rounded-lg glass text-sm text-muted-foreground hover:text-foreground transition-all"
            data-ocid="dashboard.secondary_button"
          >
            🧘 Breathe
          </button>
          <button
            type="button"
            onClick={onOpenMood}
            className="px-3 py-2 rounded-lg glass text-sm text-muted-foreground hover:text-foreground transition-all"
            data-ocid="dashboard.mood_button"
          >
            😊 Mood
          </button>
          <button
            type="button"
            onClick={() => setShowAddTask(true)}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all glow-purple"
            style={{ background: "oklch(0.52 0.24 290)" }}
            data-ocid="dashboard.primary_button"
          >
            ➕ Add Today
          </button>
        </div>
      </div>

      {/* Future Self Banner */}
      <div
        className="glass-card p-5 fade-up-delay-1"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.16 0.04 280 / 0.9), oklch(0.13 0.03 260 / 0.95))",
        }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="text-3xl">⭐</div>
            <div>
              <div className="font-display font-bold text-foreground text-lg">
                Your future self is built today
              </div>
              <div className="text-muted-foreground text-sm mt-0.5">
                Level {level} · {streak}-day streak · {xp.toLocaleString()} XP
                earned
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-muted-foreground">
              {xpPct}% to Lv.{level + 1}
            </div>
            <div className="w-32 h-2 rounded-full xp-bar">
              <div className="xp-fill h-2" style={{ width: `${xpPct}%` }} />
            </div>
            <button
              type="button"
              onClick={() => onSetPage("analytics")}
              className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:opacity-80"
              style={{
                background: "oklch(0.52 0.24 290 / 0.2)",
                color: "oklch(0.75 0.18 290)",
                border: "1px solid oklch(0.52 0.24 290 / 0.3)",
              }}
              data-ocid="dashboard.link"
            >
              View Progress →
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div
            key={card.key}
            className={`glass-card p-5 stat-card ${card.delay}`}
            data-ocid={`dashboard.${card.key}.card`}
          >
            <div className="flex items-center gap-4">
              <AnimatedRing
                value={card.value}
                size={80}
                strokeWidth={7}
                color={card.color}
              >
                <span className="text-xl">{card.icon}</span>
              </AnimatedRing>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {card.label}
                </div>
                <div className="text-2xl font-display font-bold text-foreground mt-0.5">
                  {card.value}%
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">
                  {card.main}
                </div>
                <span
                  className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-xs font-medium badge-${card.badgeType}`}
                >
                  {card.badge}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Tasks */}
      <div className="glass-card p-5 fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-foreground">
            Today's Tasks
          </h2>
          <button
            type="button"
            onClick={() => onSetPage("tasks")}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="dashboard.tasks.link"
          >
            View all →
          </button>
        </div>
        {tasks.length === 0 ? (
          <div
            className="text-center py-8 text-muted-foreground"
            data-ocid="dashboard.tasks.empty_state"
          >
            <div className="text-4xl mb-2">✨</div>
            <p>No tasks yet. Add your first task!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.slice(0, 5).map((task, idx) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5"
                data-ocid={`dashboard.tasks.item.${idx + 1}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onCompleteTask(task.id);
                    if (!task.completed) {
                      playComplete();
                      onAddXP(10, "Task completed");
                    }
                  }}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    task.completed
                      ? "border-transparent"
                      : "border-white/30 hover:border-purple-400"
                  }`}
                  style={
                    task.completed
                      ? {
                          background: "oklch(0.52 0.24 290)",
                          borderColor: "transparent",
                        }
                      : {}
                  }
                  data-ocid={`dashboard.tasks.checkbox.${idx + 1}`}
                >
                  {task.completed && (
                    <span className="text-white text-xs">✓</span>
                  )}
                </button>
                <span
                  className={`flex-1 text-sm ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
                >
                  {task.title}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                    task.category === "study"
                      ? "badge-purple"
                      : task.category === "health"
                        ? "badge-green"
                        : "badge-orange"
                  }`}
                >
                  {task.category}
                </span>
                {!task.completed && (
                  <button
                    type="button"
                    onClick={() => handleStartNow(task)}
                    className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-all hover:opacity-80"
                    style={{
                      background: "oklch(0.52 0.24 290 / 0.2)",
                      color: "oklch(0.75 0.18 290)",
                    }}
                    data-ocid={`dashboard.tasks.start_button.${idx + 1}`}
                  >
                    ⚡ Start
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 fade-up">
        {[
          { icon: "⏱", label: "Start Focus", page: "focus", color: "#818cf8" },
          {
            icon: "💪",
            label: "Log Workout",
            page: "health",
            color: "#2dd4bf",
          },
          {
            icon: "🧠",
            label: "Memory Boost",
            page: "memory",
            color: "#fb923c",
          },
          {
            icon: "📈",
            label: "Analytics",
            page: "analytics",
            color: "#fbbf24",
          },
        ].map((action, i) => (
          <button
            type="button"
            key={action.page}
            onClick={() => onSetPage(action.page)}
            className="glass-card p-4 flex flex-col items-center gap-2 text-center transition-all hover:scale-105 active:scale-95"
            data-ocid={`dashboard.action.button.${i + 1}`}
          >
            <span className="text-2xl">{action.icon}</span>
            <span
              className="text-xs font-semibold"
              style={{ color: action.color }}
            >
              {action.label}
            </span>
          </button>
        ))}
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div
          className="overlay flex items-center justify-center"
          data-ocid="dashboard.add_task.dialog"
        >
          <div className="glass-card p-6 w-full max-w-md mx-4">
            <h3 className="font-display font-bold text-lg mb-4 text-foreground">
              Add New Task
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Task title..."
                value={newTask.title}
                onChange={(e) =>
                  setNewTask((p) => ({ ...p, title: e.target.value }))
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="dashboard.add_task.input"
              />
              <select
                value={newTask.category}
                onChange={(e) =>
                  setNewTask((p) => ({
                    ...p,
                    category: e.target.value as Task["category"],
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="dashboard.add_task.select"
              >
                <option value="study">📚 Study</option>
                <option value="health">💪 Health</option>
                <option value="growth">🌱 Personal Growth</option>
              </select>
              <select
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask((p) => ({
                    ...p,
                    priority: e.target.value as Task["priority"],
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="dashboard.add_task.priority.select"
              >
                <option value="high">🔴 High Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="low">🟢 Low Priority</option>
              </select>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={handleAddTask}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="dashboard.add_task.submit_button"
              >
                Add Task
              </button>
              <button
                type="button"
                onClick={() => setShowAddTask(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-muted-foreground glass transition-all hover:text-foreground"
                data-ocid="dashboard.add_task.cancel_button"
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
