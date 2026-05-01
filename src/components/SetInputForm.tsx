import type { DraftSet } from '../types/training'

type SetInputFormProps = {
  draftSet: DraftSet
  onChange: (field: keyof DraftSet, value: number | '') => void
  onSubmit: () => void
  submitLabel: string
}

const parseNumberInput = (rawValue: string): number | '' => {
  if (rawValue === '') {
    return ''
  }

  const parsed = Number(rawValue)
  return Number.isNaN(parsed) ? '' : parsed
}

export function SetInputForm({
  draftSet,
  onChange,
  onSubmit,
  submitLabel,
}: SetInputFormProps) {
  const isDisabled =
    draftSet.weight === '' || draftSet.reps === '' || draftSet.rpe === ''

  return (
    <section className="panel">
      <div className="card-head">
        <p className="section-kicker">Current Set</p>
        <h2>记录这一组</h2>
      </div>

      <div className="input-grid">
        <label>
          <span>重量 (kg)</span>
          <input
            inputMode="decimal"
            min="0"
            onChange={(event) =>
              onChange('weight', parseNumberInput(event.target.value))
            }
            placeholder="例如 40"
            step="0.5"
            type="number"
            value={draftSet.weight}
          />
        </label>

        <label>
          <span>次数</span>
          <input
            inputMode="numeric"
            min="0"
            onChange={(event) =>
              onChange('reps', parseNumberInput(event.target.value))
            }
            placeholder="例如 8"
            step="1"
            type="number"
            value={draftSet.reps}
          />
        </label>

        <label>
          <span>RPE</span>
          <input
            inputMode="decimal"
            max="10"
            min="1"
            onChange={(event) =>
              onChange('rpe', parseNumberInput(event.target.value))
            }
            placeholder="例如 8"
            step="0.5"
            type="number"
            value={draftSet.rpe}
          />
        </label>
      </div>

      <p className="set-help">RPE 8 = 大概还能再做 2 次。</p>

      <button
        className="submit-button"
        disabled={isDisabled}
        onClick={onSubmit}
        type="button"
      >
        {submitLabel}
      </button>
    </section>
  )
}
