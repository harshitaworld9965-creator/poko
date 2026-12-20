import { useState } from 'react'

// The "what are we doing?" card shown before each session.
// Minutes are typed by hand (custom length), and the last
// values you used are remembered by App.

function clamp(n, min, max) {
  if (Number.isNaN(n)) return min
  return Math.min(max, Math.max(min, n))
}

export default function SessionSetup({ defaults, onStart, buddyName = 'Poko' }) {
  const [task, setTask] = useState(defaults.task ?? '')
  const [focusMin, setFocusMin] = useState(String(defaults.focusMin ?? 25))
  const [breakMin, setBreakMin] = useState(String(defaults.breakMin ?? 5))

  function handleSubmit(e) {
    e.preventDefault()
    onStart({
      task: task.trim(),
      focusMin: clamp(parseInt(focusMin, 10), 1, 240),
      breakMin: clamp(parseInt(breakMin, 10), 1, 60),
    })
  }

  return (
    <form className="card setup" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field__label">What are you working on?</span>
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="e.g. finish the README, chapter 3 notes…"
          maxLength={80}
        />
      </label>

      <div className="setup__row">
        <label className="field">
          <span className="field__label">Focus</span>
          <span className="field__minutes">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="240"
              value={focusMin}
              onChange={(e) => setFocusMin(e.target.value)}
            />
            <span>min</span>
          </span>
        </label>

        <label className="field">
          <span className="field__label">Chai break</span>
          <span className="field__minutes">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="60"
              value={breakMin}
              onChange={(e) => setBreakMin(e.target.value)}
            />
            <span>min</span>
          </span>
        </label>
      </div>

      <button type="submit" className="btn btn--primary">
        Start focusing with {buddyName}
      </button>
    </form>
  )
}
