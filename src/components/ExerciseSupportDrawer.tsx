import { glossaryTerms } from '../data/glossary'
import { equipmentOptions } from '../data/setup'
import type {
  EquipmentId,
  ExerciseAlternative,
  ExerciseBlock,
  ExerciseInlineHint,
  UserSetup,
} from '../types/training'

export type SupportTab = 'alternatives' | 'hints' | 'mistakes' | 'video'

type ExerciseSupportDrawerProps = {
  activeTab: SupportTab
  canReplaceExercise: boolean
  exercise: ExerciseBlock
  isOpen: boolean
  onClose: () => void
  onReplaceExercise: (alternative: ExerciseAlternative) => void
  onTabChange: (tab: SupportTab) => void
  userSetup: UserSetup | null
}

const tabLabels: Record<SupportTab, string> = {
  alternatives: '替代动作',
  hints: '术语提示',
  mistakes: '常见错误',
  video: '视频示范',
}

const equipmentLabelMap = new Map(
  equipmentOptions.map((equipment) => [equipment.id, equipment.label]),
)

const getEquipmentLabel = (equipmentId: EquipmentId) =>
  equipmentLabelMap.get(equipmentId) ?? equipmentId

const getMissingEquipment = (
  requiredEquipment: EquipmentId[],
  userSetup: UserSetup | null,
) => {
  if (!userSetup) {
    return []
  }

  const available = new Set(
    userSetup.availableEquipment.map((equipment) => equipment.id),
  )

  return requiredEquipment.filter((equipmentId) => !available.has(equipmentId))
}

const getUseCaseLabel = (useCase: ExerciseAlternative['useCases'][number]) => {
  switch (useCase) {
    case 'beginner-stability':
      return '新手更稳'
    case 'discomfort':
      return '动作不适'
    case 'gym-crowded':
      return '器械拥挤'
    case 'missing-equipment':
      return '缺少器械'
  }
}

const renderHintSummary = (inlineHints: ExerciseInlineHint[]) => {
  if (inlineHints.length === 0) {
    return <p className="empty-state">这一动作还没有额外术语提示。</p>
  }

  return (
    <div className="drawer-stack">
      {inlineHints.map((inlineHint) => (
        <article className="drawer-card" key={inlineHint.id}>
          <strong>{inlineHint.label}</strong>
          <p className="summary-copy">{inlineHint.text}</p>
          <div className="term-badge-row">
            {inlineHint.glossaryTermIds.map((termId) => {
              const glossaryTerm = glossaryTerms.find((term) => term.id === termId)

              if (!glossaryTerm) {
                return null
              }

              return (
                <span className="term-badge" key={glossaryTerm.id}>
                  {glossaryTerm.shortLabel}
                </span>
              )
            })}
          </div>
        </article>
      ))}

      <div className="drawer-stack">
        {glossaryTerms
          .filter((term) =>
            inlineHints.some((inlineHint) =>
              inlineHint.glossaryTermIds.includes(term.id),
            ),
          )
          .map((term) => (
            <article className="drawer-card" key={term.id}>
              <strong>{term.label}</strong>
              <p className="summary-copy">{term.definition}</p>
            </article>
          ))}
      </div>
    </div>
  )
}

