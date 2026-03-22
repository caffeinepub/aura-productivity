# Aura Productivity - Super Advanced Rebuild

## Current State
A basic productivity app exists in App.tsx with tabs for Dashboard, Tasks, Focus, Habits, Health, Memory, and Analytics. Several buttons are broken/non-functional and the UI is too simple compared to the reference design.

## Requested Changes (Diff)

### Add
- LifeForge-style dark sidebar with section groups (CORE, HABITS & HEALTH)
- XP level bar in sidebar with progress
- Streak card in sidebar (14-day streak visual)
- Sound On/Off toggle in sidebar
- User profile at bottom of sidebar
- Glassmorphism stat cards with animated SVG progress rings (Focus Score, Streak, Habits, Hydration, Tasks Done, Mood Index)
- "Your future self is built today" banner with XP progress to next level
- Animated floating particles background
- Study & Focus page with deep Pomodoro focus mode
- All navigation items fully wired and working
- Gamification: XP gain on task completion, level-up animation
- Mood check-in system
- Breathing exercise animation
- Anti-procrastination "Start Now" with 5-second countdown
- Celebration confetti burst on task/habit completion
- Sound effects (Web Audio API, no external files)
- All buttons functional

### Modify
- Complete visual overhaul to match reference image: dark navy/indigo palette, purple accents, glassmorphism cards
- Sidebar layout replacing top tab navigation
- Dashboard cards redesigned with rings and stat numbers
- Typography upgrade to Bricolage Grotesque + Satoshi

### Remove
- Simple tab navigation
- Plain card layout
- Non-working placeholders

## Implementation Plan
1. Rewrite index.css with dark navy OKLCH tokens, glassmorphism utilities
2. Rewrite App.tsx with sidebar layout, all pages, full state management
3. Animated SVG ring components
4. Particles background animation (canvas)
5. Pomodoro timer with full focus mode UI
6. Habit tracker with calendar grid and streaks
7. Health module (weight, workout, water, meals)
8. Memory flashcards with 3D flip
9. Analytics with recharts
10. Gamification engine (XP, levels, achievements)
11. Sound system via Web Audio API
12. All interactions validated and working
