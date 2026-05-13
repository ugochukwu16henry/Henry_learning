# Phase 2 QA Checklist

## Core Flow
- Open app and confirm Home loads without errors.
- Toggle each active skill and confirm completion count updates.
- Refresh browser and confirm completion state persists.
- Save a reflection and confirm it remains after refresh.

## Monthly Review
- Confirm monthly review modal appears when month has no review and not dismissed.
- Snooze monthly review and confirm it does not reopen this month.
- Submit monthly review and confirm it is stored under monthlyReviews.
- Confirm submitted focus skills update activeSkillIds (max 3).

## Progress Metrics
- Confirm per-skill streak updates after daily completion.
- Confirm global streak reflects all active skills completed.
- Confirm 7-day chart renders and updates after toggles.

## Settings and Data Safety
- Export user data and verify JSON file downloads.
- Import exported file and verify state restores correctly.
- Reset data and verify default state returns.
- Apply suggested focus and confirm active skills update.

## Deployment
- Run pnpm build and verify dist output is generated.
- Deploy to Vercel and verify route navigation works.
