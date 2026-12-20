import { useEffect, useRef, useState } from 'react'
import { PICS, POOLS } from '../components/pokoPoses'

// Decides WHICH picture Poko shows right now.
// - When the mood changes, start with that mood's main picture.
// - Then shuffle through every picture in that mood's pool, like a deck
//   of cards: each one shows up once before any repeats.
// - "Brief" pictures (bamboo, sneeze, stretch) come with a line and
//   only last a few seconds.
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

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function usePose(mood, onSurprise, energy = 'calm') {
  const pool = POOLS[mood] ?? POOLS.idle
  const [state, setState] = useState({ mood, key: pool[0] })

  const onSurpriseRef = useRef(onSurprise)
  useEffect(() => {
    onSurpriseRef.current = onSurprise
  })

  useEffect(() => {
    const [min, max] = ENERGY[energy] ?? ENERGY.calm
    let current = pool[0]
    let deck = []
    let timer

    setState({ mood, key: current })
    if (pool.length < 2) return

    const draw = () => {
      if (deck.length === 0) {
        deck = shuffle(pool)
        // never show the same picture twice in a row
        if (deck[deck.length - 1] === current) deck.unshift(deck.pop())
      }
      return deck.pop()
    }

    const step = () => {
      // nobody's watching: wait, don't use up the deck
      if (document.hidden) {
        timer = setTimeout(step, rand(min, max))
        return
      }
      current = draw()
      setState({ mood, key: current })

      const brief = PICS[current].brief
      if (brief) onSurpriseRef.current?.(current)
      timer = setTimeout(step, brief ? Math.min(brief, max) : rand(min, max))
    }

    timer = setTimeout(step, rand(min, max))
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, energy])

  // right after a mood change, before the effect runs, use the main picture
  const key = state.mood === mood ? state.key : pool[0]
  return { key, ...PICS[key] }
}
