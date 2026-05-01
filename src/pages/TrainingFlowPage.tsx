import { useState } from 'react'
import type { Dispatch } from 'react'
import { CompletedSetList } from '../components/CompletedSetList'
import { CurrentExerciseCard } from '../components/CurrentExerciseCard'
import {
  ExerciseSupportDrawer,
  type SupportTab,
} from '../components/ExerciseSupportDrawer'
import { ProgressHeader } from '../components/ProgressHeader'
import { SetInputForm } from '../components/SetInputForm'
import { WarmupFlowCard } from '../components/WarmupFlowCard'
import { equipmentOptions } from '../data/setup'
import type {
  EquipmentId,
  ExerciseAlternative,
  ExerciseBlock,
  ExerciseLog,
  UserSetup,
  WorkoutAction,
  WorkoutLog,
  WorkoutState,
} from '../types/training'

type TrainingFlowPageProps = {
  dispatch: Dispatch<WorkoutAction>
  onCompleteWorkout: (
    workout: Omit<WorkoutLog, 'completedAt' | 'id'>,
  ) => void
  onExitToHome: () => void
  state: WorkoutState
  userSetup: UserSetup | null
}

const convertAlternativeToExercise = (
  alternative: ExerciseAlternative,
): ExerciseBlock => ({
  alternativeOptions: [],
  commonMistakes: alternative.commonMistakes,
  cues: alternative.cues,
  id: alternative.id,
  inlineHints: alternative.inlineHints,
  mediaItems: alternative.mediaItems,
  name: alternative.name,
  reps: alternative.reps,
  requiredEquipment: alternative.requiredEquipment,
  restSeconds: alternative.restSeconds,
  sets: alternative.sets,
})

const equipmentLabelMap = new Map(
  equipmentOptions.map((equipment) => [equipment.id, equipment.label]),
)

const getEquipmentLabel = (equipmentId: EquipmentId) =>
  equipmentLabelMap.get(equipmentId) ?? equipmentId

