import { setSoundEnabled } from "@/lib/sounds";
import type { AppState } from "@/types";
import { useState } from "react";

interface Props {
  state: AppState;
  onUpdateUser: (name: string) => void;
  soundOn: boolean;
  onToggleSound: () => void;
}

export function SettingsPage({
  state,
  onUpdateUser,
  soundOn,
  onToggleSound,
}: Props) {
  const [name, setName] = useState(state.user.name);
  const [saved, setSaved] = useState(false);
  const [theme, setTheme] = useState("dark-navy");
  const [notifs, setNotifs] = useState({
    water: true,
    pomodoro: true,
    habits: true,
  });

  const handleSaveName = () => {
    if (!name.trim()) return;
    onUpdateUser(name.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleToggleSound = () => {
    onToggleSound();
    setSoundEnabled(!soundOn);
  };

  return (
    <div className="space-y-6">
      <div className="fade-up">
        <h1 className="text-2xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Customize your experience
        </p>
      </div>

      {/* Profile */}
      <div className="glass-card p-6 space-y-4 fade-up-delay-1">
        <h2 className="font-display font-semibold">Profile</h2>
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{
              background: "oklch(0.52 0.24 290 / 0.3)",
              color: "oklch(0.75 0.18 290)",
            }}
          >
            {state.user.name[0]?.toUpperCase()}
          </div>
          <div>
            <div className="font-semibold">{state.user.name}</div>
            <div className="text-xs text-muted-foreground">
              Level {state.user.level} · {state.user.xp.toLocaleString()} XP
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm"
            placeholder="Your name"
            data-ocid="settings.name.input"
          />
          <button
            type="button"
            onClick={handleSaveName}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: "oklch(0.52 0.24 290)" }}
            data-ocid="settings.name.save_button"
          >
            {saved ? "✓ Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Sound */}
      <div className="glass-card p-6 space-y-4 fade-up-delay-2">
        <h2 className="font-display font-semibold">Sound & Notifications</h2>
        <div className="space-y-3">
          {[
            {
              key: "sound",
              label: "Sound Effects",
              desc: "Completion chimes, XP sounds",
              value: soundOn,
              toggle: handleToggleSound,
            },
            {
              key: "water",
              label: "Water Reminders",
              desc: "Remind me to drink water",
              value: notifs.water,
              toggle: () => setNotifs((p) => ({ ...p, water: !p.water })),
            },
            {
              key: "pomodoro",
              label: "Pomodoro Alerts",
              desc: "Session start/end notifications",
              value: notifs.pomodoro,
              toggle: () => setNotifs((p) => ({ ...p, pomodoro: !p.pomodoro })),
            },
            {
              key: "habits",
              label: "Habit Reminders",
              desc: "Daily habit check-in alerts",
              value: notifs.habits,
              toggle: () => setNotifs((p) => ({ ...p, habits: !p.habits })),
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between py-1"
            >
              <div>
                <div className="text-sm font-semibold">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
              <button
                type="button"
                onClick={item.toggle}
                className={"w-12 h-6 rounded-full relative transition-all"}
                style={
                  item.value
                    ? { background: "oklch(0.52 0.24 290)" }
                    : { background: "oklch(0.22 0.04 268)" }
                }
                data-ocid={`settings.${item.key}.toggle`}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
                  style={{ left: item.value ? "1.5rem" : "0.125rem" }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Theme */}
      <div className="glass-card p-6 space-y-4 fade-up">
        <h2 className="font-display font-semibold">Theme</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              id: "dark-navy",
              label: "Dark Navy",
              colors: ["#0a0c1a", "#7c3aed"],
            },
            {
              id: "midnight",
              label: "Midnight",
              colors: ["#0f0f0f", "#3b82f6"],
            },
            {
              id: "forest",
              label: "Forest Dark",
              colors: ["#0a1a0e", "#22c55e"],
            },
          ].map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`p-3 rounded-xl border text-xs font-semibold transition-all ${theme === t.id ? "" : ""}`}
              style={
                theme === t.id
                  ? {
                      borderColor: "oklch(0.52 0.24 290 / 0.6)",
                      background: "oklch(0.52 0.24 290 / 0.15)",
                    }
                  : {
                      borderColor: "oklch(0.22 0.03 268)",
                      background: "oklch(0.16 0.03 268)",
                    }
              }
              data-ocid={`settings.theme.${t.id}.button`}
            >
              <div className="flex gap-1 mb-2 justify-center">
                {t.colors.map((c, i) => (
                  <div
                    key={i}
                    className="w-5 h-5 rounded-full"
                    style={{ background: c }}
                  />
                ))}
              </div>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* App Info */}
      <div className="glass-card p-5 fade-up">
        <h2 className="font-display font-semibold mb-3">About LifeForge</h2>
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>Version 2.0.0 — Ultra Premium Edition</p>
          <p>Built for high-performers who demand the best.</p>
          <p className="mt-3 text-xs">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href="https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=lifeforge"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
