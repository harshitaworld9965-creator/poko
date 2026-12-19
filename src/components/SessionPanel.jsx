import { formatTime } from '../hooks/useTimer'

// Shown during focus and break: the task, the countdown,
// a progress bar and the controls.

export default function SessionPanel({ phase, task, timer, onEnd }) {
  const isFocus = phase === 'focus'
  const paused = timer.status === 'paused'

  return (
    <section className="card panel" aria-label={isFocus ? 'Focus session' : 'Chai break'}>
      <p className="panel__label">
        {isFocus ? (task ? `Working on · ${task}` : 'Focus time') : 'Chai break ☕'}
      </p>

      <p className="panel__time" aria-live="off">
        {formatTime(timer.remaining)}
      </p>

      <div
        className={`progress ${isFocus ? '' : 'progress--break'}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(timer.progress * 100)}
      >
        <div className="progress__fill" style={{ width: `${timer.progress * 100}%` }} />
      </div>

      <div className="panel__actions">
        <button
          type="button"
          className="btn"
          onClick={paused ? timer.resume : timer.pause}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onEnd}>
          {isFocus ? 'Stop session' : 'End break'}
        </button>
      </div>
    </section>
  )
}
