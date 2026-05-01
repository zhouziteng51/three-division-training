import type { WorkoutLog } from '../types/training'
import {
  formatDelta,
  formatPercentDelta,
  getAverageRpe,
  getPreviousWorkoutForEntry,
  getWorkoutVolume,
} from '../utils/workoutInsights'

type HistoryPageProps = {
  history: WorkoutLog[]
  onBack: () => void
  onOpenWorkout: (workoutId: string) => void
}

const formatCompletedAt = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export function HistoryPage({
  history,
  onBack,
  onOpenWorkout,
}: HistoryPageProps) {
  return (
    <section className="history-layout">
      <div className="hero-panel">
        <p className="eyebrow">Workout History</p>
        <h1>训练都留在这里了</h1>
        <p className="hero-copy">
          每次完成训练后，系统都会把动作和每组记录写到本地。这里先用最直接的
          列表方式展示。
        </p>
      </div>

      <div className="inline-actions">
        <button className="ghost-button" onClick={onBack} type="button">
          返回首页
        </button>
      </div>

      {history.length === 0 ? (
        <section className="panel">
          <div className="card-head">
            <p className="section-kicker">No History Yet</p>
            <h2>还没有训练记录</h2>
          </div>
          <p className="empty-state">完成第一次训练后，这里就会出现你的训练列表。</p>
        </section>
      ) : (
        <div className="history-list">
          {history.map((workout) => {
            const previousWorkout = getPreviousWorkoutForEntry(history, workout.id)
            const currentVolume = getWorkoutVolume(workout)
            const previousVolume = previousWorkout ? getWorkoutVolume(previousWorkout) : null
            const averageRpe = getAverageRpe(workout)

            return (
              <article className="history-card" key={workout.id}>
                <div className="card-head">
                  <p className="day-id">{workout.dayId.toUpperCase()}</p>
                  <h2>{workout.title}</h2>
                </div>
                <p className="summary-copy">{formatCompletedAt(workout.completedAt)}</p>
                <div className="status-grid">
                  <div className="summary-item">
                    <span className="summary-title">基础完成度</span>
                    <span className="summary-copy">
                      {workout.exerciseCount} 个动作 / {workout.setCount} 组
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-title">总训练量</span>
                    <span className="summary-copy">
                      {Math.round(currentVolume)} kg-reps
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-title">对比上次同训练日</span>
                    <span className="summary-copy">
                      {previousWorkout && previousVolume !== null
                        ? `${formatDelta(Math.round(currentVolume - previousVolume), ' kg-reps')} / ${formatPercentDelta(currentVolume, previousVolume) ?? '0%'}`
                        : '这是这一天的第一条记录'}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-title">平均 RPE</span>
                    <span className="summary-copy">
                      {averageRpe === null ? '暂无' : averageRpe.toFixed(1)}
                    </span>
                  </div>
                </div>
                <button
                  className="primary-button"
                  onClick={() => onOpenWorkout(workout.id)}
                  type="button"
                >
                  查看详情
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
