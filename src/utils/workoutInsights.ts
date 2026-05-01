import type { ExerciseBlock, ExerciseLog, SetLog, WorkoutLog } from '../types/training'

type WorkoutLike = {
  exerciseLogs: ExerciseLog[]
}

type BestSetSummary = {
  exerciseName: string
  reps: number
  volume: number
  weight: number
}

type TopExerciseSummary = {
  exerciseName: string
  volume: number
}

export type ProgressionRecommendation = {
  detail: string
  exerciseId: string
  exerciseName: string
  tone: 'baseline' | 'hold' | 'increase' | 'reduce'
  title: string
}

const parseTargetRepRange = (reps: string) => {
  const values = reps.match(/\d+/g)?.map(Number) ?? []

  if (values.length === 0) {
    return null
  }

  if (values.length === 1) {
    return {
      max: values[0],
      min: values[0],
    }
  }

  return {
    max: Math.max(values[0], values[1]),
    min: Math.min(values[0], values[1]),
  }
}

const getExerciseAverageRpe = (exerciseLog: ExerciseLog) => {
  const rpes = exerciseLog.completedSets
    .map((set) => Number(set.rpe))
    .filter((value) => Number.isFinite(value) && value > 0)

  if (rpes.length === 0) {
    return null
  }

  return rpes.reduce((sum, value) => sum + value, 0) / rpes.length
}

export const getSetVolume = (set: SetLog) => Number(set.weight) * Number(set.reps)

export const getExerciseVolume = (exerciseLog: ExerciseLog) =>
  exerciseLog.completedSets.reduce((sum, set) => {
    if (set.weight === '' || set.reps === '') {
      return sum
    }

    return sum + getSetVolume(set)
  }, 0)

export const getWorkoutVolume = (workout: WorkoutLike) =>
  workout.exerciseLogs.reduce((sum, exerciseLog) => sum + getExerciseVolume(exerciseLog), 0)

export const getAverageRpe = (workout: WorkoutLike) => {
  const rpes = workout.exerciseLogs.flatMap((exerciseLog) =>
    exerciseLog.completedSets
      .map((set) => Number(set.rpe))
      .filter((value) => Number.isFinite(value) && value > 0),
  )

  if (rpes.length === 0) {
    return null
  }

  return rpes.reduce((sum, value) => sum + value, 0) / rpes.length
}

export const getBestSet = (workout: WorkoutLike): BestSetSummary | null => {
  let best: BestSetSummary | null = null

  workout.exerciseLogs.forEach((exerciseLog) => {
    exerciseLog.completedSets.forEach((set) => {
      if (set.weight === '' || set.reps === '') {
        return
      }

      const volume = getSetVolume(set)

      if (!best || volume > best.volume) {
        best = {
          exerciseName: exerciseLog.exerciseName,
          reps: Number(set.reps),
          volume,
          weight: Number(set.weight),
        }
      }
    })
  })

  return best
}

export const getTopExercise = (workout: WorkoutLike): TopExerciseSummary | null => {
  const entries = workout.exerciseLogs
    .map((exerciseLog) => ({
      exerciseName: exerciseLog.exerciseName,
      volume: getExerciseVolume(exerciseLog),
    }))
    .sort((left, right) => right.volume - left.volume)

  return entries[0] ?? null
}

export const getPreviousWorkoutForDay = (
  history: WorkoutLog[],
  dayId: WorkoutLog['dayId'],
  excludeId?: string,
) =>
  history.find(
    (workout) => workout.dayId === dayId && (excludeId ? workout.id !== excludeId : true),
  ) ?? null

export const getPreviousWorkoutForEntry = (
  history: WorkoutLog[],
  workoutId: string,
) => {
  const currentIndex = history.findIndex((entry) => entry.id === workoutId)

  if (currentIndex === -1) {
    return null
  }

  const currentWorkout = history[currentIndex]

  return (
    history
      .slice(currentIndex + 1)
      .find((entry) => entry.dayId === currentWorkout.dayId) ?? null
  )
}

export const formatDelta = (value: number, suffix = '') => {
  if (value === 0) {
    return `0${suffix}`
  }

  const sign = value > 0 ? '+' : ''
  return `${sign}${value}${suffix}`
}

