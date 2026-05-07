import { useMemo, useState } from 'react'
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

type TabId = 'training' | 'recovery' | 'analytics' | 'profile'

type IconName =
  | 'activity'
  | 'alarm'
  | 'barChart'
  | 'bell'
  | 'check'
  | 'dumbbell'
  | 'gauge'
  | 'person'
  | 'play'
  | 'plus'
  | 'settings'
  | 'smile'
  | 'target'
  | 'water'

type MetricTone = 'blue' | 'coral' | 'green' | 'muted'

const formatCompletedAt = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

const tabItems: Array<{ id: TabId; icon: IconName; label: string }> = [
  { id: 'training', icon: 'dumbbell', label: 'Training' },
  { id: 'recovery', icon: 'target', label: 'Recovery' },
  { id: 'analytics', icon: 'barChart', label: 'Analytics' },
  { id: 'profile', icon: 'person', label: 'Profile' },
]

const recoveryExercises = [
  {
    icon: 'chair',
    meta: '3组 x 15次',
    name: '坐姿屈膝',
    status: 'play',
  },
  {
    icon: 'raise',
    meta: '3组 x 20次',
    name: '直腿抬高',
    status: 'play',
  },
  {
    icon: 'circle',
    meta: '已完成 5分钟',
    name: '髌骨松动',
    status: 'done',
  },
] as const

const muscleMetrics: Array<{
  label: string
  note: string
  tone: MetricTone
  value: number
}> = [
  { label: '胸大肌', note: '已恢复，准备就绪', tone: 'blue', value: 85 },
  { label: '三角肌', note: '完全恢复', tone: 'green', value: 92 },
  { label: '三头肌', note: '轻微疲劳', tone: 'coral', value: 60 },
  { label: '腿部', note: '需重点休息', tone: 'muted', value: 30 },
]

const analyticsCards: Array<{
  icon: IconName
  label: string
  suffix: string
  tone: MetricTone
  trend: string
  value: string
}> = [
  {
    icon: 'activity',
    label: '恢复准备度',
    suffix: '%',
    tone: 'coral',
    trend: '',
    value: '84',
  },
  {
    icon: 'gauge',
    label: '峰值速度',
    suffix: 'm/s',
    tone: 'blue',
    trend: '+0.4 m/s vs 上周',
    value: '3.2',
  },
  {
    icon: 'smile',
    label: '报告疼痛指数',
    suffix: '/10',
    tone: 'muted',
    trend: '-1 vs 上周',
    value: '2',
  },
]

const trainingLoads = [34, 48, 44, 61, 55, 75, 86]

const Icon = ({ name }: { name: IconName }) => {
  if (name === 'dumbbell') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M5 7v10M2.8 9v6M19 7v10M21.2 9v6M5 12h14" />
      </svg>
    )
  }

  if (name === 'target') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="m5 5 14 14M15 5l4 4-4 4-4-4 4-4ZM9 11l4 4-4 4-4-4 4-4Z" />
      </svg>
    )
  }

  if (name === 'barChart') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M4 19h16M6 16l4-4 3 3 5-7M7 19v-4M12 19v-5M17 19v-8" />
      </svg>
    )
  }

  if (name === 'person') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0" />
        <path d="M9.5 18h5" />
      </svg>
    )
  }

  if (name === 'bell') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M6 9a6 6 0 0 1 12 0c0 7 2 7 2 7H4s2 0 2-7ZM10 20h4" />
      </svg>
    )
  }

  if (name === 'settings') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
        <path d="m4 12-1.2-1.8 2-3.4 2.2.2 1.3-.8L9.2 4h5.6l.9 2.2 1.3.8 2.2-.2 2 3.4L20 12l1.2 1.8-2 3.4-2.2-.2-1.3.8-.9 2.2H9.2l-.9-2.2-1.3-.8-2.2.2-2-3.4L4 12Z" />
      </svg>
    )
  }

  if (name === 'play') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="m9 6 9 6-9 6V6Z" />
      </svg>
    )
  }

  if (name === 'check') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="m5 13 4 4L19 7" />
      </svg>
    )
  }

  if (name === 'plus') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14" />
      </svg>
    )
  }

  if (name === 'water') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 3s6 6.2 6 10.4A6 6 0 0 1 6 13.4C6 9.2 12 3 12 3Z" />
        <path d="M9 14a3 3 0 0 0 3 3" />
      </svg>
    )
  }

  if (name === 'activity') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M3 12h4l2-6 4 12 3-8 2 2h3" />
      </svg>
    )
  }

  if (name === 'gauge') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M5 16a7 7 0 0 1 14 0" />
        <path d="m13 13 4-4M5 16h14" />
      </svg>
    )
  }

  if (name === 'smile') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8" />
        <path d="M9 10h.01M15 10h.01M8.8 14a4 4 0 0 0 6.4 0" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M7 2v4M17 2v4M5 10h14M6 6h12a2 2 0 0 1 2 2v11H4V8a2 2 0 0 1 2-2Z" />
    </svg>
  )
}

