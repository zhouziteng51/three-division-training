import type {
  TrainingDay,
  TrainingDayId,
  UserSetup,
  WorkoutLog,
  WorkoutState,
} from '../types/training'

type HomePageProps = {
  currentWorkout: WorkoutState | null
  onContinueWorkout: () => void
  onDiscardWorkout: () => void
  onResetSetup: () => void
  onSelectDay: (dayId: TrainingDayId) => void
  onViewHistory: () => void
  recentWorkout: WorkoutLog | null
  trainingDays: Record<TrainingDayId, TrainingDay>
  userSetup: UserSetup | null
}

const formatCompletedAt = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export function HomePage({
  currentWorkout,
  onContinueWorkout,
  onDiscardWorkout,
  onResetSetup,
  onSelectDay,
  onViewHistory,
  recentWorkout,
  trainingDays,
  userSetup,
}: HomePageProps) {
  const availableEquipment = new Set(
    userSetup?.availableEquipment.map((equipment) => equipment.id) ?? [],
  )

  const getReplacementCount = (day: TrainingDay) => {
    if (!userSetup || day.availability !== 'active') {
      return 0
    }

    return day.exercises.filter((exercise) => {
      const missingEquipment = exercise.requiredEquipment.filter(
        (equipmentId) => !availableEquipment.has(equipmentId),
      )

      if (missingEquipment.length === 0) {
        return false
      }

      return exercise.alternativeOptions.some(
        (alternative) =>
          alternative.requiredEquipment.every((equipmentId) =>
            availableEquipment.has(equipmentId),
          ) &&
          alternative.recommendedWhenMissing.some((equipmentId) =>
            missingEquipment.includes(equipmentId),
          ),
      )
    }).length
  }

  const currentWorkoutCompletedSets = currentWorkout
    ? currentWorkout.exerciseLogs.reduce(
        (sum, exerciseLog) => sum + exerciseLog.completedSets.length,
        0,
      )
    : 0
  const currentWorkoutTotalSets = currentWorkout?.day
    ? currentWorkout.day.exercises.reduce((sum, exercise) => sum + exercise.sets, 0)
    : 0
  const currentReplacementCount = currentWorkout?.day
    ? getReplacementCount(currentWorkout.day)
    : 0

  return (
    <section className="home-layout">
      <div className="hero-panel home-hero">
        <p className="eyebrow">Training MVP / Phase 6</p>
        <h1>训练完之后，也开始真正有反馈了</h1>
        <p className="hero-copy">
          这一版不只是把“练完以后发生什么”做得更完整了，也把三分化的第三天正式接了进来。
          现在可以按完整三天轮转训练，并继续在完成页和历史页里看反馈。
        </p>

        {userSetup ? (
          <div className="setup-summary">
            <div>
              <p className="section-kicker">已记录器械条件</p>
              <p className="setup-copy">
                {userSetup.availableEquipment.length > 0
                  ? userSetup.availableEquipment
                      .map((equipment) => equipment.label)
                      .join(' / ')
                  : '还没有勾选器械'}
              </p>
            </div>
            <button className="ghost-button" onClick={onResetSetup} type="button">
              重新设置
            </button>
          </div>
        ) : (
          <div className="setup-summary">
            <div>
              <p className="section-kicker">首次快速设置</p>
              <p className="setup-copy">第一次开始前会先问你器械条件和今天练哪天。</p>
            </div>
          </div>
        )}
      </div>

      {currentWorkout && currentWorkout.day && (
        <section className="panel continue-card">
          <div className="card-head">
            <p className="section-kicker">Continue Workout</p>
            <h2>继续上次训练</h2>
          </div>
          <div className="status-grid">
            <div className="summary-item">
              <span className="summary-title">当前阶段</span>
              <span className="summary-copy">
                {currentWorkout.phase === 'warmup'
                  ? `热身 ${currentWorkout.warmupStepIndex + 1} / ${currentWorkout.day.warmupRoutine.steps.length}`
                  : `正式训练 ${currentWorkout.exerciseIndex + 1} / ${currentWorkout.day.exercises.length}`}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-title">完成组数</span>
              <span className="summary-copy">
                {currentWorkoutCompletedSets} / {currentWorkoutTotalSets}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-title">当前定位</span>
              <span className="summary-copy">
                {currentWorkout.phase === 'warmup'
                  ? currentWorkout.day.warmupRoutine.steps[currentWorkout.warmupStepIndex]
                      ?.title ?? '热身中'
                  : `${currentWorkout.day.exercises[currentWorkout.exerciseIndex]?.name ?? currentWorkout.day.title} · 第 ${currentWorkout.currentSetIndex + 1} 组`}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-title">替代建议</span>
              <span className="summary-copy">
                {currentReplacementCount > 0
                  ? `${currentReplacementCount} 个动作可能会自动推荐替代`
                  : '当前器械条件基本够用'}
              </span>
            </div>
          </div>
          <div className="inline-actions">
            <button className="primary-button" onClick={onContinueWorkout} type="button">
              继续训练
            </button>
            <button className="secondary-button" onClick={onDiscardWorkout} type="button">
              放弃本次训练
            </button>
          </div>
        </section>
      )}

      {currentWorkout && (
        <p className="inline-note">
          你当前有一节未完成训练。先继续或放弃，再开始新的训练日。
        </p>
      )}

      <section className="day-grid">
        {(Object.keys(trainingDays) as TrainingDayId[]).map((dayId) => {
          const day = trainingDays[dayId]

          return (
            <article className="day-card" key={day.id}>
              <div className="card-head">
                <p className="day-id">{day.id.toUpperCase()}</p>
                <h2>{day.title}</h2>
              </div>
              <p className="day-groups">{day.muscleGroups.join(' / ')}</p>
              <p className="day-description">
                {day.availability === 'active'
                  ? day.description
                  : day.comingSoonNote ?? day.description}
              </p>
              {day.availability === 'active' ? (
                <p className="summary-copy">
                  热身 {day.warmupRoutine.steps.length} 步 / 正式训练 {day.exercises.length} 个动作
                </p>
              ) : (
                <span className="term-badge">资料待入库</span>
              )}
              {userSetup && day.availability === 'active' && getReplacementCount(day) > 0 && (
                <p className="inline-note">
                  根据当前器械，预计有 {getReplacementCount(day)} 个动作会自动推荐替代。
                </p>
              )}
              <button
                className="primary-button"
                disabled={Boolean(currentWorkout) || day.availability !== 'active'}
                onClick={() => onSelectDay(dayId)}
                type="button"
              >
                {day.availability !== 'active'
                  ? '等待资料加入'
                  : currentWorkout
                    ? '已有进行中的训练'
                    : `开始 ${day.id.toUpperCase()}`}
              </button>
            </article>
          )
        })}
      </section>

      <section className="panel recent-panel">
        <div className="card-head">
          <p className="section-kicker">Recent Workout</p>
          <h2>最近一次训练</h2>
        </div>

        {recentWorkout ? (
          <div className="recent-summary">
            <div className="summary-item">
              <span className="summary-title">{recentWorkout.title}</span>
              <span className="summary-copy">
                {formatCompletedAt(recentWorkout.completedAt)}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-title">
                {recentWorkout.exerciseCount} 个动作 / {recentWorkout.setCount} 组
              </span>
              <span className="summary-copy">已保存在当前浏览器，可随时进入历史页回看。</span>
            </div>
          </div>
        ) : (
          <p className="empty-state">
            还没有训练记录。从 Day 1、Day 2 或 Day 3 开始你的第一次训练。
          </p>
        )}

        <div className="inline-actions">
          <button className="ghost-button" onClick={onViewHistory} type="button">
            查看全部历史
          </button>
        </div>
      </section>
    </section>
  )
}
