// One shared AudioContext for chimes and ambient sounds.
// Browsers only allow audio after a tap/click, so call
// unlockAudio() from a click handler before playing anything.

let ctx = null

export function getCtx() {
  return ctx
}

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
