import { useEffect, useState } from 'react'
import { load, save, todayKey } from '../lib/storage'

// Today's finished focus sessions, one chai cup each.
// Stored per day, so the shelf starts empty every morning,
// and older days stay saved for the History screen.

export function useChaiShelf() {
  const [day, setDay] = useState(todayKey)
  const [cups, setCups] = useState(() => load(`poko-shelf-${todayKey()}`, []))

  // roll over to a fresh shelf after midnight
  useEffect(() => {
    const id = setInterval(() => {
      const now = todayKey()
      if (now !== day) {
        setDay(now)
        setCups(load(`poko-shelf-${now}`, []))
      }
    }, 60 * 1000)
    return () => clearInterval(id)
  }, [day])

  function addCup({ task, minutes, buddy }) {
    // build and save the cup first, then show it
    const now = Date.now()
    const cup = { id: now, task: task || 'Focus time', minutes, finishedAt: now, buddy }
    const key = `poko-shelf-${todayKey()}`
    const next = [...load(key, []), cup]
    save(key, next)
    setDay(todayKey())
    setCups(next)
  }

  // re-read today's cups (e.g. after restoring a backup)
  function reload() {
    setCups(load(`poko-shelf-${todayKey()}`, []))
  }

  const totalMinutes = cups.reduce((sum, c) => sum + c.minutes, 0)

  return { cups, addCup, totalMinutes, reload }
}
