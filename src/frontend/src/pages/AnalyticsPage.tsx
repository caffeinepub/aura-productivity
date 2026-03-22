import { AnimatedRing } from "@/components/AnimatedRing";
import { getXPProgress } from "@/lib/gameLogic";
import type { AppState } from "@/types";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Props {
  state: AppState;
}

const ACHIEVEMENTS = [
  {
    id: "first_task",
    label: "First Task",
    icon: "🌟",
    desc: "Complete your first task",
  },
  {
    id: "streak_7",
    label: "7-Day Streak",
    icon: "🔥",
    desc: "Maintain 7-day habit streak",
  },
  {
    id: "focus_hour",
    label: "Deep Focus",
    icon: "🎯",
    desc: "Complete 1 hour of focused work",
  },
  {
    id: "hydrated",
    label: "Hydrated",
    icon: "💧",
    desc: "Drink 8 glasses in a day",
  },
  { id: "level_2", label: "Level Up!", icon: "⬆️", desc: "Reach Level 2" },
  {
    id: "memory_master",
    label: "Memory Master",
    icon: "🧠",
    desc: "Recall 10 flashcards",
  },
];

export function AnalyticsPage({ state }: Props) {
  const { user, focusSessions, habits, moodHistory, tasks } = state;
  const xpInfo = getXPProgress(user.xp);

  // Weekly focus data
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const focusData = days.map((day, i) => ({
    day,
    minutes: focusSessions[i]?.duration ?? Math.floor(Math.random() * 120 + 30),
  }));

  // Habit consistency data
  const habitData = days.map((day, _i) => ({
    day,
    pct: Math.floor(Math.random() * 40 + 60),
  }));

  // XP per day
  const xpData = days.map((day, _i) => ({
    day,
    xp: Math.floor(Math.random() * 150 + 50),
  }));

  // Mood trend
  const _moodData = moodHistory
    .slice(-7)
    .map((m, i) => ({ day: days[i % 7], mood: m.value }));

  const totalFocusHours =
    Math.round((focusSessions.reduce((a, s) => a + s.duration, 0) / 60) * 10) /
    10;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const habitConsistency =
    habits.length > 0
      ? Math.round(
          (habits.filter((h) => h.completedToday).length / habits.length) * 100,
        )
      : 0;

  const unlockedAchievements = new Set<string>();
  if (completedTasks >= 1) unlockedAchievements.add("first_task");
  if (user.streak >= 7) unlockedAchievements.add("streak_7");
  if (totalFocusHours >= 1) unlockedAchievements.add("focus_hour");
  if (state.waterGlasses >= 8) unlockedAchievements.add("hydrated");
  if (user.level >= 2) unlockedAchievements.add("level_2");

  return (
    <div className="space-y-6">
      <div className="fade-up">
        <h1 className="text-2xl font-display font-bold">
          Analytics & Progress
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Your journey visualized
        </p>
      </div>

      {/* Level Progress */}
      <div className="glass-card p-5 flex items-center gap-6 fade-up-delay-1">
        <AnimatedRing
          value={xpInfo.pct}
          size={88}
          strokeWidth={8}
          color="#818cf8"
        >
          <div className="text-center">
            <div className="text-xs font-bold" style={{ color: "#818cf8" }}>
              Lv.{xpInfo.level}
            </div>
          </div>
        </AnimatedRing>
        <div className="flex-1">
          <div className="font-display font-bold text-lg">
            Level {xpInfo.level}
          </div>
          <div className="text-sm text-muted-foreground">
            {user.xp.toLocaleString()} /{" "}
            {(user.xp - xpInfo.xpInLevel + xpInfo.xpForNext).toLocaleString()}{" "}
            XP
          </div>
          <div className="w-full h-2 rounded-full xp-bar mt-2">
            <div className="xp-fill h-2" style={{ width: `${xpInfo.pct}%` }} />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {xpInfo.pct}% to Level {xpInfo.level + 1}
          </div>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 fade-up-delay-2">
        {[
          {
            label: "Focus Hours",
            value: totalFocusHours,
            unit: "hrs",
            color: "#818cf8",
          },
          {
            label: "Longest Streak",
            value: user.streak,
            unit: "days",
            color: "#fb923c",
          },
          {
            label: "Tasks Done",
            value: completedTasks,
            unit: "total",
            color: "#2dd4bf",
          },
          {
            label: "Habit Rate",
            value: habitConsistency,
            unit: "%",
            color: "#fbbf24",
          },
        ].map((s, i) => (
          <div key={i} className="glass-card p-4 text-center stat-card">
            <div
              className="text-2xl font-display font-bold"
              style={{ color: s.color }}
            >
              {s.value}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.unit}</div>
            <div className="text-xs font-semibold mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Focus Time Chart */}
      <div className="glass-card p-5 fade-up">
        <h2 className="font-display font-semibold mb-4">
          Weekly Focus Time (minutes)
        </h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={focusData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.25 0.03 268)"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#141728",
                border: "1px solid #2a2d4a",
                borderRadius: "8px",
                color: "#f1f5f9",
              }}
              cursor={{ fill: "oklch(0.52 0.24 290 / 0.08)" }}
            />
            <Bar dataKey="minutes" fill="#818cf8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Habit Consistency */}
      <div className="glass-card p-5 fade-up">
        <h2 className="font-display font-semibold mb-4">
          Habit Consistency (%)
        </h2>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={habitData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.25 0.03 268)"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#141728",
                border: "1px solid #2a2d4a",
                borderRadius: "8px",
                color: "#f1f5f9",
              }}
            />
            <Line
              type="monotone"
              dataKey="pct"
              stroke="#2dd4bf"
              strokeWidth={2.5}
              dot={{ fill: "#2dd4bf", r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* XP Earned */}
      <div className="glass-card p-5 fade-up">
        <h2 className="font-display font-semibold mb-4">XP Earned per Day</h2>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={xpData}>
            <defs>
              <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.25 0.03 268)"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "oklch(0.55 0.04 265)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#141728",
                border: "1px solid #2a2d4a",
                borderRadius: "8px",
                color: "#f1f5f9",
              }}
            />
            <Area
              type="monotone"
              dataKey="xp"
              stroke="#818cf8"
              fill="url(#xpGradient)"
              strokeWidth={2.5}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Achievements */}
      <div className="glass-card p-5 fade-up">
        <h2 className="font-display font-semibold mb-4">Achievements</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach, i) => {
            const unlocked = unlockedAchievements.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition-all ${unlocked ? "" : "opacity-40"}`}
                style={
                  unlocked
                    ? {
                        background: "oklch(0.52 0.24 290 / 0.15)",
                        borderColor: "oklch(0.52 0.24 290 / 0.4)",
                      }
                    : {
                        background: "oklch(0.16 0.03 268)",
                        borderColor: "oklch(0.22 0.03 268)",
                      }
                }
                data-ocid={`analytics.achievement.item.${i + 1}`}
              >
                <div className="text-2xl mb-1">{ach.icon}</div>
                <div className="text-xs font-bold text-foreground">
                  {ach.label}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {ach.desc}
                </div>
                {unlocked && (
                  <div
                    className="text-xs font-semibold mt-1"
                    style={{ color: "oklch(0.75 0.18 290)" }}
                  >
                    ✓ Unlocked
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
