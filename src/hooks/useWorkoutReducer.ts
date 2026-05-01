import { useReducer } from 'react'
import type {
  DraftSet,
  ExerciseLog,
  TrainingDay,
  WorkoutAction,
  WorkoutState,
} from '../types/training'

const emptyDraftSet = (): DraftSet => ({
  weight: '',
  reps: '',
  rpe: '',
})

const buildExerciseLogs = (day: TrainingDay): ExerciseLog[] =>
  day.exercises.map((exercise) => ({
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    completedSets: [],
  }))

export const initialWorkoutState: WorkoutState = {
  day: null,
  exerciseIndex: 0,
  currentSetIndex: 0,
  draftSet: emptyDraftSet(),
  exerciseLogs: [],
  phase: 'warmup',
  status: 'idle',
  warmupStepIndex: 0,
}

export function workoutReducer(
  state: WorkoutState,
  action: WorkoutAction,
): WorkoutState {
  switch (action.type) {
    case 'START_WORKOUT':
      return {
        day: action.payload.day,
        exerciseIndex: 0,
        currentSetIndex: 0,
        draftSet: emptyDraftSet(),
        exerciseLogs: buildExerciseLogs(action.payload.day),
        phase: 'warmup',
        status: 'in_progress',
        warmupStepIndex: 0,
      }

    case 'COMPLETE_WARMUP_STEP': {
      if (!state.day) {
        return state
      }

      const isLastWarmupStep =
        state.warmupStepIndex >= state.day.warmupRoutine.steps.length - 1

      if (isLastWarmupStep) {
        return {
          ...state,
          phase: 'training',
        }
      }

      return {
        ...state,
        warmupStepIndex: state.warmupStepIndex + 1,
      }
    }

    case 'UPDATE_CURRENT_SET':
      return {
        ...state,
        draftSet: {
          ...state.draftSet,
          [action.payload.field]: action.payload.value,
        },
      }

    case 'SAVE_SET': {
      if (!state.day) {
        return state
      }

      const { weight, reps, rpe } = state.draftSet

      if (weight === '' || reps === '' || rpe === '') {
        return state
      }

      const currentExercise = state.exerciseLogs[state.exerciseIndex]

      if (!currentExercise) {
        return state
      }

      const nextExerciseLogs = [...state.exerciseLogs]
      nextExerciseLogs[state.exerciseIndex] = {
        ...currentExercise,
        completedSets: [
          ...currentExercise.completedSets,
          {
            setIndex: state.currentSetIndex + 1,
            weight,
            reps,
            rpe,
          },
        ],
      }

      return {
        ...state,
        exerciseLogs: nextExerciseLogs,
      }
    }

    case 'NEXT_SET':
      return {
        ...state,
        currentSetIndex: state.currentSetIndex + 1,
      }

    case 'NEXT_EXERCISE':
      return {
        ...state,
        exerciseIndex: state.exerciseIndex + 1,
        currentSetIndex: 0,
        draftSet: emptyDraftSet(),
      }

    case 'REPLACE_CURRENT_EXERCISE': {
      if (!state.day) {
        return state
      }

      const nextExercises = [...state.day.exercises]
      nextExercises[state.exerciseIndex] = action.payload.exercise

      const nextExerciseLogs = [...state.exerciseLogs]
      const currentLog = nextExerciseLogs[state.exerciseIndex]

      if (currentLog) {
        nextExerciseLogs[state.exerciseIndex] = {
          ...currentLog,
          completedSets: [],
          exerciseId: action.payload.exercise.id,
          exerciseName: action.payload.exercise.name,
        }
      }

      return {
        ...state,
        currentSetIndex: 0,
        day: {
          ...state.day,
          exercises: nextExercises,
        },
        draftSet: emptyDraftSet(),
        exerciseLogs: nextExerciseLogs,
        phase: 'training',
      }
    }

    case 'FINISH_WORKOUT':
      return {
        ...state,
        status: 'completed',
      }

    case 'RESET_WORKOUT':
      return initialWorkoutState

    default:
      return state
  }
}

export function useWorkoutReducer(initialState: WorkoutState = initialWorkoutState) {
  return useReducer(workoutReducer, initialState)
}
