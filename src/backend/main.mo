import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Set "mo:core/Set";
import Order "mo:core/Order";
import Int "mo:core/Int";

actor {
  public type Category = {
    #study;
    #health;
    #growth;
  };

  public type Habit = {
    name : Text;
    streak : Nat;
    lastCheckIn : Time.Time;
  };

  public type HabitView = {
    name : Text;
    streak : Nat;
    lastCheckIn : Int;
  };

  public type Pomodoro = {
    duration : Nat;
    timestamp : Time.Time;
  };

  public type PomodoroView = {
    duration : Nat;
    timestamp : Int;
  };

  public type WaterIntake = {
    date : Time.Time;
    glasses : Nat;
  };

  public type WaterIntakeView = {
    date : Int;
    glasses : Nat;
  };

  public type MealLog = {
    date : Time.Time;
    description : Text;
  };

  public type MealLogView = {
    date : Int;
    description : Text;
  };

  public type Flashcard = {
    front : Text;
    back : Text;
    recalled : Bool;
  };

  public type FlashcardDeck = {
    name : Text;
    cards : [Flashcard];
  };

  public type Task = {
    title : Text;
    category : Category;
    deadline : Time.Time;
    subtasks : [Text];
    completed : Bool;
  };

  public type TaskView = {
    title : Text;
    category : Category;
    deadline : Int;
    subtasks : [Text];
    completed : Bool;
  };

  public type HealthLog = {
    weight : ?Float;
    workoutType : ?Text;
    workoutDuration : ?Nat;
    date : Time.Time;
  };

  public type HealthLogView = {
    weight : ?Float;
    workoutType : ?Text;
    workoutDuration : ?Nat;
    date : Int;
  };

  public type MoodEntry = {
    mood : Nat;
    note : ?Text;
    date : Time.Time;
  };

  public type MoodEntryView = {
    mood : Nat;
    note : ?Text;
    date : Int;
  };

  public type UserStats = {
    xp : Nat;
    level : Nat;
    achievements : Set.Set<Text>;
    tasksCompleted : Nat;
    focusMinutes : Nat;
  };

  public type UserStatsView = {
    xp : Nat;
    level : Nat;
    achievements : [Text];
    tasksCompleted : Nat;
    focusMinutes : Nat;
  };

  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      switch (Text.compare(task1.title, task2.title)) {
        case (#equal) { Int.compare(task1.deadline, task2.deadline) };
        case (order) { order };
      };
    };

    public func compareByDeadline(task1 : Task, task2 : Task) : Order.Order {
      Int.compare(task1.deadline, task2.deadline);
    };
  };

  module Habit {
    public func compare(habit1 : Habit, habit2 : Habit) : Order.Order {
      Text.compare(habit1.name, habit2.name);
    };

    public func compareByStreak(habit1 : Habit, habit2 : Habit) : Order.Order {
      Nat.compare(habit1.streak, habit2.streak);
    };
  };

  module Pomodoro {
    public func compare(pomodoro1 : Pomodoro, pomodoro2 : Pomodoro) : Order.Order {
      Int.compare(pomodoro1.timestamp, pomodoro2.timestamp);
    };
  };

  module HealthLog {
    public func compare(log1 : HealthLog, log2 : HealthLog) : Order.Order {
      Int.compare(log1.date, log2.date);
    };
  };

  module WaterIntake {
    public func compare(intake1 : WaterIntake, intake2 : WaterIntake) : Order.Order {
      Int.compare(intake1.date, intake2.date);
    };
  };

  module MealLog {
    public func compare(log1 : MealLog, log2 : MealLog) : Order.Order {
      Int.compare(log1.date, log2.date);
    };
  };

  module Flashcard {
    public func compare(card1 : Flashcard, card2 : Flashcard) : Order.Order {
      Text.compare(card1.front, card2.front);
    };
  };

  module FlashcardDeck {
    public func compare(deck1 : FlashcardDeck, deck2 : FlashcardDeck) : Order.Order {
      Text.compare(deck1.name, deck2.name);
    };
  };

  module MoodEntry {
    public func compare(entry1 : MoodEntry, entry2 : MoodEntry) : Order.Order {
      Int.compare(entry1.date, entry2.date);
    };
  };

  module UserStats {
    public func compare(stats1 : UserStats, stats2 : UserStats) : Order.Order {
      Nat.compare(stats1.level, stats2.level);
    };
  };

  let tasks = Map.empty<Text, Task>();
  let habits = Map.empty<Text, Habit>();
  let pomodoros = Map.empty<Nat, Pomodoro>();
  let healthLogs = Map.empty<Nat, HealthLog>();
  let waterIntakes = Map.empty<Nat, WaterIntake>();
  let mealLogs = Map.empty<Nat, MealLog>();
  let flashcardDecks = Map.empty<Text, FlashcardDeck>();
  let moodEntries = Map.empty<Nat, MoodEntry>();
  var pomodoroId : Nat = 0;
  var healthLogId : Nat = 0;
  var waterIntakeId : Nat = 0;
  var mealLogId : Nat = 0;
  var moodEntryId : Nat = 0;
  var xp : Nat = 0;
  var level : Nat = 1;
  var tasksCompleted : Nat = 0;
  var focusMinutes : Nat = 0;

  // Task Functions
  public shared ({ caller }) func addTask(task : Task) : async () {
    if (tasks.containsKey(task.title)) {
      Runtime.trap("Task with this title already exists");
    };
    tasks.add(task.title, task);
  };

  public shared ({ caller }) func completeTask(taskId : Text) : async () {
    switch (tasks.get(taskId)) {
      case (null) { Runtime.trap("Task does not exist") };
      case (?task) {
        let updatedTask = {
          task with
          completed = true;
        };
        tasks.add(taskId, updatedTask);
        updateXP(10);
        tasksCompleted += 1;
      };
    };
  };

  public shared ({ caller }) func deleteTask(taskId : Text) : async () {
    if (not tasks.containsKey(taskId)) {
      Runtime.trap("Task does not exist");
    };
    tasks.remove(taskId);
  };

  // Habit Functions
  public shared ({ caller }) func checkInHabit(habitName : Text) : async () {
    switch (habits.get(habitName)) {
      case (null) { Runtime.trap("Habit does not exist") };
      case (?habit) {
        let updatedHabit = {
          habit with
          streak = habit.streak + 1;
          lastCheckIn = Time.now();
        };
        habits.add(habitName, updatedHabit);
      };
    };
  };

  // Pomodoro Functions
  public shared ({ caller }) func logPomodoro(duration : Nat) : async () {
    pomodoroId += 1;
    let newPomodoroId = pomodoroId;
    let newPomodoro : Pomodoro = {
      duration;
      timestamp = Time.now();
    };
    pomodoros.add(newPomodoroId, newPomodoro);
    focusMinutes += duration;
    updateXP(duration / 10);
  };

  // Analytics Functions
  public query ({ caller }) func getTasksByCategory(category : Category) : async [Task] {
    tasks.values().toArray().filter(
      func(t) { t.category == category }
    );
  };

  public query ({ caller }) func getHabitStreaks() : async [(Text, Nat)] {
    habits.entries().toArray().map(
      func((name, habit)) { (name, habit.streak) }
    );
  };

  public query ({ caller }) func getWeeklyFocusTime(startTime : Time.Time, endTime : Time.Time) : async Nat {
    pomodoros.entries().toArray().foldLeft(
      0,
      func(acc, (_id, pomodoro)) {
        if (pomodoro.timestamp >= startTime and pomodoro.timestamp <= endTime) {
          acc + pomodoro.duration
        } else { acc };
      },
    );
  };

  // Helper Functions
  func updateXP(amount : Nat) {
    xp += amount;
    if (xp >= level * 100) {
      xp -= level * 100;
      level += 1;
    };
  };

  public query ({ caller }) func getAllTasks() : async [TaskView] {
    tasks.values().toArray().sort().map(
      convertTaskToTaskView
    );
  };

  public query ({ caller }) func getAllHabits() : async [HabitView] {
    habits.values().toArray().sort().map(convertHabitToHabitView);
  };

  public query ({ caller }) func getAllPomodoros() : async [PomodoroView] {
    pomodoros.values().toArray().sort().map(convertPomodoroToPomodoroView);
  };

  public query ({ caller }) func getAllHealthLogs() : async [HealthLogView] {
    healthLogs.values().toArray().sort().map(convertHealthLogToHealthLogView);
  };

  public query ({ caller }) func getAllWaterIntakes() : async [WaterIntakeView] {
    waterIntakes.values().toArray().sort().map(convertWaterIntakeToWaterIntakeView);
  };

  public query ({ caller }) func getAllMealLogs() : async [MealLogView] {
    mealLogs.values().toArray().sort().map(convertMealLogToMealLogView);
  };

  public query ({ caller }) func getAllFlashcardDecks() : async [FlashcardDeck] {
    flashcardDecks.values().toArray().sort();
  };

  public query ({ caller }) func getAllMoodEntries() : async [MoodEntryView] {
    moodEntries.values().toArray().sort().map(convertMoodEntryToMoodEntryView);
  };

  public query ({ caller }) func getUserStats() : async UserStatsView {
    {
      xp;
      level;
      achievements = Set.empty<Text>().values().toArray();
      tasksCompleted;
      focusMinutes;
    };
  };

  func convertTaskToTaskView(task : Task) : TaskView {
    {
      task with
      deadline = task.deadline;
    };
  };

  func convertHabitToHabitView(habit : Habit) : HabitView {
    {
      habit with
      lastCheckIn = habit.lastCheckIn;
    };
  };

  func convertPomodoroToPomodoroView(pomodoro : Pomodoro) : PomodoroView {
    {
      pomodoro with
      timestamp = pomodoro.timestamp;
    };
  };

  func convertHealthLogToHealthLogView(healthLog : HealthLog) : HealthLogView {
    {
      healthLog with
      date = healthLog.date;
    };
  };

  func convertWaterIntakeToWaterIntakeView(waterIntake : WaterIntake) : WaterIntakeView {
    {
      waterIntake with
      date = waterIntake.date;
    };
  };

  func convertMealLogToMealLogView(mealLog : MealLog) : MealLogView {
    {
      mealLog with
      date = mealLog.date;
    };
  };

  func convertMoodEntryToMoodEntryView(moodEntry : MoodEntry) : MoodEntryView {
    {
      moodEntry with
      date = moodEntry.date;
    };
  };
};
