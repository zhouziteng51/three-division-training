type ProgressMetric = {
  label: string
  value: string | number
}

type ProgressHeaderProps = {
  metrics: ProgressMetric[]
  tag?: string
  title: string
}

export function ProgressHeader({
  metrics,
  tag = 'Workout in Progress',
  title,
}: ProgressHeaderProps) {
  return (
    <header className="progress-header">
      <div>
        <p className="progress-tag">{tag}</p>
        <h1>{title}</h1>
      </div>

      <div className="progress-metrics">
        {metrics.map((metric) => (
          <div className="metric-chip" key={metric.label}>
            <span className="metric-label">{metric.label}</span>
            <span className="metric-value">{metric.value}</span>
          </div>
        ))}
      </div>
    </header>
  )
}