const AppHeader = ({ compact = false }: { compact?: boolean }) => (
  <header className={`kinetic-header ${compact ? 'is-compact' : ''}`}>
    <div className="brand-mark">
      <span>KINETIC</span>
      <span>REHAB</span>
    </div>
    <div className="day-pill">
      <span>Post-Op</span>
      <span>Day 42</span>
    </div>
    <button aria-label="通知" className="icon-button" type="button">
      <Icon name="bell" />
    </button>
    <button aria-label="设置" className="icon-button" type="button">
      <Icon name="settings" />
    </button>
  </header>
)

const BottomNav = ({
  activeTab,
  onChange,
}: {
  activeTab: TabId
  onChange: (tabId: TabId) => void
}) => (
  <nav aria-label="主导航" className="bottom-nav">
    {tabItems.map((item) => (
      <button
        aria-current={item.id === activeTab ? 'page' : undefined}
        className={`nav-item ${item.id === activeTab ? 'is-active' : ''}`}
        key={item.id}
        onClick={() => onChange(item.id)}
        type="button"
      >
        <Icon name={item.icon} />
        <span>{item.label}</span>
      </button>
    ))}
  </nav>
)

const WorkoutBanner = ({
  disabled,
  onContinueWorkout,
  onDiscardWorkout,
  onStart,
  workout,
}: {
  disabled: boolean
  onContinueWorkout: () => void
  onDiscardWorkout: () => void
  onStart: () => void
  workout: WorkoutState | null
}) => (
  <section className="start-panel">
    <div className="start-panel__content">
      <div className="start-icon">
        <Icon name="dumbbell" />
      </div>
      <div>
        <h2>{workout ? '继续今日训练' : '开始今日训练'}</h2>
        <p>{workout ? '已保存进度，可回到当前组' : '预计用时: 65 分钟 · 强度: 较高'}</p>
      </div>
      {workout && (
        <button
          aria-label="放弃本次训练"
          className="tiny-link"
          onClick={onDiscardWorkout}
          type="button"
        >
          清除
        </button>
      )}
    </div>
    <button
      className="cta-button"
      disabled={disabled && !workout}
      onClick={workout ? onContinueWorkout : onStart}
      type="button"
    >
      <Icon name="play" />
      <span>{workout ? '继续训练' : '进入训练'}</span>
    </button>
  </section>
)

const MetricBar = ({
  label,
  note,
  tone,
  value,
}: {
  label: string
  note: string
  tone: MetricTone
  value: number
}) => (
  <div className={`muscle-metric is-${tone}`}>
    <div className="metric-line">
      <span>{label}</span>
      <strong>{value}%</strong>
    </div>
    <div className="mini-track">
      <span style={{ width: `${value}%` }} />
    </div>
    <p>{note}</p>
  </div>
)

