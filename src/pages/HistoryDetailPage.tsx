import type { WorkoutLog } from '../types/training'
import { trainingDays } from '../data/program'
import {
  formatDelta,
  formatPercentDelta,
  getAverageRpe,
  getExerciseBestWeight,
  getExerciseVolume,
  getProgressionRecommendations,
  getWorkoutVolume,
} from '../utils/workoutInsights'

type HistoryDetailPageProps = {
  onBack: () => void
  previousWorkout: WorkoutLog | null
  workout: WorkoutLog
}

const formatCompletedAt = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export function HistoryDetailPage({
  onBack,
  previousWorkout,
  workout,
}: HistoryDetailPageProps) {
  const currentVolume = getWorkoutVolume(workout)
  const previousVolume = previousWorkout ? getWorkoutVolume(previousWorkout) : null
  const averageRpe = getAverageRpe(workout)
  const day = trainingDays[workout.dayId]
  const progressionRecommendations = getProgressionRecommendations(
    day.exercises,
    workout.exerciseLogs,
  )

  return (
    <section className="history-detail-layout">
      <div className="hero-panel">
        <p className="eyebrow">Workout Detail</p>
        <h1>{workout.title}</h1>
        <p className="hero-copy">{formatCompletedAt(workout.completedAt)}</p>
      </div>

      <div className="inline-actions">
        <button className="ghost-button" onClick={onBack} type="button">
          返回历史列表
        </button>
      </div>

      <ul className="summary-list">
        <li className="summary-item">
          <span className="summary-title">完成动作数</span>
          <span className="summary-copy">{workout.exerciseCount} 个动作</span>
        </li>
        <li className="summary-item">
          <span className="summary-title">完成组数</span>
          <span className="summary-copy">{workout.setCount} 组</span>
        </li>
        <li className="summary-item">
          <span className="summary-title">总训练量</span>
          <span className="summary-copy">{Math.round(currentVolume)} kg-reps</span>
        </li>
        <li className="summary-item">
          <span className="summary-title">对比上次同训练日</span>
          <span className="summary-copy">
            {previousWorkout && previousVolume !== null
              ? `${formatDelta(Math.round(currentVolume - previousVolume), ' kg-reps')} / ${formatPercentDelta(currentVolume, previousVolume) ?? '0%'}`
              : '这是这一天的第一条记录'}
          </span>
        </li>
        <li className="summary-item">
          <span className="summary-title">平均 RPE</span>
          <span className="summary-copy">
            {averageRpe === null ? '暂无' : averageRpe.toFixed(1)}
          </span>
        </li>
      </ul>

      <div className="history-detail-stack">
        {workout.exerciseLogs.map((exerciseLog) => {
          const previousExerciseLog =
            previousWorkout?.exerciseLogs.find(
              (entry) =>
                entry.exerciseId === exerciseLog.exerciseId ||
                entry.exerciseName === exerciseLog.exerciseName,
            ) ?? null
          const currentExerciseVolume = getExerciseVolume(exerciseLog)
          const previousExerciseVolume = previousExerciseLog
            ? getExerciseVolume(previousExerciseLog)
            : null
          const currentBestWeight = getExerciseBestWeight(exerciseLog)
          const previousBestWeight = previousExerciseLog
            ? getExerciseBestWeight(previousExerciseLog)
            : null
          const recommendation =
            progressionRecommendations.find(
              (entry) => entry.exerciseId === exerciseLog.exerciseId,
            ) ?? null

          return (
            <section className="panel" key={exerciseLog.exerciseId}>
              <div className="card-head">
                <p className="section-kicker">Exercise</p>
                <h2>{exerciseLog.exerciseName}</h2>
              </div>

              <div className="status-grid">
                <div className="summary-item">
                  <span className="summary-title">动作训练量</span>
                  <span className="summary-copy">
                    {Math.round(currentExerciseVolume)} kg-reps
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-title">动作最佳重量</span>
                  <span className="summary-copy">{currentBestWeight} kg</span>
                </div>
                <div className="summary-item">
                  <span className="summary-title">对比上一次</span>
                  <span className="summary-copy">
                    {previousExerciseLog && previousExerciseVolume !== null
                      ? `${formatDelta(Math.round(currentExerciseVolume - previousExerciseVolume), ' kg-reps')}${previousBestWeight !== null ? ` / 最佳重量 ${formatDelta(currentBestWeight - previousBestWeight, ' kg')}` : ''}`
                      : '这是这个动作的第一条记录'}
                  </span>
                </div>
                {recommendation && (
                  <div className="summary-item">
                    <span className="summary-title">下次建议</span>
                    <span className="summary-copy">
                      {recommendation.title}：{recommendation.detail}
                    </span>
                  </div>
                )}
              </div>

              <div className="set-chip-grid">
                {exerciseLog.completedSets.map((set) => (
                  <div className="set-chip" key={`${exerciseLog.exerciseId}-${set.setIndex}`}>
                    <span className="summary-title">第 {set.setIndex} 组</span>
                    <span className="summary-copy">
                      {set.weight} kg x {set.reps} 次
                    </span>
                    <span className="summary-copy">RPE {set.rpe}</span>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}
