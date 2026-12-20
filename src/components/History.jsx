import { useEffect, useRef, useState } from 'react'
import { BUDDIES } from './buddies'
import { downloadBackup, listDays, restoreBackup } from '../lib/history'
import { todayKey } from '../lib/storage'
import { Cup } from './ChaiShelf'

// A sheet that slides over the app showing every focus session saved
// on this device, grouped by day, plus backup / restore.

function formatMinutes(min) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function dayLabel(day) {
  const today = todayKey()
  const d = new Date(`${day}T00:00:00`)
  const y = new Date()
  y.setDate(y.getDate() - 1)
  const pad = (n) => String(n).padStart(2, '0')
  const yesterday = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`
  if (day === today) return 'Today'
  if (day === yesterday) return 'Yesterday'
  return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })
}

function timeOf(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const pad = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function History({ onClose, onRestored }) {
  const [days, setDays] = useState(listDays)
  const [open, setOpen] = useState(() => new Set([days[0]?.day]))
  const [message, setMessage] = useState('')
  const closeRef = useRef(null)
  const fileRef = useRef(null)

  // focus the close button when opening; Esc closes
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const weekStart = daysAgo(6)
  const week = days.filter((d) => d.day >= weekStart)
  const weekMinutes = week.reduce((s, d) => s + d.cups.reduce((a, c) => a + c.minutes, 0), 0)
  const weekSessions = week.reduce((s, d) => s + d.cups.length, 0)
  const allSessions = days.reduce((s, d) => s + d.cups.length, 0)
  const allMinutes = days.reduce((s, d) => s + d.cups.reduce((a, c) => a + c.minutes, 0), 0)

  function toggle(day) {
    setOpen((prev) => {
      const next = new Set(prev)
      next.has(day) ? next.delete(day) : next.add(day)
      return next
    })
  }

  async function handleRestore(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const added = restoreBackup(await file.text())
      setDays(listDays())
      onRestored?.()
      setMessage(
        added === 0
          ? 'Everything in that backup is already here ✨'
          : `Restored ${added} ${added === 1 ? 'session' : 'sessions'} ☕`
      )
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="history-backdrop" onClick={onClose}>
      <section
        className="history card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="history__head">
          <h2 id="history-title" className="history__title">
            Focus history
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close history"
          >
            ✕
          </button>
        </header>

        <div className="history__stats">
          <div className="stat">
            <span className="stat__value">{formatMinutes(weekMinutes)}</span>
            <span className="stat__label">
              last 7 days · {weekSessions} {weekSessions === 1 ? 'session' : 'sessions'}
            </span>
          </div>
          <div className="stat">
            <span className="stat__value">{allSessions}</span>
            <span className="stat__label">cups all time · {formatMinutes(allMinutes)}</span>
          </div>
        </div>

        <div className="history__list">
          {days.length === 0 && (
            <p className="history__empty">
              No sessions yet. Finish one and it’ll show up here ☕
            </p>
          )}

          {days.map(({ day, cups }) => {
            const minutes = cups.reduce((a, c) => a + c.minutes, 0)
            const isOpen = open.has(day)
            return (
              <div key={day} className="day">
                <button
                  type="button"
                  className="day__head"
                  aria-expanded={isOpen}
                  onClick={() => toggle(day)}
                >
                  <span className="day__name">{dayLabel(day)}</span>
                  <span className="day__cups" aria-hidden="true">
                    {cups.slice(0, 8).map((c) => (
                      <span key={c.id} className="day__cup">
                        <Cup />
                      </span>
                    ))}
                    {cups.length > 8 && <span className="day__more">+{cups.length - 8}</span>}
                  </span>
                  <span className="day__total">
                    {cups.length} · {formatMinutes(minutes)}
                  </span>
                  <span className={`day__chevron ${isOpen ? 'day__chevron--open' : ''}`} aria-hidden="true">
                    ›
                  </span>
                </button>

                {isOpen && (
                  <ul className="day__sessions">
                    {[...cups]
                      .sort((a, b) => b.finishedAt - a.finishedAt)
                      .map((c) => {
                        const b = BUDDIES[c.buddy]
                        return (
                          <li key={c.id} className="session">
                            <span className="session__time">{timeOf(c.finishedAt)}</span>
                            <span className="session__task">
                              {b && (
                                <span className="session__buddy" title={`with ${b.name}`}>
                                  {b.emoji}
                                </span>
                              )}
                              {c.task}
                            </span>
                            <span className="session__min">{formatMinutes(c.minutes)}</span>
                          </li>
                        )
                      })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>

        <footer className="history__backup">
          <p className="history__note">
            History is saved on this device only. Download a backup now and then so you never
            lose it. You can also restore it on another device.
          </p>
          <div className="panel__actions">
            <button type="button" className="btn" onClick={downloadBackup} disabled={days.length === 0}>
              ⬇️ Download backup
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
              ⬆️ Restore
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestore}
              hidden
            />
          </div>
          {message && (
            <p className="history__message" role="status">
              {message}
            </p>
          )}
        </footer>
      </section>
    </div>
  )
}
