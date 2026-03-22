import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface TaskView {
    title: string;
    completed: boolean;
    deadline: bigint;
    category: Category;
    subtasks: Array<string>;
}
export interface PomodoroView {
    duration: bigint;
    timestamp: bigint;
}
export interface MealLogView {
    date: bigint;
    description: string;
}
export interface WaterIntakeView {
    glasses: bigint;
    date: bigint;
}
export interface Task {
    title: string;
    completed: boolean;
    deadline: Time;
    category: Category;
    subtasks: Array<string>;
}
export interface MoodEntryView {
    date: bigint;
    mood: bigint;
    note?: string;
}
export interface UserStatsView {
    xp: bigint;
    tasksCompleted: bigint;
    level: bigint;
    achievements: Array<string>;
    focusMinutes: bigint;
}
export interface HealthLogView {
    weight?: number;
    date: bigint;
    workoutDuration?: bigint;
    workoutType?: string;
}
export interface HabitView {
    streak: bigint;
    name: string;
    lastCheckIn: bigint;
}
export interface FlashcardDeck {
    cards: Array<Flashcard>;
    name: string;
}
export interface Flashcard {
    front: string;
    back: string;
    recalled: boolean;
}
export enum Category {
    growth = "growth",
    study = "study",
    health = "health"
}
export interface backendInterface {
    addTask(task: Task): Promise<void>;
    checkInHabit(habitName: string): Promise<void>;
    completeTask(taskId: string): Promise<void>;
    deleteTask(taskId: string): Promise<void>;
    getAllFlashcardDecks(): Promise<Array<FlashcardDeck>>;
    getAllHabits(): Promise<Array<HabitView>>;
    getAllHealthLogs(): Promise<Array<HealthLogView>>;
    getAllMealLogs(): Promise<Array<MealLogView>>;
    getAllMoodEntries(): Promise<Array<MoodEntryView>>;
    getAllPomodoros(): Promise<Array<PomodoroView>>;
    getAllTasks(): Promise<Array<TaskView>>;
    getAllWaterIntakes(): Promise<Array<WaterIntakeView>>;
    getHabitStreaks(): Promise<Array<[string, bigint]>>;
    getTasksByCategory(category: Category): Promise<Array<Task>>;
    getUserStats(): Promise<UserStatsView>;
    getWeeklyFocusTime(startTime: Time, endTime: Time): Promise<bigint>;
    logPomodoro(duration: bigint): Promise<void>;
}
