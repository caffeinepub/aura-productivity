import { playComplete, playXP } from "@/lib/sounds";
import type { AppState, Task } from "@/types";
import { useState } from "react";

interface Props {
  state: AppState;
  onAddXP: (amount: number, reason: string) => void;
  onCompleteTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (task: Task) => void;
  onSetPage: (page: string) => void;
}

const CATEGORIES = ["all", "study", "health", "growth"] as const;
type FilterCat = (typeof CATEGORIES)[number];

export function TasksPage({
  state,
  onAddXP,
  onCompleteTask,
  onDeleteTask,
  onAddTask,
  onSetPage,
}: Props) {
  const [filter, setFilter] = useState<FilterCat>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "study" as Task["category"],
    priority: "medium" as Task["priority"],
    subtask: "",
  });
  const [subtasks, setSubtasks] = useState<string[]>([]);

  const filtered =
    filter === "all"
      ? state.tasks
      : state.tasks.filter((t) => t.category === filter);

  const handleAdd = () => {
    if (!form.title.trim()) return;
    onAddTask({
      id: Date.now().toString(),
      title: form.title,
      category: form.category,
      priority: form.priority,
      completed: false,
      subtasks,
    });
    setForm({ title: "", category: "study", priority: "medium", subtask: "" });
    setSubtasks([]);
    setShowAdd(false);
    playXP();
  };

  const addSubtask = () => {
    if (!form.subtask.trim()) return;
    setSubtasks((p) => [...p, form.subtask.trim()]);
    setForm((p) => ({ ...p, subtask: "" }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Task Manager
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {state.tasks.filter((t) => t.completed).length}/{state.tasks.length}{" "}
            completed today
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white glow-purple"
          style={{ background: "oklch(0.52 0.24 290)" }}
          data-ocid="tasks.add_button"
        >
          ➕ New Task
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 fade-up-delay-1" data-ocid="tasks.filter.tab">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              filter === cat
                ? "text-white"
                : "text-muted-foreground glass hover:text-foreground"
            }`}
            style={filter === cat ? { background: "oklch(0.52 0.24 290)" } : {}}
            data-ocid={`tasks.${cat}.tab`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-3 fade-up-delay-2">
        {filtered.length === 0 ? (
          <div
            className="glass-card p-10 text-center"
            data-ocid="tasks.empty_state"
          >
            <div className="text-5xl mb-3">📝</div>
            <p className="text-muted-foreground">
              No tasks in this category. Add one!
            </p>
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: "oklch(0.52 0.24 290)" }}
              data-ocid="tasks.empty.add_button"
            >
              Add Task
            </button>
          </div>
        ) : (
          filtered.map((task, idx) => (
            <div
              key={task.id}
              className={`glass-card p-4 transition-all stat-card ${task.completed ? "opacity-60" : ""}`}
              data-ocid={`tasks.item.${idx + 1}`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onCompleteTask(task.id);
                    if (!task.completed) {
                      playComplete();
                      onAddXP(10, "Task");
                    }
                  }}
                  className={
                    "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                  }
                  style={
                    task.completed
                      ? {
                          background: "oklch(0.52 0.24 290)",
                          borderColor: "transparent",
                        }
                      : { borderColor: "oklch(0.4 0.04 268)" }
                  }
                  data-ocid={`tasks.checkbox.${idx + 1}`}
                >
                  {task.completed && (
                    <span className="text-white text-xs">✓</span>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div
                    className={`font-medium text-sm ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
                  >
                    {task.title}
                  </div>
                  {task.subtasks.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {task.subtasks.map((st, si) => (
                        <div
                          key={si}
                          className="text-xs text-muted-foreground flex items-center gap-2"
                        >
                          <span className="w-3 h-3 rounded-full border border-white/20 flex-shrink-0" />
                          {st}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2 mt-2">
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
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        task.priority === "high"
                          ? "badge-red"
                          : task.priority === "medium"
                            ? "badge-orange"
                            : "badge-green"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {!task.completed && (
                    <button
                      type="button"
                      onClick={() => onSetPage("focus")}
                      className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-all hover:opacity-80"
                      style={{
                        background: "oklch(0.52 0.24 290 / 0.2)",
                        color: "oklch(0.75 0.18 290)",
                      }}
                      data-ocid={`tasks.start_button.${idx + 1}`}
                    >
                      ⚡
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="text-xs px-2.5 py-1 rounded-lg transition-all hover:opacity-80 badge-red"
                    data-ocid={`tasks.delete_button.${idx + 1}`}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      {showAdd && (
        <div
          className="overlay flex items-center justify-center"
          data-ocid="tasks.add.dialog"
        >
          <div className="glass-card p-6 w-full max-w-md mx-4">
            <h3 className="font-display font-bold text-lg mb-4">New Task</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Task title..."
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="tasks.add.input"
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as Task["category"],
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="tasks.add.category.select"
              >
                <option value="study">📚 Study</option>
                <option value="health">💪 Health</option>
                <option value="growth">🌱 Growth</option>
              </select>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    priority: e.target.value as Task["priority"],
                  }))
                }
                className="w-full px-4 py-2.5 rounded-xl text-sm"
                data-ocid="tasks.add.priority.select"
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add subtask..."
                  value={form.subtask}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, subtask: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === "Enter" && addSubtask()}
                  className="flex-1 px-4 py-2 rounded-xl text-sm"
                  data-ocid="tasks.add.subtask.input"
                />
                <button
                  type="button"
                  onClick={addSubtask}
                  className="px-3 rounded-xl text-sm glass"
                  data-ocid="tasks.add.subtask.button"
                >
                  +
                </button>
              </div>
              {subtasks.length > 0 && (
                <div className="space-y-1">
                  {subtasks.map((st, i) => (
                    <div
                      key={i}
                      className="text-xs text-muted-foreground flex items-center justify-between px-2"
                    >
                      <span>• {st}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSubtasks((p) => p.filter((_, j) => j !== i))
                        }
                        className="text-muted-foreground/60 hover:text-red-400"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "oklch(0.52 0.24 290)" }}
                data-ocid="tasks.add.submit_button"
              >
                Add Task
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-muted-foreground glass"
                data-ocid="tasks.add.cancel_button"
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