export function TrainingFlowPage({
  dispatch,
  onCompleteWorkout,
  onExitToHome,
  state,
  userSetup,
}: TrainingFlowPageProps) {
  const [isSupportDrawerOpen, setIsSupportDrawerOpen] = useState(false)
  const [activeSupportTab, setActiveSupportTab] = useState<SupportTab>('video')

  if (!state.day) {
    return null
  }

  const currentExercise = state.day.exercises[state.exerciseIndex]
  const currentExerciseLog = state.exerciseLogs[state.exerciseIndex]
  const completedSetCount = state.exerciseLogs.reduce(
    (sum, exerciseLog) => sum + exerciseLog.completedSets.length,
    0,
  )
  const totalSets = state.day.exercises.reduce(
    (sum, exercise) => sum + exercise.sets,
    0,
  )
  const warmupRoutine = state.day.warmupRoutine

  const isLastSet = state.currentSetIndex === currentExercise.sets - 1
  const isLastExercise = state.exerciseIndex === state.day.exercises.length - 1
  const canReplaceExercise = currentExerciseLog.completedSets.length === 0
  const availableEquipment = new Set(
    userSetup?.availableEquipment.map((equipment) => equipment.id) ?? [],
  )
  const missingEquipment = userSetup
    ? currentExercise.requiredEquipment.filter(
        (equipmentId) => !availableEquipment.has(equipmentId),
      )
    : []
  const recommendedAlternative =
    missingEquipment.length === 0
      ? null
      : currentExercise.alternativeOptions.find(
          (alternative) =>
            alternative.recommendationLevel === 'strong' &&
            alternative.requiredEquipment.every((equipmentId) =>
              availableEquipment.has(equipmentId),
            ) &&
            alternative.recommendedWhenMissing.some((equipmentId) =>
              missingEquipment.includes(equipmentId),
            ),
        ) ??
        currentExercise.alternativeOptions.find(
          (alternative) =>
            alternative.requiredEquipment.every((equipmentId) =>
              availableEquipment.has(equipmentId),
            ) &&
            alternative.recommendedWhenMissing.some((equipmentId) =>
              missingEquipment.includes(equipmentId),
            ),
        ) ??
        null

  const submitLabel = isLastSet
    ? isLastExercise
      ? '保存并完成训练'
      : '保存并进入下一动作'
    : '保存并进入下一组'

  const buildNextExerciseLogs = (): ExerciseLog[] => {
    const nextExerciseLogs = [...state.exerciseLogs]
    const currentLog = nextExerciseLogs[state.exerciseIndex]

    if (!currentLog) {
      return nextExerciseLogs
    }

    nextExerciseLogs[state.exerciseIndex] = {
      ...currentLog,
      completedSets: [
        ...currentLog.completedSets,
        {
          setIndex: state.currentSetIndex + 1,
          weight: state.draftSet.weight,
          reps: state.draftSet.reps,
          rpe: state.draftSet.rpe,
        },
      ],
    }

    return nextExerciseLogs
  }

  const handleSubmit = () => {
    if (isLastSet && isLastExercise && state.day) {
      const finalExerciseLogs = buildNextExerciseLogs()

      onCompleteWorkout({
        dayId: state.day.id,
        exerciseCount: finalExerciseLogs.length,
        exerciseLogs: finalExerciseLogs,
        setCount: finalExerciseLogs.reduce(
          (sum, exerciseLog) => sum + exerciseLog.completedSets.length,
          0,
        ),
        title: state.day.title,
      })
    }

    dispatch({ type: 'SAVE_SET' })

    if (isLastSet && isLastExercise) {
      dispatch({ type: 'FINISH_WORKOUT' })
      return
    }

    if (isLastSet) {
      dispatch({ type: 'NEXT_EXERCISE' })
      return
    }

    dispatch({ type: 'NEXT_SET' })
  }

  const openDrawer = (tab: SupportTab) => {
    setActiveSupportTab(tab)
    setIsSupportDrawerOpen(true)
  }

  const handleReplaceExercise = (alternative: ExerciseAlternative) => {
    if (!canReplaceExercise) {
      return
    }

    dispatch({
      type: 'REPLACE_CURRENT_EXERCISE',
      payload: {
        exercise: convertAlternativeToExercise(alternative),
      },
    })
    setIsSupportDrawerOpen(false)
  }

  if (state.phase === 'warmup') {
    return (
      <section className="training-layout">
        <ProgressHeader
          metrics={[
            {
              label: '热身进度',
              value: `${state.warmupStepIndex + 1} / ${warmupRoutine.steps.length}`,
            },
            {
              label: '正式动作',
              value: state.day.exercises.length,
            },
            {
              label: '总组数',
              value: totalSets,
            },
          ]}
          tag="Warmup in Progress"
          title={`${state.day.title} · 热身`}
        />

        <WarmupFlowCard
          currentStepIndex={state.warmupStepIndex}
          onAdvance={() => dispatch({ type: 'COMPLETE_WARMUP_STEP' })}
          routine={warmupRoutine}
        />

        <div className="inline-actions">
          <button className="ghost-button" onClick={onExitToHome} type="button">
            返回首页，稍后继续
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="training-layout">
      <ProgressHeader
        metrics={[
          {
            label: '动作进度',
            value: `${state.exerciseIndex + 1} / ${state.day.exercises.length}`,
          },
          {
            label: '当前组',
            value: state.currentSetIndex + 1,
          },
          {
            label: '已完成组',
            value: `${completedSetCount} / ${totalSets}`,
          },
        ]}
        tag="Workout in Progress"
        title={state.day.title}
      />

      {recommendedAlternative && (
        <section className="panel recommendation-panel">
          <div className="card-head">
            <p className="section-kicker">Auto Recommendation</p>
            <h2>
              {recommendedAlternative.recommendationLevel === 'strong'
                ? '强推荐替代动作'
                : '可选替代动作'}
            </h2>
          </div>
          <p className="summary-copy">
            当前动作缺少：
            {missingEquipment.map(getEquipmentLabel).join(' / ')}。根据你设置的器械条件，
            更推荐先改成 {recommendedAlternative.name}。
          </p>
          <div className="term-badge-row">
            {recommendedAlternative.useCases.map((useCase) => (
              <span className="term-badge" key={useCase}>
                {useCase === 'missing-equipment'
                  ? '缺少器械'
                  : useCase === 'beginner-stability'
                    ? '新手更稳'
                    : useCase === 'gym-crowded'
                      ? '器械拥挤'
                      : '动作不适'}
              </span>
            ))}
          </div>
          <div className="inline-actions">
            <button
              className="primary-button"
              disabled={!canReplaceExercise}
              onClick={() => handleReplaceExercise(recommendedAlternative)}
              type="button"
            >
              {canReplaceExercise ? '一键切换为推荐动作' : '已开始记录，暂不切换'}
            </button>
            <button
              className="ghost-button"
              onClick={() => openDrawer('alternatives')}
              type="button"
            >
              查看替代详情
            </button>
          </div>
        </section>
      )}

      <div className="training-grid">
        <CurrentExerciseCard
          exercise={currentExercise}
          onOpenDrawer={openDrawer}
          userSetup={userSetup}
        />

        <div className="sidebar-stack">
          <SetInputForm
            draftSet={state.draftSet}
            onChange={(field, value) =>
              dispatch({
                type: 'UPDATE_CURRENT_SET',
                payload: { field, value },
              })
            }
            onSubmit={handleSubmit}
            submitLabel={submitLabel}
          />

          <CompletedSetList sets={currentExerciseLog.completedSets} />
        </div>
      </div>

      <div className="inline-actions">
        <button className="ghost-button" onClick={onExitToHome} type="button">
          返回首页，稍后继续
        </button>
      </div>

      <ExerciseSupportDrawer
        activeTab={activeSupportTab}
        canReplaceExercise={canReplaceExercise}
        exercise={currentExercise}
        isOpen={isSupportDrawerOpen}
        onClose={() => setIsSupportDrawerOpen(false)}
        onReplaceExercise={handleReplaceExercise}
        onTabChange={setActiveSupportTab}
        userSetup={userSetup}
      />
    </section>
  )
}
