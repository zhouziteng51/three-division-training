import type { WarmupRoutine } from '../types/training'

type WarmupFlowCardProps = {
  currentStepIndex: number
  onAdvance: () => void
  routine: WarmupRoutine
}

export function WarmupFlowCard({
  currentStepIndex,
  onAdvance,
  routine,
}: WarmupFlowCardProps) {
  const currentStep = routine.steps[currentStepIndex]
  const isLastStep = currentStepIndex === routine.steps.length - 1

  if (!currentStep) {
    return null
  }

  return (
    <section className="panel warmup-panel">
      <div className="card-head">
        <p className="section-kicker">Warmup Flow</p>
        <h2>{routine.title}</h2>
      </div>

      <p className="summary-copy">{routine.intro}</p>

      <article className="warmup-current-step">
        <p className="day-id">
          STEP {currentStepIndex + 1} / {routine.steps.length}
        </p>
        <h3>{currentStep.title}</h3>
        <p className="summary-copy">{currentStep.description}</p>
        <div className="exercise-targets">
          <span>{currentStep.targetLabel}</span>
        </div>
        <p className="inline-note">{currentStep.cue}</p>
      </article>

      <div className="warmup-step-list">
        {routine.steps.map((step, index) => (
          <div
            className={index === currentStepIndex ? 'warmup-step is-active' : 'warmup-step'}
            key={step.id}
          >
            <strong>{step.title}</strong>
            <span className="summary-copy">{step.targetLabel}</span>
          </div>
        ))}
      </div>

      <div className="inline-actions">
        <button className="primary-button" onClick={onAdvance} type="button">
          {isLastStep ? '完成热身，进入正式训练' : '完成这一步'}
        </button>
      </div>
    </section>
  )
}
