import { beforeEach, describe, expect, it } from 'vitest'
import { trainingDays } from '../../data/program'
import type { UserSetup, WorkoutState } from '../../types/training'
import { makeWorkoutLog, makeWorkoutState, testDay } from '../../test/fixtures'
import { appStorage } from './appStorage'

const storageKeys = {
  currentWorkout: 'training-mvp:v1:current-workout',
  userSetup: 'training-mvp:v1:user-setup',
  workoutHistory: 'training-mvp:v1:workout-history',
} as const

describe('appStorage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('round-trips user setup and workout history', () => {
    const setup: UserSetup = {
      availableEquipment: [
        { id: 'barbell', label: 'Barbell' },
        { id: 'bench', label: 'Bench' },
      ],
    }
    const history = [
      makeWorkoutLog({ id: 'latest-workout' }),
      makeWorkoutLog({ id: 'previous-workout' }),
    ]

    appStorage.setUserSetup(setup)
    appStorage.setWorkoutHistory(history)

    expect(appStorage.getUserSetup()).toEqual(setup)
    expect(appStorage.getWorkoutHistory()).toEqual(history)
  })

  it('falls back safely for missing, malformed, or invalid stored values', () => {
    expect(appStorage.getUserSetup()).toBeNull()
    expect(appStorage.getWorkoutHistory()).toEqual([])

    window.localStorage.setItem(storageKeys.userSetup, '{bad json')
    window.localStorage.setItem(
      storageKeys.workoutHistory,
      JSON.stringify({ id: 'not-an-array' }),
    )

    expect(appStorage.getUserSetup()).toBeNull()
    expect(appStorage.getWorkoutHistory()).toEqual([])
  })

  it('only restores in-progress workouts with a known training day', () => {
    const workout = makeWorkoutState({
      day: testDay,
      status: 'in_progress',
    })

    appStorage.setCurrentWorkout(workout)
    expect(appStorage.getCurrentWorkout()).toMatchObject({
      day: expect.objectContaining({
        id: testDay.id,
        title: testDay.title,
      }),
      status: 'in_progress',
    })

    appStorage.setCurrentWorkout({
      ...workout,
      status: 'completed',
    })
    expect(appStorage.getCurrentWorkout()).toBeNull()

    appStorage.setCurrentWorkout({
      ...workout,
      day: null,
    })
    expect(appStorage.getCurrentWorkout()).toBeNull()

    appStorage.setCurrentWorkout({
      ...workout,
      day: {
        ...testDay,
        id: 'unknown-day' as typeof testDay.id,
      },
    })
    expect(appStorage.getCurrentWorkout()).toBeNull()
  })

  it('normalizes legacy persisted workouts against current program data', () => {
    const legacyWorkout = {
      currentSetIndex: 1,
      day: {
        exercises: [
          {
            alternativeOptions: [
              {
                id: 'legacy-alt',
                name: 'Legacy Alt',
                reason: 'Fallback movement',
                reps: '10',
                restSeconds: 60,
                sets: 2,
              },
            ],
            id: 'legacy-press',
            name: 'Legacy Press',
            reps: '8-10',
            requiredEquipment: ['bench'],
            restSeconds: 90,
            sets: 3,
          },
        ],
        id: 'day1',
      },
      draftSet: {
        reps: 8,
        rpe: 7,
        weight: 20,
      },
      exerciseIndex: 0,
      exerciseLogs: [],
      status: 'in_progress',
    }

    window.localStorage.setItem(
      storageKeys.currentWorkout,
      JSON.stringify(legacyWorkout),
    )

    const restored = appStorage.getCurrentWorkout()

    expect(restored).toMatchObject({
      phase: 'training',
      warmupStepIndex: 0,
    })
    expect(restored?.day?.title).toBe(trainingDays.day1.title)
    expect(restored?.day?.warmupRoutine).toEqual(trainingDays.day1.warmupRoutine)
    expect(restored?.day?.exercises[0]).toMatchObject({
      commonMistakes: [],
      cues: [],
      id: 'legacy-press',
      inlineHints: [],
      mediaItems: [],
      requiredEquipment: ['bench'],
    })
    expect(restored?.day?.exercises[0].alternativeOptions[0]).toMatchObject({
      commonMistakes: [],
      cues: [],
      inlineHints: [],
      mediaItems: [],
      recommendationLevel: 'strong',
      recommendedWhenMissing: [],
      requiredEquipment: [],
      useCases: ['missing-equipment'],
    })
  })

  it('clears the current workout entry', () => {
    appStorage.setCurrentWorkout(makeWorkoutState() as WorkoutState)
    expect(window.localStorage.getItem(storageKeys.currentWorkout)).not.toBeNull()

    appStorage.clearCurrentWorkout()

    expect(window.localStorage.getItem(storageKeys.currentWorkout)).toBeNull()
    expect(appStorage.getCurrentWorkout()).toBeNull()
  })
})
