import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  initialWorkoutState,
  useWorkoutReducer,
  workoutReducer,
} from './useWorkoutReducer'
import {
  emptyDraftSet,
  makeExerciseBlock,
  makeSetLog,
  makeWorkoutState,
  testDay,
} from '../test/fixtures'

describe('workoutReducer', () => {
  it('starts a workout from a clean warmup state', () => {
    const state = workoutReducer(initialWorkoutState, {
      payload: { day: testDay },
      type: 'START_WORKOUT',
    })

    expect(state).toMatchObject({
      currentSetIndex: 0,
      day: testDay,
      draftSet: emptyDraftSet(),
      exerciseIndex: 0,
      phase: 'warmup',
      status: 'in_progress',
      warmupStepIndex: 0,
    })
    expect(state.exerciseLogs).toEqual(
      testDay.exercises.map((exercise) => ({
        completedSets: [],
        exerciseId: exercise.id,
        exerciseName: exercise.name,
      })),
    )
  })

  it('advances warmup steps and enters training on the last step', () => {
    let state = workoutReducer(initialWorkoutState, {
      payload: { day: testDay },
      type: 'START_WORKOUT',
    })

    state = workoutReducer(state, { type: 'COMPLETE_WARMUP_STEP' })
    expect(state.phase).toBe('warmup')
    expect(state.warmupStepIndex).toBe(1)

    state = workoutReducer(state, { type: 'COMPLETE_WARMUP_STEP' })
    expect(state.phase).toBe('warmup')
    expect(state.warmupStepIndex).toBe(2)

    state = workoutReducer(state, { type: 'COMPLETE_WARMUP_STEP' })
    expect(state.phase).toBe('training')
    expect(state.warmupStepIndex).toBe(2)

    expect(
      workoutReducer(initialWorkoutState, { type: 'COMPLETE_WARMUP_STEP' }),
    ).toBe(initialWorkoutState)
  })

  it('updates the draft set, saves complete sets, and moves through sets', () => {
    let state = workoutReducer(initialWorkoutState, {
      payload: { day: testDay },
      type: 'START_WORKOUT',
    })
    state = { ...state, phase: 'training' }

    expect(workoutReducer(state, { type: 'SAVE_SET' })).toBe(state)

    state = workoutReducer(state, {
      payload: { field: 'weight', value: 42.5 },
      type: 'UPDATE_CURRENT_SET',
    })
    state = workoutReducer(state, {
      payload: { field: 'reps', value: 8 },
      type: 'UPDATE_CURRENT_SET',
    })
    state = workoutReducer(state, {
      payload: { field: 'rpe', value: 8 },
      type: 'UPDATE_CURRENT_SET',
    })

    const savedState = workoutReducer(state, { type: 'SAVE_SET' })

    expect(savedState.exerciseLogs[0].completedSets).toEqual([
      {
        reps: 8,
        rpe: 8,
        setIndex: 1,
        weight: 42.5,
      },
    ])
    expect(state.exerciseLogs[0].completedSets).toEqual([])

    const nextSetState = workoutReducer(savedState, { type: 'NEXT_SET' })
    expect(nextSetState.currentSetIndex).toBe(1)
  })

  it('moves to the next exercise and clears transient set input', () => {
    const state = makeWorkoutState({
      currentSetIndex: 2,
      draftSet: {
        reps: 10,
        rpe: 9,
        weight: 50,
      },
    })

    const nextState = workoutReducer(state, { type: 'NEXT_EXERCISE' })

    expect(nextState.exerciseIndex).toBe(1)
    expect(nextState.currentSetIndex).toBe(0)
    expect(nextState.draftSet).toEqual(emptyDraftSet())
  })

  it('replaces the current exercise and resets its logs', () => {
    const replacement = makeExerciseBlock({
      id: 'machine-chest-press',
      name: 'Machine Chest Press',
      reps: '8-10',
      sets: 4,
    })
    const state = makeWorkoutState({
      currentSetIndex: 1,
      draftSet: {
        reps: 10,
        rpe: 8,
        weight: 35,
      },
      exerciseIndex: 1,
      exerciseLogs: testDay.exercises.map((exercise, index) => ({
        completedSets: index === 1 ? [makeSetLog()] : [],
        exerciseId: exercise.id,
        exerciseName: exercise.name,
      })),
      phase: 'warmup',
    })

    const nextState = workoutReducer(state, {
      payload: { exercise: replacement },
      type: 'REPLACE_CURRENT_EXERCISE',
    })

    expect(nextState.day?.exercises[1]).toEqual(replacement)
    expect(nextState.exerciseLogs[1]).toEqual({
      completedSets: [],
      exerciseId: replacement.id,
      exerciseName: replacement.name,
    })
    expect(nextState.currentSetIndex).toBe(0)
    expect(nextState.draftSet).toEqual(emptyDraftSet())
    expect(nextState.phase).toBe('training')
    expect(state.day?.exercises[1].id).not.toBe(replacement.id)
  })

  it('marks completion and can reset to the initial workout state', () => {
    const completedState = workoutReducer(makeWorkoutState(), {
      type: 'FINISH_WORKOUT',
    })

    expect(completedState.status).toBe('completed')
    expect(workoutReducer(completedState, { type: 'RESET_WORKOUT' })).toBe(
      initialWorkoutState,
    )
  })
})

describe('useWorkoutReducer', () => {
  it('exposes reducer state and dispatch from the hook', () => {
    const { result } = renderHook(() => useWorkoutReducer())

    expect(result.current[0]).toEqual(initialWorkoutState)

    act(() => {
      result.current[1]({
        payload: { day: testDay },
        type: 'START_WORKOUT',
      })
    })

    expect(result.current[0].status).toBe('in_progress')
    expect(result.current[0].day?.id).toBe(testDay.id)
  })
})
