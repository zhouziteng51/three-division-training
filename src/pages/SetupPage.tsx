import { useState } from 'react'
import { equipmentOptions } from '../data/setup'
import type {
  EquipmentId,
  TrainingDay,
  TrainingDayId,
  UserSetup,
} from '../types/training'

type SetupPageProps = {
  initialEquipment: EquipmentId[]
  initialSelectedDayId: TrainingDayId
  onBack: () => void
  onSubmit: (setup: UserSetup, selectedDayId: TrainingDayId) => void
  trainingDays: Record<TrainingDayId, TrainingDay>
}

export function SetupPage({
  initialEquipment,
  initialSelectedDayId,
  onBack,
  onSubmit,
  trainingDays,
}: SetupPageProps) {
  const [selectedDayId, setSelectedDayId] =
    useState<TrainingDayId>(initialSelectedDayId)
  const [selectedEquipment, setSelectedEquipment] =
    useState<EquipmentId[]>(initialEquipment)

  const toggleEquipment = (equipmentId: EquipmentId) => {
    setSelectedEquipment((current) =>
      current.includes(equipmentId)
        ? current.filter((item) => item !== equipmentId)
        : [...current, equipmentId],
    )
  }

  const handleSubmit = () => {
    onSubmit(
      {
        availableEquipment: equipmentOptions.filter((equipment) =>
          selectedEquipment.includes(equipment.id),
        ),
      },
      selectedDayId,
    )
  }

  return (
    <section className="setup-layout">
      <div className="hero-panel">
        <p className="eyebrow">Quick Setup</p>
        <h1>30 秒把今天训练前的事定好</h1>
        <p className="hero-copy">
          第一版只问两件事：你现在能用到哪些器械，以及你今天想练 Day 1、Day 2
          还是 Day 3。
        </p>
      </div>

      <section className="panel">
        <div className="card-head">
          <p className="section-kicker">Step 1</p>
          <h2>勾选你现在有的器械</h2>
        </div>

        <div className="chip-grid">
          {equipmentOptions.map((equipment) => {
            const active = selectedEquipment.includes(equipment.id)

            return (
              <button
                className={active ? 'chip-button is-active' : 'chip-button'}
                key={equipment.id}
                onClick={() => toggleEquipment(equipment.id)}
                type="button"
              >
                {equipment.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="panel">
        <div className="card-head">
          <p className="section-kicker">Step 2</p>
          <h2>今天想练哪天</h2>
        </div>

        <div className="day-choice-grid">
          {(Object.keys(trainingDays) as TrainingDayId[]).map((dayId) => {
            const day = trainingDays[dayId]
            const isDisabled = day.availability !== 'active'
            const isActive = selectedDayId === dayId && !isDisabled

            return (
              <button
                className={isActive ? 'choice-card is-active' : 'choice-card'}
                disabled={isDisabled}
                key={day.id}
                onClick={() => setSelectedDayId(day.id)}
                type="button"
              >
                <span className="day-id">{day.id.toUpperCase()}</span>
                <strong>{day.title}</strong>
                <span className="summary-copy">
                  {isDisabled ? day.comingSoonNote ?? '资料待入库' : day.description}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="inline-actions">
        <button className="ghost-button" onClick={onBack} type="button">
          返回首页
        </button>
        <button className="primary-button" onClick={handleSubmit} type="button">
          保存并开始训练
        </button>
      </div>
    </section>
  )
}
