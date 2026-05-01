import type { WorkoutLog, WorkoutState } from '../types/training'
import {
  formatDelta,
  formatPercentDelta,
  getAverageRpe,
  getBestSet,
  getProgressionRecommendations,
  getTopExercise,
  getWorkoutVolume,
} from '../utils/workoutInsights'

type WorkoutCompletePageProps = {
  currentWorkout: WorkoutLog | null
  onReset: () => void
  onViewHistory: () => void
  previousWorkout: WorkoutLog | null
  state: WorkoutState
}

export function WorkoutCompletePage({
  currentWorkout,
  onReset,
  onViewHistory,
  previousWorkout,
  state,
}: WorkoutCompletePageProps) {
  if (!state.day) {
    return null
  }

  const completedSetCount = state.exerciseLogs.reduce(
    (sum, exerciseLog) => sum + exerciseLog.completedSets.length,
    0,
  )
  const workoutForInsight = currentWorkout ?? {
    completedAt: new Date().toISOString(),
    dayId: state.day.id,
    exerciseCount: state.exerciseLogs.length,
    exerciseLogs: state.exerciseLogs,
    id: 'preview',
    setCount: completedSetCount,
    title: state.day.title,
  }
  const totalVolume = getWorkoutVolume(workoutForInsight)
  const previousVolume = previousWorkout ? getWorkoutVolume(previousWorkout) : null
  const averageRpe = getAverageRpe(workoutForInsight)
  const bestSet = getBestSet(workoutForInsight)
  const topExercise = getTopExercise(workoutForInsight)
  const progressionRecommendations = getProgressionRecommendations(
    state.day.exercises,
    workoutForInsight.exerciseLogs,
  )
  const nextSuggestion =
    averageRpe === null
      ? '先把记录习惯稳定下来，下次继续完整录完每一组。'
      : averageRpe < 7.5
        ? '这次整体还偏轻松，下次可以在第一个主动作小幅加重。'
        : averageRpe > 9
          ? '这次强度已经很满，下次先优先复现动作质量，不急着继续加重。'
          : '这次强度比较合适，下次优先稳定复现，再看是否做满目标次数。'

  return (
    <section className="completion-layout">
      <div className="completion-hero">
        <p className="eyebrow">Workout Complete</p>
        <h2>{state.day.title} 已完成</h2>
        <p className="completion-copy">
          这次训练已经写入本地历史记录。现在不只是“练完了”，你还能立刻看到本次表现和下一次的节奏建议。
        </p>
      </div>

      <ul className="summary-list">
        <li className="summary-item">
          <span className="summary-title">完成动作数</span>
          <span className="summary-copy">
            {state.exerciseLogs.length} 个动作全部走完
          </span>
        </li>
        <li className="summary-item">
          <span className="summary-title">完成组数</span>
          <span className="summary-copy">{completedSetCount} 组已记录</span>
        </li>
        <li className="summary-item">
          <span className="summary-title">本次总训练量</span>
          <span className="summary-copy">{Math.round(totalVolume)} kg-reps</span>
        </li>
        <li className="summary-item">
          <span className="summary-title">对比上次同训练日</span>
          <span className="summary-copy">
            {previousWorkout && previousVolume !== null
              ? `${formatDelta(Math.round(totalVolume - previousVolume), ' kg-reps')} / ${formatPercentDelta(totalVolume, previousVolume) ?? '0%'}`
              : '这是这一天的第一条基线记录'}
          </span>
        </li>
      </ul>

      <section className="panel">
        <div className="card-head">
          <p className="section-kicker">Coach Notes</p>
          <h2>这次训练的亮点</h2>
        </div>

        <div className="status-grid">
          <div className="summary-item">
            <span className="summary-title">最佳单组</span>
            <span className="summary-copy">
              {bestSet
                ? `${bestSet.exerciseName} / ${bestSet.weight} kg x ${bestSet.reps} 次`
                : '还没有足够数据'}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-title">最吃量的动作</span>
            <span className="summary-copy">
              {topExercise
                ? `${topExercise.exerciseName} / ${Math.round(topExercise.volume)} kg-reps`
                : '还没有足够数据'}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-title">平均 RPE</span>
            <span className="summary-copy">
              {averageRpe === null ? '暂无' : averageRpe.toFixed(1)}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-title">下次建议</span>
            <span className="summary-copy">{nextSuggestion}</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="card-head">
          <p className="section-kicker">Next Session</p>
          <h2>每个动作下次怎么练</h2>
        </div>

        <div className="recommendation-list">
          {progressionRecommendations.map((recommendation) => (
            <article
              className={`progression-card is-${recommendation.tone}`}
              key={recommendation.exerciseId}
            >
              <div>
                <span className="summary-title">
                  {recommendation.exerciseName}
                </span>
                <span className="summary-copy">{recommendation.title}</span>
              </div>
              <p className="summary-copy">{recommendation.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="completion-actions">
        <button className="primary-button" onClick={onReset} type="button">
          返回首页
        </button>
        <button className="ghost-button" onClick={onViewHistory} type="button">
          查看历史记录
        </button>
      </div>
    </section>
  )
}