const TrainingScreen = ({
  currentWorkout,
  onContinueWorkout,
  onDiscardWorkout,
  onSelectDay,
  trainingDays,
}: {
  currentWorkout: WorkoutState | null
  onContinueWorkout: () => void
  onDiscardWorkout: () => void
  onSelectDay: (dayId: TrainingDayId) => void
  trainingDays: Record<TrainingDayId, TrainingDay>
}) => {
  const day = trainingDays.day1
  const mainExercises = day.exercises.slice(0, 3)

  return (
    <>
      <AppHeader />
      <section className="training-hero">
        <h1>PUSH</h1>
        <p>{day.muscleGroups.join(' / ')}</p>
        <span>Day 1</span>
      </section>

      <WorkoutBanner
        disabled={day.availability !== 'active'}
        onContinueWorkout={onContinueWorkout}
        onDiscardWorkout={onDiscardWorkout}
        onStart={() => onSelectDay('day1')}
        workout={currentWorkout}
      />

      <section className="muscle-section">
        <h2>
          <span>
            <Icon name="target" />
          </span>
          肌肉恢复状态
        </h2>
        <div className="muscle-grid">
          {muscleMetrics.map((metric) => (
            <MetricBar key={metric.label} {...metric} />
          ))}
        </div>
      </section>

      <section className="exercise-section">
        <h2>主要动作</h2>
        <div className="exercise-list">
          {mainExercises.map((exercise, index) => (
            <article className="exercise-row" key={exercise.id}>
              <div className={`exercise-rule tone-${index + 1}`} />
              <div>
                <h3>{exercise.name}</h3>
                <p>
                  {exercise.sets} 组 x {exercise.reps} 次
                </p>
              </div>
              <strong>{index === 0 ? '80kg' : index === 1 ? '25kg' : '20kg'}</strong>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

const ExerciseIcon = ({ name }: { name: (typeof recoveryExercises)[number]['icon'] }) => (
  <div className="rehab-icon" aria-hidden="true">
    {name === 'chair' && (
      <svg viewBox="0 0 32 32">
        <path d="M9 8v12h9l4 5M14 8v8l8 1M9 20h-4" />
      </svg>
    )}
    {name === 'raise' && (
      <svg viewBox="0 0 32 32">
        <path d="M16 7v18M8 16h16M7 10l9 6 9-6" />
      </svg>
    )}
    {name === 'circle' && (
      <svg viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="9" />
        <path d="m11 16 4 4 7-8" />
      </svg>
    )}
  </div>
)

const RecoveryScreen = () => (
  <>
    <AppHeader />
    <section className="recovery-title">
      <h1>前叉康复中心</h1>
      <p>第42天 - 活动度重点阶段</p>
    </section>

    <section className="rom-card">
      <div className="rom-head">
        <div>
          <h2>关节活动度 (ROM)</h2>
          <p>目标: 屈膝 120°</p>
        </div>
        <span>评估中</span>
      </div>
      <div className="rom-gauge">
        <span />
        <strong>110°</strong>
        <p>当前进度</p>
      </div>
    </section>

    <div className="rehab-stats">
      <article>
        <Icon name="person" />
        <span>疼痛指数</span>
        <strong>2 / 10</strong>
      </article>
      <article>
        <Icon name="water" />
        <span>肿胀评估</span>
        <strong>轻度</strong>
      </article>
    </div>

    <section className="prescription-section">
      <div className="section-row">
        <h2>今日康复处方</h2>
        <span>3/4 完成</span>
      </div>
      <div className="prescription-list">
        {recoveryExercises.map((exercise) => (
          <article className="prescription-card" key={exercise.name}>
            <ExerciseIcon name={exercise.icon} />
            <div>
              <h3>{exercise.name}</h3>
              <p>{exercise.meta}</p>
            </div>
            <button
              aria-label={exercise.status === 'done' ? '已完成' : `开始${exercise.name}`}
              className="round-action"
              type="button"
            >
              <Icon name={exercise.status === 'done' ? 'check' : 'play'} />
            </button>
          </article>
        ))}
      </div>
    </section>

    <button aria-label="添加康复动作" className="floating-action" type="button">
      <Icon name="plus" />
    </button>
  </>
)

const AnalyticsMetricCard = ({
  icon,
  label,
  suffix,
  tone,
  trend,
  value,
}: (typeof analyticsCards)[number]) => (
  <article className={`analytics-card is-${tone}`}>
    <div className="analytics-card__head">
      <span>{label}</span>
      <Icon name={icon} />
    </div>
    <div className="analytics-value">
      <strong>{value}</strong>
      <span>{suffix}</span>
    </div>
    {trend && <p>{trend}</p>}
    {!trend && <div className="long-progress"><span /></div>}
  </article>
)

const LsiRing = ({
  label,
  side,
  tone,
  value,
}: {
  label: string
  side: string
  tone: MetricTone
  value: string
}) => (
  <div className={`lsi-ring is-${tone}`}>
    <p>{label}</p>
    <div>
      <strong>{value}</strong>
    </div>
    <span>{side}</span>
  </div>
)

const AnalyticsScreen = ({ onViewHistory }: { onViewHistory: () => void }) => (
  <>
    <AppHeader compact />
    <section className="analytics-title">
      <h1>进度分析与报告</h1>
      <p>您的恢复数据概览与对称性分析。</p>
    </section>

    <div className="analytics-grid">
      {analyticsCards.map((card) => (
        <AnalyticsMetricCard key={card.label} {...card} />
      ))}
    </div>

    <section className="lsi-card">
      <div className="section-row">
        <div>
          <h2>腿部对称性指数 (LSI)</h2>
          <p>单腿跳跃测试分析</p>
        </div>
        <span>当前: 88%</span>
      </div>
      <LsiRing label="左腿 (患侧)" side="L" tone="coral" value="184 cm" />
      <div className="lsi-scale">
        <span />
        <small>L</small>
        <small>目标: &gt;90%</small>
        <small>R</small>
      </div>
      <LsiRing label="右腿 (健侧)" side="R" tone="blue" value="210 cm" />
    </section>

    <section className="load-card">
      <div className="section-row">
        <h2>力量恢复趋势</h2>
        <button className="tiny-link" onClick={onViewHistory} type="button">
          历史
        </button>
      </div>
      <div className="load-chart" aria-label="力量恢复趋势柱状图">
        {trainingLoads.map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="chart-axis">
        <span>第1周</span>
        <span>第3周</span>
        <span>第6周 (当前)</span>
      </div>
    </section>
  </>
)

const ProfileScreen = ({
  onResetSetup,
  recentWorkout,
  userSetup,
}: {
  onResetSetup: () => void
  recentWorkout: WorkoutLog | null
  userSetup: UserSetup | null
}) => (
  <>
    <AppHeader compact />
    <section className="profile-panel">
      <div className="profile-avatar">
        <Icon name="person" />
      </div>
      <h1>训练档案</h1>
      <p>
        {recentWorkout
          ? `${recentWorkout.title} · ${formatCompletedAt(recentWorkout.completedAt)}`
          : '还没有训练记录'}
      </p>
      <button className="profile-action" onClick={onResetSetup} type="button">
        重新设置器械
      </button>
    </section>
    <section className="profile-list">
      <article>
        <span>当前器械</span>
        <strong>
          {userSetup && userSetup.availableEquipment.length > 0
            ? userSetup.availableEquipment.map((equipment) => equipment.label).join(' / ')
            : '未设置'}
        </strong>
      </article>
      <article>
        <span>康复阶段</span>
        <strong>Post-Op Day 42</strong>
      </article>
      <article>
        <span>训练拆分</span>
        <strong>Push / Pull / Legs</strong>
      </article>
    </section>
  </>
)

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
  const [activeTab, setActiveTab] = useState<TabId>('training')
  const content = useMemo(() => {
    if (activeTab === 'recovery') {
      return <RecoveryScreen />
    }

    if (activeTab === 'analytics') {
      return <AnalyticsScreen onViewHistory={onViewHistory} />
    }

    if (activeTab === 'profile') {
      return (
        <ProfileScreen
          onResetSetup={onResetSetup}
          recentWorkout={recentWorkout}
          userSetup={userSetup}
        />
      )
    }

    return (
      <TrainingScreen
        currentWorkout={currentWorkout}
        onContinueWorkout={onContinueWorkout}
        onDiscardWorkout={onDiscardWorkout}
        onSelectDay={onSelectDay}
        trainingDays={trainingDays}
      />
    )
  }, [
    activeTab,
    currentWorkout,
    onContinueWorkout,
    onDiscardWorkout,
    onResetSetup,
    onSelectDay,
    onViewHistory,
    recentWorkout,
    trainingDays,
    userSetup,
  ])

  return (
    <section className="kinetic-app">
      {content}
      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </section>
  )
}
