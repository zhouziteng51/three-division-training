import { trainingDays } from '../data/program'
import type {
  DraftSet,
  ExerciseBlock,
  ExerciseLog,
  SetLog,
  WorkoutLog,
  WorkoutState,
} from '../types/training'

export const testDay = trainingDays.day1

export const emptyDraftSet = (): DraftSet => ({
  reps: '',
  rpe: '',
  weight: '',
})

export const makeExerciseBlock = (
  overrides: Partial<ExerciseBlock> = {},
): ExerciseBlock => ({
  alternativeOptions: [],
  commonMistakes: [],
  cues: [],
  id: 'bench-press',
  inlineHints: [],
  mediaItems: [],
  name: 'Bench Press',
  reps: '8-10',
  requiredEquipment: [],
  restSeconds: 90,
  sets: 3,
  ...overrides,
})

export const makeSetLog = (overrides: Partial<SetLog> = {}): SetLog => ({
  reps: 8,
  rpe: 8,
  setIndex: 1,
  weight: 40,
  ...overrides,
})

export const makeExerciseLog = (
  overrides: Partial<ExerciseLog> = {},
): ExerciseLog => ({
  completedSets: [makeSetLog()],
  exerciseId: 'bench-press',
  exerciseName: 'Bench Press',
  ...overrides,
})

export const makeWorkoutState = (
  overrides: Partial<WorkoutState> = {},
): WorkoutState => {
  const day = overrides.day === undefined ? testDay : overrides.day

  return {
    currentSetIndex: 0,
    day,
    draftSet: emptyDraftSet(),
    exerciseIndex: 0,
    exerciseLogs:
      day?.exercises.map((exercise) => ({
        completedSets: [],
        exerciseId: exercise.id,
        exerciseName: exercise.name,
      })) ?? [],
    phase: 'training',
    status: 'in_progress',
    warmupStepIndex: 0,
    ...overrides,
  }
}

export const makeWorkoutLog = (
  overrides: Partial<WorkoutLog> = {},
): WorkoutLog => ({
  completedAt: '2026-05-01T10:00:00.000Z',
  dayId: 'day1',
  exerciseCount: 1,
  exerciseLogs: [makeExerciseLog()],
  id: 'workout-1',
  setCount: 1,
  title: testDay.title,
  ...overrides,
})
