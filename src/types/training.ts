export type TrainingDayId = 'day1' | 'day2' | 'day3'
export type TrainingDayAvailability = 'active' | 'coming_soon'

export type EquipmentId =
  | 'barbell'
  | 'bench'
  | 'cable'
  | 'dip-station'
  | 'dumbbell'
  | 'machine'
  | 'roman-chair'

export type EquipmentOption = {
  id: EquipmentId
  label: string
}

export type AlternativeRecommendationLevel = 'optional' | 'strong'
export type AlternativeUseCase =
  | 'beginner-stability'
  | 'discomfort'
  | 'gym-crowded'
  | 'missing-equipment'

export type GlossaryTermId = 'rest' | 'rm' | 'rpe' | 'tempo'

export type GlossaryTerm = {
  definition: string
  id: GlossaryTermId
  label: string
  shortLabel: string
}

export type ExerciseMedia = {
  durationLabel: string
  id: string
  kind: 'errors' | 'glossary' | 'walkthrough'
  title: string
  url: string
}

export type ExerciseInlineHint = {
  glossaryTermIds: GlossaryTermId[]
  id: string
  label: string
  text: string
}

export type ExerciseAlternative = {
  commonMistakes: string[]
  cues: string[]
  id: string
  inlineHints: ExerciseInlineHint[]
  mediaItems: ExerciseMedia[]
  name: string
  reason: string
  recommendationLevel: AlternativeRecommendationLevel
  recommendedForBeginners?: boolean
  recommendedWhenMissing: EquipmentId[]
  reps: string
  requiredEquipment: EquipmentId[]
  restSeconds: number
  sets: number
  useCases: AlternativeUseCase[]
}

export type ExerciseBlock = {
  alternativeOptions: ExerciseAlternative[]
  commonMistakes: string[]
  cues: string[]
  id: string
  inlineHints: ExerciseInlineHint[]
  mediaItems: ExerciseMedia[]
  name: string
  reps: string
  requiredEquipment: EquipmentId[]
  restSeconds: number
  sets: number
}

export type WarmupStep = {
  cue: string
  description: string
  id: string
  targetLabel: string
  title: string
}

export type WarmupRoutine = {
  intro: string
  steps: WarmupStep[]
  title: string
}

export type TrainingDay = {
  availability: TrainingDayAvailability
  comingSoonNote?: string
  description: string
  exercises: ExerciseBlock[]
  id: TrainingDayId
  muscleGroups: string[]
  title: string
  warmupRoutine: WarmupRoutine
}

export type UserSetup = {
  availableEquipment: EquipmentOption[]
}

export type DraftSet = {
  reps: number | ''
  rpe: number | ''
  weight: number | ''
}

export type SetLog = DraftSet & {
  setIndex: number
}

export type ExerciseLog = {
  completedSets: SetLog[]
  exerciseId: string
  exerciseName: string
}

export type RecentWorkoutSummary = {
  completedAt: string
  dayId: TrainingDayId
  exerciseCount: number
  setCount: number
  title: string
}

export type WorkoutLog = RecentWorkoutSummary & {
  exerciseLogs: ExerciseLog[]
  id: string
}

export type WorkoutStatus = 'idle' | 'in_progress' | 'completed'
export type WorkoutPhase = 'training' | 'warmup'

export type WorkoutState = {
  currentSetIndex: number
  day: TrainingDay | null
  draftSet: DraftSet
  exerciseIndex: number
  exerciseLogs: ExerciseLog[]
  phase: WorkoutPhase
  status: WorkoutStatus
  warmupStepIndex: number
}

export type WorkoutAction =
  | { type: 'COMPLETE_WARMUP_STEP' }
  | { type: 'FINISH_WORKOUT' }
  | { type: 'NEXT_EXERCISE' }
  | { type: 'NEXT_SET' }
  | { type: 'RESET_WORKOUT' }
  | {
      type: 'REPLACE_CURRENT_EXERCISE'
      payload: {
        exercise: ExerciseBlock
      }
    }
  | { type: 'SAVE_SET' }
  | { type: 'START_WORKOUT'; payload: { day: TrainingDay } }
  | {
      type: 'UPDATE_CURRENT_SET'
      payload: {
        field: keyof DraftSet
        value: number | ''
      }
    }
