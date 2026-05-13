# App Architecture

## Stack
- React (Vite)
- React Router
- Recharts
- localStorage persistence

## Runtime Layers
1. Data layer
- Loads static JSON seed files.
- Merges with user local data.

2. Persistence layer
- Validates stored JSON shape.
- Uses backup key for recovery.
- Supports import/export.

3. UI layer
- Home: Daily checklist for active focus skills.
- Skills: Skill cards and detail editing.
- Progress: Streaks and monthly trends.
- Settings: Focus skills and data backup tools.

## Core Flow
- App opens to Home.
- User checks off daily micro-actions.
- Completion saved instantly.
- Progress updates from daily logs.
- Monthly review prompts on month rollover.

## Reliability Constraints
- No duplicate completion entries per skill/day.
- Date keys normalized to local YYYY-MM-DD.
- Missing data recovers from defaults.
