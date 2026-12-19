import { useEffect, useRef, useState } from 'react'

// A countdown that stays accurate even in a background tab.
// Instead of subtracting 1 every second (which drifts when the
// browser throttles timers), we store the moment it should END
// and measure how far away that is on every tick.

export function useTimer({ onFinish }) {
  const [status, setStatus] = useState('idle') // idle | running | paused
  const [endsAt, setEndsAt] = useState(null)
  const [remaining, setRemaining] = useState(0)
  const [total, setTotal] = useState(0)

  // keep the latest onFinish without restarting the interval
  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  })

  useEffect(() => {
    if (status !== 'running' || endsAt === null) return

    const tick = () => {
      const left = endsAt - Date.now()
      if (left <= 0) {
        setRemaining(0)
        setEndsAt(null)
        setStatus('idle')
        onFinishRef.current?.()
      } else {
        setRemaining(left)
      }
    }

    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [status, endsAt])

  function start(minutes) {
    const ms = minutes * 60 * 1000
    setTotal(ms)
    setRemaining(ms)
    setEndsAt(Date.now() + ms)
    setStatus('running')
  }

  function pause() {
    if (status !== 'running') return
    setRemaining(Math.max(0, endsAt - Date.now()))
    setEndsAt(null)
    setStatus('paused')
  }

  function resume() {
    if (status !== 'paused') return
    setEndsAt(Date.now() + remaining)
    setStatus('running')
  }

  function stop() {
    setEndsAt(null)
    setRemaining(0)
    setStatus('idle')
  }

  const progress = total > 0 ? 1 - remaining / total : 0

  return { status, remaining, total, progress, start, pause, resume, stop }
}

export function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000)
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const pad = (n) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}
