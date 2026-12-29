# Plan file format

A plan is a JSON file. Load it in the app from Profile → Load New Plan, by picking the file or pasting its text. Loading replaces every exercise in the app and keeps workout history.

```json
{
  "app": "fitness-app-v2",
  "type": "plan",
  "version": 1,
  "name": "Full body",
  "days": [
    {
      "day": "Monday",
      "exercises": [
        {
          "name": "Barbell Squat",
          "sets": 3,
          "reps": "5-8",
          "weight": 20,
          "nextReps": "8/7/6",
          "restSeconds": 180,
          "muscleGroup": "Legs",
          "notes": "Stop with 2 good reps left.",
          "swap": { "name": "Leg Press", "weight": null }
        },
        {
          "name": "Cable Crunch",
          "sets": 3,
          "reps": "10-15",
          "weight": null,
          "goal": "find a weight that leaves 2 good reps",
          "restSeconds": 90
        }
      ]
    }
  ]
}
```

`app`, `type` and `version` must be exactly as above. Each day appears once, with its full English name.

| Exercise field | Needed? | Value |
|---|---|---|
| `name` | Yes | Text |
| `sets` | Yes | Whole number, 1 to 20 |
| `reps` | Yes | Text, the rep range: `"8-12"` |
| `weight` | No | Number in kg, up to 2 decimals. `null` if not known yet |
| `nextReps` | No | Text, reps to aim for in each set: `"12/10/8"` |
| `goal` | No | Text, any other target, such as how to pick the weight |
| `restSeconds` | No | Whole number, 1 to 3600. The timer uses 60 if left out |
| `superset` | No | Letter `"A"` to `"F"`. Exercises on the same day with the same letter go together, so at least 2 need it. Give them the same `restSeconds` |
| `muscleGroup` | No | Text |
| `notes` | No | Text, shown under Remarks |
| `swap` | No | One stand-in exercise, for a day when the machine is taken or something hurts. Needs a `name`. Can also have its own `sets`, `reps`, `weight`, `nextReps` and `goal`; `sets` and `reps` are copied from the exercise if left out |
