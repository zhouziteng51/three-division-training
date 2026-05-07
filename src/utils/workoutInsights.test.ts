import { describe, expect, it } from 'vitest'
import {
  formatDelta,
  formatPercentDelta,
  getAverageRpe,
  getBestSet,
  getExerciseVolume,
  getPreviousWorkoutForDay,
  getPreviousWorkoutForEntry,
  getProgressionRecommendations,
  getTopExercise,
  getWorkoutVolume,
} from './workoutInsights'
import {
  makeExerciseBlock,
  makeExerciseLog,
  makeSetLog,
  makeWorkoutLog,
} from '../test/fixtures'
import type { ExerciseLog, SetLog } from '../types/training'

const makeSets = (entries: Array<[number, number, number]>): SetLog[] =>
  entries.map(([weight, reps, rpe], index) =>
    makeSetLog({
      reps,
      rpe,
      setIndex: index + 1,
      weight,
    }),
  )

describe('workout insight calculations', () => {
  it('calculates volume, average RPE, best set, and top exercise', () => {
    const workout = {
      exerciseLogs: [
        makeExerciseLog({
          completedSets: [
            makeSetLog({ reps: 8, rpe: 8, setIndex: 1, weight: 50 }),
            makeSetLog({ reps: 6, rpe: 9, setIndex: 2, weight: 52.5 }),
            makeSetLog({ reps: 8, rpe: '', setIndex: 3, weight: '' }),
          ],
          exerciseName: 'Bench Press',
        }),
        makeExerciseLog({
          completedSets: [
            makeSetLog({ reps: 10, rpe: 7, setIndex: 1, weight: 45 }),
          ],
          exerciseName: 'Machine Row',
        }),
      ],
    }

    expect(getExerciseVolume(workout.exerciseLogs[0])).toBe(715)
    expect(getWorkoutVolume(workout)).toBe(1165)
    expect(getAverageRpe(workout)).toBe(8)
    expect(getBestSet(workout)).toEqual({
      exerciseName: 'Machine Row',
      reps: 10,
      volume: 450,
      weight: 45,
    })
    expect(getTopExercise(workout)).toEqual({
      exerciseName: 'Bench Press',
      volume: 715,
    })
  })

  it('returns empty insight values when logs do not contain usable sets', () => {
    const workout = {
      exerciseLogs: [
        makeExerciseLog({
          completedSets: [
            makeSetLog({ reps: '', rpe: '', setIndex: 1, weight: '' }),
          ],
        }),
      ],
    }

    expect(getAverageRpe(workout)).toBeNull()
    expect(getBestSet(workout)).toBeNull()
    expect(getTopExercise({ exerciseLogs: [] })).toBeNull()
  })

  it('finds prior workouts by day and relative history entry', () => {
    const history = [
      makeWorkoutLog({ dayId: 'day2', id: 'latest-day2' }),
      makeWorkoutLog({ dayId: 'day1', id: 'latest-day1' }),
      makeWorkoutLog({ dayId: 'day1', id: 'previous-day1' }),
      makeWorkoutLog({ dayId: 'day2', id: 'older-day2' }),
    ]

    expect(getPreviousWorkoutForDay(history, 'day1')?.id).toBe('latest-day1')
    expect(getPreviousWorkoutForDay(history, 'day1', 'latest-day1')?.id).toBe(
      'previous-day1',
    )
    expect(getPreviousWorkoutForEntry(history, 'latest-day1')?.id).toBe(
      'previous-day1',
    )
    expect(getPreviousWorkoutForEntry(history, 'missing')).toBeNull()
  })

  it('formats absolute and percentage deltas for summary cards', () => {
    expect(formatDelta(12, ' kg')).toBe('+12 kg')
    expect(formatDelta(-5, ' kg')).toBe('-5 kg')
    expect(formatDelta(0, ' kg')).toBe('0 kg')
    expect(formatPercentDelta(110, 100)).toBe('+10%')
    expect(formatPercentDelta(95, 100)).toBe('-5%')
    expect(formatPercentDelta(100, 0)).toBeNull()
  })
})

describe('getProgressionRecommendations', () => {
  const exercise = makeExerciseBlock({
    id: 'press',
    name: 'Press',
    reps: '8-10',
    sets: 3,
  })

  const makeLog = (completedSets: SetLog[]): ExerciseLog =>
    makeExerciseLog({
      completedSets,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
    })

  it.each([
    {
      completedSets: [],
      expectedTitle: '先建立基线',
      expectedTone: 'baseline',
      name: 'returns a baseline recommendation without complete logs',
    },
    {
      completedSets: makeSets([
        [30, 10, 9.5],
        [30, 10, 10],
        [30, 10, 9.5],
      ]),
      expectedTitle: '下次先降一点或稳住',
      expectedTone: 'reduce',
      name: 'reduces or holds when average RPE is too high',
    },
    {
      completedSets: makeSets([
        [30, 7, 8],
        [30, 8, 8],
        [30, 8, 8],
      ]),
      expectedTitle: '下次保持重量',
      expectedTone: 'hold',
      name: 'holds when a set misses the lower end of the target range',
    },
    {
      completedSets: makeSets([
        [18, 10, 8],
        [18, 10, 8],
        [18, 10, 8],
      ]),
      expectedTitle: '下次小幅加重',
      expectedTone: 'increase',
      name: 'increases after all sets hit the top of the range with manageable RPE',
    },
    {
      completedSets: makeSets([
        [30, 10, 8.5],
        [30, 10, 8.5],
        [30, 10, 8.5],
      ]),
      expectedTitle: '打满了，先别急着加',
      expectedTone: 'hold',
      name: 'holds after top-end reps with elevated RPE',
    },
    {
      completedSets: makeSets([
        [30, 9, 8],
        [30, 8, 8],
        [30, 10, 8],
      ]),
      expectedTitle: '下次稳定复现',
      expectedTone: 'hold',
      name: 'holds near the target range until every set reaches the top',
    },
  ])('$name', ({ completedSets, expectedTitle, expectedTone }) => {
    const [recommendation] = getProgressionRecommendations(
      [exercise],
      [makeLog(completedSets)],
    )

    expect(recommendation).toMatchObject({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      title: expectedTitle,
      tone: expectedTone,
    })
  })

  it('uses a smaller next jump for lighter working weights', () => {
    const [recommendation] = getProgressionRecommendations(
      [exercise],
      [
        makeLog(
          makeSets([
            [18, 10, 8],
            [18, 10, 8],
            [18, 10, 8],
          ]),
        ),
      ],
    )

    expect(recommendation.detail).toContain('1 kg')
  })
})
