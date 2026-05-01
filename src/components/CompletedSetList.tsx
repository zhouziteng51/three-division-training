import type { SetLog } from '../types/training'

type CompletedSetListProps = {
  sets: SetLog[]
}

export function CompletedSetList({ sets }: CompletedSetListProps) {
  return (
    <section className="panel">
      <div className="card-head">
        <p className="section-kicker">Completed Sets</p>
        <h2>已完成组</h2>
      </div>

      {sets.length === 0 ? (
        <p className="empty-state">还没开始记录，先把第 1 组做出来。</p>
      ) : (
        <ul className="completed-set-list">
          {sets.map((set) => (
            <li className="completed-set-item" key={set.setIndex}>
              <div>
                <span className="set-name">第 {set.setIndex} 组</span>
              </div>
              <div className="set-values">
                {set.weight} kg x {set.reps} 次 / RPE {set.rpe}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
