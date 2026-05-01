import { equipmentOptions } from '../data/setup'
import type { ExerciseBlock, UserSetup } from '../types/training'

type SupportTab = 'alternatives' | 'hints' | 'mistakes' | 'video'

type CurrentExerciseCardProps = {
  exercise: ExerciseBlock
  onOpenDrawer: (tab: SupportTab) => void
  userSetup: UserSetup | null
}

const equipmentLabelMap = new Map(
  equipmentOptions.map((equipment) => [equipment.id, equipment.label]),
)

export function CurrentExerciseCard({
  exercise,
  onOpenDrawer,
  userSetup,
}: CurrentExerciseCardProps) {
  const availableEquipment = new Set(
    userSetup?.availableEquipment.map((equipment) => equipment.id) ?? [],
  )
  const requiredEquipment = exercise.requiredEquipment ?? []
  const inlineHints = exercise.inlineHints ?? []
  const missingEquipment = userSetup
    ? requiredEquipment.filter(
        (equipmentId) => !availableEquipment.has(equipmentId),
      )
    : []

  return (
    <section className="panel card-panel">
      <div>
        <p className="section-kicker">Current Exercise</p>
        <h2>{exercise.name}</h2>
      </div>

      <div className="exercise-targets">
        <span>{exercise.sets} 组</span>
        <span>{exercise.reps} 次</span>
        <span>建议休息 {exercise.restSeconds} 秒</span>
      </div>

      {missingEquipment.length > 0 ? (
        <p className="inline-note">
          当前设置里缺少：
          {missingEquipment
            .map((equipmentId) => equipmentLabelMap.get(equipmentId) ?? equipmentId)
            .join(' / ')}
          。可以点开替代动作页临时切换。
        </p>
      ) : (
        <p className="summary-copy">当前器械条件可以直接完成这个动作。</p>
      )}

      <ul className="cue-list">
        {exercise.cues.map((cue) => (
          <li key={cue}>{cue}</li>
        ))}
      </ul>

      <div className="hint-chip-row">
        {inlineHints.map((inlineHint) => (
          <button
            className="hint-chip"
            key={inlineHint.id}
            onClick={() => onOpenDrawer('hints')}
            type="button"
          >
            {inlineHint.label}
          </button>
        ))}
      </div>

      <div className="exercise-meta">
        <span>先把动作做稳，再去追重量。</span>
        <span>需要更多细节时，直接打开下面的支持抽屉。</span>
      </div>

      <div className="inline-actions">
        <button className="ghost-button" onClick={() => onOpenDrawer('video')} type="button">
          看视频示范
        </button>
        <button
          className="secondary-button"
          onClick={() => onOpenDrawer('alternatives')}
          type="button"
        >
          查看替代动作
        </button>
        <button
          className="secondary-button"
          onClick={() => onOpenDrawer('mistakes')}
          type="button"
        >
          常见错误
        </button>
      </div>
    </section>
  )
}