export function ExerciseSupportDrawer({
  activeTab,
  canReplaceExercise,
  exercise,
  isOpen,
  onClose,
  onReplaceExercise,
  onTabChange,
  userSetup,
}: ExerciseSupportDrawerProps) {
  if (!isOpen) {
    return null
  }

  const alternativeOptions = exercise.alternativeOptions ?? []
  const commonMistakes = exercise.commonMistakes ?? []
  const inlineHints = exercise.inlineHints ?? []
  const mediaItems = exercise.mediaItems ?? []
  const missingEquipment = getMissingEquipment(
    exercise.requiredEquipment ?? [],
    userSetup,
  )

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <section
        aria-label="动作支持抽屉"
        className="support-drawer"
        role="dialog"
      >
        <div className="drawer-head">
          <div>
            <p className="section-kicker">Exercise Support</p>
            <h2>{exercise.name}</h2>
          </div>
          <button className="ghost-button" onClick={onClose} type="button">
            关闭
          </button>
        </div>

        <div className="drawer-tab-row">
          {(Object.keys(tabLabels) as SupportTab[]).map((tab) => (
            <button
              className={tab === activeTab ? 'drawer-tab is-active' : 'drawer-tab'}
              key={tab}
              onClick={() => onTabChange(tab)}
              type="button"
            >
              {tabLabels[tab]}
            </button>
          ))}
        </div>

        <div className="drawer-body">
          {activeTab === 'video' && (
            <>
              {mediaItems.length === 0 ? (
                <p className="empty-state">这一动作暂时还没有视频素材。</p>
              ) : (
                <div className="drawer-stack">
                  {mediaItems.map((item) => (
                    <article className="drawer-card" key={item.id}>
                      <strong>{item.title}</strong>
                      <p className="summary-copy">
                        {item.durationLabel} /{' '}
                        {item.kind === 'glossary' ? '术语解释' : '跟练视频'}
                      </p>
                      <a
                        className="text-link"
                        href={item.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        打开视频
                      </a>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'mistakes' && (
            <>
              {commonMistakes.length === 0 ? (
                <p className="empty-state">这一动作暂时还没有补充错误提示。</p>
              ) : (
                <ul className="drawer-list">
                  {commonMistakes.map((mistake) => (
                    <li key={mistake}>{mistake}</li>
                  ))}
                </ul>
              )}
            </>
          )}

          {activeTab === 'hints' && renderHintSummary(inlineHints)}

          {activeTab === 'alternatives' && (
            <div className="drawer-stack">
              {missingEquipment.length > 0 ? (
                <p className="inline-note">
                  你当前缺少：
                  {missingEquipment.map(getEquipmentLabel).join(' / ')}。下面这些替代动作会更适合当前器械条件。
                </p>
              ) : (
                <p className="summary-copy">
                  当前器械条件可以完成原动作。需要的话，你也可以临时切换成更稳定的替代动作。
                </p>
              )}

              {alternativeOptions.length === 0 ? (
                <p className="empty-state">这一动作暂时还没有录入替代动作。</p>
              ) : (
                alternativeOptions.map((alternative) => {
                  const recommendedMissing = getMissingEquipment(
                    alternative.recommendedWhenMissing,
                    userSetup,
                  )
                  const alternativeMissing = getMissingEquipment(
                    alternative.requiredEquipment,
                    userSetup,
                  )
                  const canUseAlternative = alternativeMissing.length === 0

                  return (
                    <article className="drawer-card" key={alternative.id}>
                      <strong>{alternative.name}</strong>
                      <p className="summary-copy">{alternative.reason}</p>
                      <div className="term-badge-row">
                        <span className="term-badge">
                          {alternative.recommendationLevel === 'strong'
                            ? '强推荐'
                            : '可选'}
                        </span>
                        {alternative.recommendedForBeginners && (
                          <span className="term-badge">新手友好</span>
                        )}
                        {recommendedMissing.length > 0 && (
                          <span className="term-badge">
                            缺少 {recommendedMissing.map(getEquipmentLabel).join(' / ')}
                          </span>
                        )}
                        {alternative.useCases.map((useCase) => (
                          <span className="term-badge" key={useCase}>
                            {getUseCaseLabel(useCase)}
                          </span>
                        ))}
                      </div>
                      {alternativeMissing.length > 0 && (
                        <p className="inline-note">
                          这个替代动作仍需要：
                          {alternativeMissing.map(getEquipmentLabel).join(' / ')}。
                        </p>
                      )}
                      <p className="summary-copy">
                        {alternative.sets} 组 / {alternative.reps} 次 / 建议休息{' '}
                        {alternative.restSeconds} 秒
                      </p>
                      <button
                        className="primary-button"
                        disabled={!canReplaceExercise || !canUseAlternative}
                        onClick={() => onReplaceExercise(alternative)}
                        type="button"
                      >
                        {!canUseAlternative
                          ? '器械仍不满足，暂不切换'
                          : canReplaceExercise
                            ? '临时切换为这个动作'
                            : '已有训练记录，暂不切换'}
                      </button>
                    </article>
                  )
                })
              )}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
