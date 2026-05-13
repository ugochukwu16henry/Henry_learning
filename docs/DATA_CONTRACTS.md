# Data Contracts

## skills.json
Each skill entry must include:
- id: string (stable, unique)
- name: string
- category: string[]
- description: string
- dailyAction: string
- durationMinutes: number
- weeklyPractice: string
- smallReward: string
- kaizenQuestion: string
- difficulty: number (1-3)
- videos: string[] (video IDs)

## videos.json
Each video entry must include:
- id: string (matches skill videos references)
- skillId: string
- title: string
- url: string
- source: string
- durationMinutes: number

## defaultUserData.json
Top-level fields:
- schemaVersion: string
- user: object
- focus: object
- dailyLogs: array
- monthlyReviews: array
- settings: object

Daily log shape:
- date: YYYY-MM-DD
- completions: string[]
- reflection: string
- mood: number (1-10)
- notes: string

Monthly review shape:
- month: YYYY-MM
- whatWorked: string
- tooBig: string
- nextStep: string
- updatedFocusSkills: string[]
