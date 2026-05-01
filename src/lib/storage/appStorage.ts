import { trainingDays } from '../../data/program'
import type { UserSetup, WorkoutLog, WorkoutState } from '../../types/training'

const STORAGE_VERSION = 'v1'
const STORAGE_PREFIX = `training-mvp:${STORAGE_VERSION}`

const STORAGE_KEYS = {
  currentWorkout: `${STORAGE_PREFIX}:current-workout`,
  userSetup: `${STORAGE_PREFIX}:user-setup`,
  workoutHistory: `${STORAGE_PREFIX}:workout-history`,
} as const

const isBrowser = () => typeof window !== 'undefined'

const readJSON = <T>(key: string, fallback: T): T => {
  if (!isBrowser()) {
    return fallback
  }

  try {
    const rawValue = window.localStorage.getItem(key)

    if (!rawValue) {
      return fallback
    }

    return JSON.parse(rawValue) as T
  } catch {
    return fallback
  }
}

const writeJSON = <T>(key: string, value: T) => {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

const removeItem = (key: string) => {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(key)
}

export const appStorage = {
  clearCurrentWorkout() {
    removeItem(STORAGE_KEYS.currentWorkout)
  },

  getCurrentWorkout(): WorkoutState | null {
    const workout = readJSON<WorkoutState | null>(
      STORAGE_KEYS.currentWorkout,
      null,
    )

    if (!workout || workout.status !== 'in_progress' || !workout.day) {
      return null
    }

    const baseDay = trainingDays[workout.day.id]

    if (!baseDay) {
      return null
    }

    const normalizedExercises = (workout.day.exercises ?? baseDay.exercises).map(
      (exercise) => ({
        alternativeOptions: (exercise.alternativeOptions ?? []).map(
          (alternative) => ({
            commonMistakes: alternative.commonMistakes ?? [],
            cues: alternative.cues ?? [],
            id: alternative.id,
            inlineHints: alternative.inlineHints ?? [],
            mediaItems: alternative.mediaItems ?? [],
            name: alternative.name,
            reason: alternative.reason,
            recommendationLevel: alternative.recommendationLevel ?? 'strong',
            recommendedForBeginners: alternative.recommendedForBeginners,
            recommendedWhenMissing: alternative.recommendedWhenMissing ?? [],
            reps: alternative.reps,
            requiredEquipment: alternative.requiredEquipment ?? [],
            restSeconds: alternative.restSeconds,
            sets: alternative.sets,
            useCases: alternative.useCases ?? ['missing-equipment'],
          }),
        ),
        commonMistakes: exercise.commonMistakes ?? [],
        cues: exercise.cues ?? [],
        id: exercise.id,
        inlineHints: exercise.inlineHints ?? [],
        mediaItems: exercise.mediaItems ?? [],
        name: exercise.name,
        reps: exercise.reps,
        requiredEquipment: exercise.requiredEquipment ?? [],
        restSeconds: exercise.restSeconds,
        sets: exercise.sets,
      }),
    )

    return {
      ...workout,
      day: {
        ...baseDay,
        exercises: normalizedExercises,
      },
      phase: workout.phase ?? 'training',
      warmupStepIndex: typeof workout.warmupStepIndex === 'number'
        ? workout.warmupStepIndex
        : 0,
    }
  },

  getUserSetup(): UserSetup | null {
    return readJSON<UserSetup | null>(STORAGE_KEYS.userSetup, null)
  },

  getWorkoutHistory(): WorkoutLog[] {
    const history = readJSON<WorkoutLog[]>(STORAGE_KEYS.workoutHistory, [])
    return Array.isArray(history) ? history : []
  },

  setCurrentWorkout(workout: WorkoutState) {
    writeJSON(STORAGE_KEYS.currentWorkout, workout)
  },

  setUserSetup(setup: UserSetup) {
    writeJSON(STORAGE_KEYS.userSetup, setup)
  },

  setWorkoutHistory(history: WorkoutLog[]) {
    writeJSON(STORAGE_KEYS.workoutHistory, history)
  },
}
