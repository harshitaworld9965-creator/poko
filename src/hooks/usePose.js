import { useEffect, useRef, useState } from 'react'
import {
  BRIEF,
  FRIEND_CHANCE,
  FRIEND_MOODS,
  FRIEND_TIME,
  friendsFor,
  poolFor,
} from '../components/buddies'

// Decides WHICH picture the buddy shows right now.
// - When the mood (or buddy) changes, start with that mood's main picture.
// - Then shuffle through every picture in that mood's pool, like a deck
//   of cards: each one shows up once before any repeats.
// - Quick moments (snack, sneeze, stretch) come with a line and are short.
// - Once in a while a friend drops by for a few seconds.
//
// `energy` sets how often the buddy changes:
//   calm    → every 1–2.5 minutes
//   lively  → every 15–30 seconds
//   playful → every 5–8 seconds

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

export function usePose(buddy, mood, onMoment, energy = 'calm') {
  const pool = poolFor(buddy, mood)
  const [state, setState] = useState({ id: buddy.id, mood, key: pool[0] })

  const onMomentRef = useRef(onMoment)
  useEffect(() => {
    onMomentRef.current = onMoment
  })

  useEffect(() => {
    const [min, max] = ENERGY[energy] ?? ENERGY.calm
    const friends = FRIEND_MOODS.includes(mood) ? friendsFor(buddy) : []
    let current = pool[0]
    let deck = []
    let timer

    setState({ id: buddy.id, mood, key: current })
    if (pool.length < 2 && friends.length === 0) return

    const draw = () => {
      if (deck.length === 0) {
        deck = shuffle(pool)
        // never show the same picture twice in a row
        if (deck.length > 1 && deck[deck.length - 1] === current) deck.unshift(deck.pop())
      }
      return deck.pop()
    }

    const show = (key, holdMs) => {
      current = key
      setState({ id: buddy.id, mood, key })
      timer = setTimeout(step, holdMs)
    }

    const step = () => {
      // nobody's watching: wait, don't use up the deck
      if (document.hidden) {
        timer = setTimeout(step, rand(min, max))
        return
      }

      // a friend visits (rarely)
      if (friends.length && Math.random() < FRIEND_CHANCE) {
        const options = friends.filter((f) => f !== current)
        const friend = options[Math.floor(Math.random() * options.length)]
        onMomentRef.current?.(friend)
        return show(friend, Math.max(FRIEND_TIME, min))
      }

      const key = draw()
      const brief = BRIEF[key]
      if (brief) onMomentRef.current?.(key)
      show(key, brief ? Math.min(brief, max) : rand(min, max))
    }

    timer = setTimeout(step, rand(min, max))
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buddy.id, mood, energy])

  // right after a change, before the effect runs, use the main picture
  const fresh = state.id === buddy.id && state.mood === mood
  return fresh ? state.key : pool[0]
}
