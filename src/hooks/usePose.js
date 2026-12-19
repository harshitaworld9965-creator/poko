import { useEffect, useRef, useState } from 'react'
import { POSES, SURPRISES, SURPRISE_MOODS } from '../components/pokoPoses'

// Decides WHICH picture of the current mood Poko shows.
// - When the mood changes, start with that mood's main picture.
// - Every 1–2.5 minutes, drift to a different picture of the same mood.
// - Sometimes (about 1 in 6), do a short surprise instead, then carry on.
//
// `energy` sets how often he changes:
//   calm    → every 1–2.5 minutes
//   lively  → every 15–30 seconds
//   playful → every 5–8 seconds (he never sits still!)

export const ENERGY = {
  calm: [60000, 150000],
  lively: [15000, 30000],
  playful: [5000, 8000],
}

const rand = (a, b) => a + Math.random() * (b - a)

export function usePose(mood, onSurprise, energy = 'calm') {
  const [min, max] = ENERGY[energy] ?? ENERGY.calm
  const gap = () => rand(min, max)

  const [pose, setPose] = useState({ mood, index: 0, surprise: null })

  const onSurpriseRef = useRef(onSurprise)
  useEffect(() => {
    onSurpriseRef.current = onSurprise
  })

  useEffect(() => {
    setPose({ mood, index: 0, surprise: null })

    const count = POSES[mood].length
    const canSurprise = SURPRISE_MOODS.includes(mood)
    if (count < 2 && !canSurprise) return

    let timer
    const scheduleNext = () => {
      timer = setTimeout(step, gap())
    }

    const step = () => {
      // nobody's watching: don't waste a surprise
      if (document.hidden) return scheduleNext()

      if (canSurprise && Math.random() < 0.18) {
        const s = SURPRISES[Math.floor(Math.random() * SURPRISES.length)]
        setPose((p) => ({ ...p, surprise: s.key }))
        onSurpriseRef.current?.(s.key)
        timer = setTimeout(() => {
          setPose((p) => ({ ...p, surprise: null }))
          scheduleNext()
        }, s.duration)
        return
      }

      // a different picture from the same mood (never the same one twice)
      setPose((p) => {
        if (count < 2) return p
        let next = p.index
        while (next === p.index) next = Math.floor(Math.random() * count)
        return { ...p, index: next }
      })
      scheduleNext()
    }

    scheduleNext()
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, energy])

  // right after a mood change, before the reset lands, use the main picture
  if (pose.mood !== mood) return POSES[mood][0]
  if (pose.surprise) return SURPRISES.find((s) => s.key === pose.surprise)
  return POSES[mood][pose.index] ?? POSES[mood][0]
}
