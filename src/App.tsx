import { useEffect, useState } from 'react'
import './App.css'
import { trainingDays } from './data/program'
import { useWorkoutReducer } from './hooks/useWorkoutReducer'
import { appStorage } from './lib/storage/appStorage'
import { HistoryDetailPage } from './pages/HistoryDetailPage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { SetupPage } from './pages/SetupPage'
import { TrainingFlowPage } from './pages/TrainingFlowPage'
import { WorkoutCompletePage } from './pages/WorkoutCompletePage'
import type { TrainingDayId, UserSetup, WorkoutLog } from './types/training'
import { getPreviousWorkoutForEntry } from './utils/workoutInsights'

type AppView = 'history' | 'history-detail' | 'home' | 'setup' | 'training'

const persistedWorkout = appStorage.getCurrentWorkout()

function App() {
  const [state, dispatch] = useWorkoutReducer(
    persistedWorkout ?? undefined,
  )
  const [view, setView] = useState<AppView>('home')
  const [userSetup, setUserSetup] = useState<UserSetup | null>(() =>
    appStorage.getUserSetup(),
  )
  const [pendingDayId, setPendingDayId] = useState<TrainingDayId>('day1')
  const [history, setHistory] = useState<WorkoutLog[]>(() =>
    appStorage.getWorkoutHistory(),
  )
  const [lastCompletedWorkout, setLastCompletedWorkout] = useState<WorkoutLog | null>(null)
  const [lastCompletedComparison, setLastCompletedComparison] =
    useState<WorkoutLog | null>(null)
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null)

  const recentWorkout = history[0] ?? null
  const selectedWorkout =
    history.find((workout) => workout.id === selectedWorkoutId) ?? null
  const selectedWorkoutComparison = selectedWorkout
    ? getPreviousWorkoutForEntry(history, selectedWorkout.id)
    : null

  useEffect(() => {
    if (!userSetup) {
      return
    }

    appStorage.setUserSetup(userSetup)
  }, [userSetup])

  useEffect(() => {
    appStorage.setWorkoutHistory(history)
  }, [history])

  useEffect(() => {
    if (state.status === 'in_progress' && state.day) {
      appStorage.setCurrentWorkout(state)
      return
    }

    appStorage.clearCurrentWorkout()
  }, [state])

  const startWorkout = (dayId: TrainingDayId) => {
    const day = trainingDays[dayId]

    if (day.availability !== 'active') {
      return
    }

    dispatch({ type: 'START_WORKOUT', payload: { day } })
    setView('training')
  }

  const handleCompleteWorkout = (workout: Omit<WorkoutLog, 'completedAt' | 'id'>) => {
    const completedWorkout = {
      ...workout,
      completedAt: new Date().toISOString(),
      id: `workout-${Date.now()}`,
    }
    const previousSameDay =
      history.find((entry) => entry.dayId === completedWorkout.dayId) ?? null

    setLastCompletedWorkout(completedWorkout)
    setLastCompletedComparison(previousSameDay)
    setHistory((current) => [completedWorkout, ...current])
  }

  const handleSelectDay = (dayId: TrainingDayId) => {
    if (trainingDays[dayId].availability !== 'active') {
      return
    }

    if (!userSetup) {
      setPendingDayId(dayId)
      setView('setup')
      return
    }

    startWorkout(dayId)
  }

  const handleSetupComplete = (
    nextSetup: UserSetup,
    selectedDayId: TrainingDayId,
  ) => {
    setUserSetup(nextSetup)
    startWorkout(selectedDayId)
  }

  const handleExitWorkout = () => {
    setView('home')
  }

  const handleContinueWorkout = () => {
    setView('training')
  }

  const handleDiscardWorkout = () => {
    dispatch({ type: 'RESET_WORKOUT' })
    setView('home')
  }

  const handleResetSetup = () => {
    setPendingDayId('day1')
    setView('setup')
  }

  const handleReturnHomeFromComplete = () => {
    dispatch({ type: 'RESET_WORKOUT' })
    setView('home')
  }

  const handleViewHistory = () => {
    setView('history')
  }

  const handleViewHistoryFromComplete = () => {
    dispatch({ type: 'RESET_WORKOUT' })
    setView('history')
  }

  const handleOpenHistoryDetail = (workoutId: string) => {
    setSelectedWorkoutId(workoutId)
    setView('history-detail')
  }

  const handleCloseHistoryDetail = () => {
    setView('history')
  }

  if (state.status === 'completed' && state.day) {
    return (
      <div className="app-shell">
        <main className="app-frame">
          <WorkoutCompletePage
            currentWorkout={lastCompletedWorkout}
            onReset={handleReturnHomeFromComplete}
            onViewHistory={handleViewHistoryFromComplete}
            previousWorkout={lastCompletedComparison}
            state={state}
          />
        </main>
      </div>
    )
  }

  if (view === 'setup') {
    return (
      <div className="app-shell">
        <main className="app-frame">
          <SetupPage
            initialEquipment={
              userSetup?.availableEquipment.map((equipment) => equipment.id) ?? []
            }
            initialSelectedDayId={pendingDayId}
            onBack={() => setView('home')}
            onSubmit={handleSetupComplete}
            trainingDays={trainingDays}
          />
        </main>
      </div>
    )
  }

  if (view === 'training' && state.status === 'in_progress') {
    return (
      <div className="app-shell">
        <main className="app-frame">
          <TrainingFlowPage
            dispatch={dispatch}
            onCompleteWorkout={handleCompleteWorkout}
            onExitToHome={handleExitWorkout}
            state={state}
            userSetup={userSetup}
          />
        </main>
      </div>
    )
  }

  if (view === 'history-detail' && selectedWorkout) {
    return (
      <div className="app-shell">
        <main className="app-frame">
          <HistoryDetailPage
            onBack={handleCloseHistoryDetail}
            previousWorkout={selectedWorkoutComparison}
            workout={selectedWorkout}
          />
        </main>
      </div>
    )
  }

  if (view === 'history') {
    return (
      <div className="app-shell">
        <main className="app-frame">
          <HistoryPage
            history={history}
            onBack={() => setView('home')}
            onOpenWorkout={handleOpenHistoryDetail}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <main className="app-frame">
        <HomePage
          currentWorkout={state.status === 'in_progress' ? state : null}
          onContinueWorkout={handleContinueWorkout}
          onDiscardWorkout={handleDiscardWorkout}
          onResetSetup={handleResetSetup}
          onSelectDay={handleSelectDay}
          onViewHistory={handleViewHistory}
          recentWorkout={recentWorkout}
          trainingDays={trainingDays}
          userSetup={userSetup}
        />
      </main>
    </div>
  )
}

export default App