export const formatPercentDelta = (current: number, previous: number) => {
  if (previous === 0) {
    return null
  }

  const delta = ((current - previous) / previous) * 100
  const rounded = Math.round(delta * 10) / 10
  const sign = rounded > 0 ? '+' : ''

  return `${sign}${rounded}%`
}

export const getExerciseBestWeight = (exerciseLog: ExerciseLog) =>
  exerciseLog.completedSets.reduce((best, set) => {
    const weight = Number(set.weight)
    return Number.isFinite(weight) && weight > best ? weight : best
  }, 0)

export const getProgressionRecommendations = (
  exercises: ExerciseBlock[],
  exerciseLogs: ExerciseLog[],
): ProgressionRecommendation[] =>
  exerciseLogs.map((exerciseLog) => {
    const exercise =
      exercises.find((entry) => entry.id === exerciseLog.exerciseId) ?? null
    const targetRange = exercise ? parseTargetRepRange(exercise.reps) : null
    const completedSets = exerciseLog.completedSets
    const completedSetCount = completedSets.length
    const targetSetCount = exercise?.sets ?? completedSetCount
    const averageRpe = getExerciseAverageRpe(exerciseLog)
    const reps = completedSets
      .map((set) => Number(set.reps))
      .filter((value) => Number.isFinite(value) && value > 0)

    if (!exercise || !targetRange || completedSetCount === 0 || reps.length === 0) {
      return {
        detail: '这次记录还不够完整，下次先把每一组重量、次数和 RPE 录齐。',
        exerciseId: exerciseLog.exerciseId,
        exerciseName: exerciseLog.exerciseName,
        title: '先建立基线',
        tone: 'baseline',
      }
    }

    const didCompletePlannedSets = completedSetCount >= targetSetCount
    const allSetsAtTop = reps.every((rep) => rep >= targetRange.max)
    const anySetBelowMin = reps.some((rep) => rep < targetRange.min)
    const heaviestWeight = getExerciseBestWeight(exerciseLog)
    const nextSmallJump = heaviestWeight > 0 && heaviestWeight < 20 ? 1 : 2.5

    if (averageRpe !== null && averageRpe >= 9.5) {
      return {
        detail: `平均 RPE ${averageRpe.toFixed(1)} 已经很满，下次先减轻一点或保持重量，把动作质量稳住。`,
        exerciseId: exerciseLog.exerciseId,
        exerciseName: exerciseLog.exerciseName,
        title: '下次先降一点或稳住',
        tone: 'reduce',
      }
    }

    if (!didCompletePlannedSets || anySetBelowMin) {
      return {
        detail: `目标是 ${exercise.sets} 组 x ${exercise.reps}。这次还没稳定打满，下次先保持重量，把目标次数做齐。`,
        exerciseId: exerciseLog.exerciseId,
        exerciseName: exerciseLog.exerciseName,
        title: '下次保持重量',
        tone: 'hold',
      }
    }

    if (allSetsAtTop && averageRpe !== null && averageRpe <= 8) {
      return {
        detail: `所有记录组都达到目标上限，平均 RPE ${averageRpe.toFixed(1)}。下次可以小幅加重约 ${nextSmallJump} kg。`,
        exerciseId: exerciseLog.exerciseId,
        exerciseName: exerciseLog.exerciseName,
        title: '下次小幅加重',
        tone: 'increase',
      }
    }

    if (allSetsAtTop && averageRpe !== null && averageRpe > 8) {
      return {
        detail: `次数已经打满，但平均 RPE ${averageRpe.toFixed(1)} 偏高。下次先保持重量，确认动作不变形。`,
        exerciseId: exerciseLog.exerciseId,
        exerciseName: exerciseLog.exerciseName,
        title: '打满了，先别急着加',
        tone: 'hold',
      }
    }

    return {
      detail: `这次接近目标区间。下次先复现同样重量，争取把每组推到 ${targetRange.max} 次。`,
      exerciseId: exerciseLog.exerciseId,
      exerciseName: exerciseLog.exerciseName,
      title: '下次稳定复现',
      tone: 'hold',
    }
  })
