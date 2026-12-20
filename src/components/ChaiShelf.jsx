// A little wooden shelf with one chai cup per finished session today.

export function Cup() {
  return (
    <svg viewBox="0 0 40 44" className="cup__svg" aria-hidden="true">
      <path className="cup__steam" d="M15 10c-3-3 3-5 0-8M23 10c-3-3 3-5 0-8" />
      <path className="cup__body" d="M6 16h24v14a10 10 0 0 1-10 10h-4A10 10 0 0 1 6 30z" />
      <path className="cup__handle" d="M30 20h3a5 5 0 0 1 0 10h-3" />
      <circle className="cup__paw" cx="18" cy="29" r="3" />
      <circle className="cup__paw" cx="13.5" cy="24" r="1.4" />
      <circle className="cup__paw" cx="18" cy="22.5" r="1.4" />
      <circle className="cup__paw" cx="22.5" cy="24" r="1.4" />
    </svg>
  )
}

function formatTotal(min) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function timeOf(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export default function ChaiShelf({ cups, totalMinutes }) {
  return (
    <section className="shelf" aria-label="Today's chai shelf">
      <p className="shelf__title">
        Today’s chai shelf
        {cups.length > 0 && (
          <span>
            {' '}
            · {cups.length} {cups.length === 1 ? 'session' : 'sessions'} ·{' '}
            {formatTotal(totalMinutes)}
          </span>
        )}
      </p>

      <ul className="shelf__cups">
        {cups.length === 0 && (
          <li className="shelf__empty">Finish a session to brew your first cup</li>
        )}
        {cups.map((cup) => (
          <li
            key={cup.id}
            className="cup"
            title={`${cup.task} · ${cup.minutes} min · ${timeOf(cup.finishedAt)}`}
          >
            <Cup />
            <span className="visually-hidden">
              {cup.task}, {cup.minutes} minutes, finished at {timeOf(cup.finishedAt)}
            </span>
          </li>
        ))}
      </ul>

      <div className="shelf__plank" aria-hidden="true" />
    </section>
  )
}
