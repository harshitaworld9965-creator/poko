// Soft chimes made with the Web Audio API — no sound files needed.
import { getCtx } from './audio'

export { unlockAudio } from './audio'

// 'focus' = rising three notes (you finished!)
// 'break' = falling three notes (break's over, gently)
export function playChime(kind = 'focus') {
  const ctx = getCtx()
  if (!ctx) return
  const notes =
    kind === 'focus' ? [659.25, 783.99, 1046.5] : [783.99, 659.25, 523.25]

  notes.forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.2
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 1.5)
  })
}
