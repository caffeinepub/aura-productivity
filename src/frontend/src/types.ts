export interface User {
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  streak: number;
}

export interface Task {
  id: string;
  title: string;
  category: "study" | "health" | "growth";
  priority: "high" | "medium" | "low";
  completed: boolean;
  subtasks: string[];
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  streak: number;
  completedToday: boolean;
  history: boolean[];
}

export interface FocusSession {
  duration: number;
  date: string;
}

export interface MoodEntry {
  value: number;
  note: string;
  date: string;
}

export interface WeightEntry {
  weight: number;
  date: string;
}

export interface WorkoutEntry {
  type: string;
  duration: number;
  intensity: "low" | "medium" | "high";
  date: string;
}

export interface MealEntry {
  slot: "breakfast" | "lunch" | "dinner" | "snack";
  description: string;
  calories: number;
  date: string;
}

export interface AppState {
  user: User;
  tasks: Task[];
  habits: Habit[];
  focusSessions: FocusSession[];
  moodHistory: MoodEntry[];
  waterGlasses: number;
  weightHistory: WeightEntry[];
  workouts: WorkoutEntry[];
  meals: MealEntry[];
}
