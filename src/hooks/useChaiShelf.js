import { useEffect, useState } from 'react'
import { load, save, todayKey } from '../lib/storage'

// Today's finished focus sessions, one chai cup each.
// Stored per day, so the shelf starts empty every morning.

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

  function addCup({ task, minutes }) {
    setCups((prev) => {
      const next = [
        ...prev,
        { id: Date.now(), task: task || 'Focus time', minutes, finishedAt: Date.now() },
      ]
      save(`poko-shelf-${day}`, next)
      return next
    })
  }

  const totalMinutes = cups.reduce((sum, c) => sum + c.minutes, 0)

  return { cups, addCup, totalMinutes }
}
