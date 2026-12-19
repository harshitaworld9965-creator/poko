// Cozy background sounds, made entirely from noise + filters.
// No audio files: everything is generated in the browser.
//
// Each sound = a steady "bed" (looping filtered noise)
//            + little random "events" (raindrops, crackles, cup clinks).
// Events are scheduled a couple of seconds ahead on the audio clock,
// so they keep playing smoothly even when the tab is in the background.

import { getCtx, unlockAudio } from './audio'

let master = null
let current = null // { stop() }
let noiseCache = {}

function noiseBuffer(ctx, type) {
  if (noiseCache[type]) return noiseCache[type]
  const length = ctx.sampleRate * 4
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    if (type === 'brown') {
      // brown noise = smoothed white noise → deep, soft rumble
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    } else {
      data[i] = white
    }
  }
  noiseCache[type] = buffer
  return buffer
}

function loopNoise(ctx, type, dest, { filter = 'lowpass', freq = 1000, q = 0.7, gain = 0.5 }) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, type)
  src.loop = true
  const f = ctx.createBiquadFilter()
  f.type = filter
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(dest)
  src.start()
  return { src, gain: g }
}

// a very short burst of noise (raindrop / crackle)
function burst(ctx, dest, t, { dur, freq, filter = 'bandpass', q = 1, peak }) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 'white')
  const f = ctx.createBiquadFilter()
  f.type = filter
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(dest)
  src.start(t, Math.random() * 3)
  src.stop(t + dur + 0.05)
}

// a soft "ting" of a spoon on a cup
function clink(ctx, dest, t) {
  const freq = 2400 + Math.random() * 1400
  ;[0, 0.09].forEach((offset, i) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.value = freq * (i ? 1.07 : 1)
    g.gain.setValueAtTime(0.0001, t + offset)
    g.gain.exponentialRampToValueAtTime(0.035, t + offset + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.5)
    osc.connect(g).connect(dest)
    osc.start(t + offset)
    osc.stop(t + offset + 0.55)
  })
}

// slow wobble on a gain, so beds feel alive
function lfo(ctx, param, { rate, depth }) {
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.frequency.value = rate
  g.gain.value = depth
  osc.connect(g).connect(param)
  osc.start()
  return osc
}

// Calls `event(time)` at random intervals, scheduled ahead of time.
function scheduler(ctx, nextGap, event) {
  let next = ctx.currentTime + 0.1
  const id = setInterval(() => {
    while (next < ctx.currentTime + 2.5) {
      event(next)
      next += nextGap()
    }
  }, 400)
  return () => clearInterval(id)
}

const rand = (a, b) => a + Math.random() * (b - a)

const SOUNDS = {
  rain(ctx, out) {
    const hiss = loopNoise(ctx, 'white', out, { filter: 'bandpass', freq: 2500, q: 0.4, gain: 0.12 })
    const rumble = loopNoise(ctx, 'brown', out, { filter: 'lowpass', freq: 500, gain: 0.5 })
    const wobble = lfo(ctx, hiss.gain.gain, { rate: 0.07, depth: 0.03 })
    const stopDrops = scheduler(
      ctx,
      () => rand(0.02, 0.12),
      (t) =>
        burst(ctx, out, t, {
          dur: rand(0.015, 0.04),
          freq: rand(1800, 6000),
          q: 2,
          peak: rand(0.01, 0.06),
        })
    )
    return [hiss.src, rumble.src, wobble, stopDrops]
  },

  cafe(ctx, out) {
    const room = loopNoise(ctx, 'brown', out, { filter: 'lowpass', freq: 380, gain: 0.55 })
    const murmur = loopNoise(ctx, 'white', out, { filter: 'bandpass', freq: 600, q: 1.2, gain: 0.035 })
    const wobble1 = lfo(ctx, murmur.gain.gain, { rate: 0.23, depth: 0.018 })
    const wobble2 = lfo(ctx, room.gain.gain, { rate: 0.05, depth: 0.12 })
    const stopClinks = scheduler(ctx, () => rand(3, 9), (t) => clink(ctx, out, t))
    return [room.src, murmur.src, wobble1, wobble2, stopClinks]
  },

  fire(ctx, out) {
    const roar = loopNoise(ctx, 'brown', out, { filter: 'lowpass', freq: 260, gain: 0.7 })
    const wobble = lfo(ctx, roar.gain.gain, { rate: 0.13, depth: 0.2 })
    const stopCrackle = scheduler(
      ctx,
      () => (Math.random() < 0.15 ? rand(0.4, 1.2) : rand(0.03, 0.25)),
      (t) => {
        const big = Math.random() < 0.08
        burst(ctx, out, t, {
          dur: big ? rand(0.04, 0.08) : rand(0.004, 0.015),
          freq: big ? rand(900, 1600) : rand(2000, 5000),
          filter: big ? 'bandpass' : 'highpass',
          q: big ? 1.5 : 0.7,
          peak: big ? rand(0.12, 0.22) : rand(0.02, 0.09),
        })
      }
    )
    return [roar.src, wobble, stopCrackle]
  },
}

export function playAmbient(name, volume = 0.5) {
  const ctx = unlockAudio()
  if (!ctx) return
  stopAmbient()
  if (!SOUNDS[name]) return

  if (!master) {
    master = ctx.createGain()
    master.connect(ctx.destination)
  }
  master.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.1)

  // each sound gets its own bus so it can fade in/out on its own
  const bus = ctx.createGain()
  bus.gain.setValueAtTime(0, ctx.currentTime)
  bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2)
  bus.connect(master)
  const parts = SOUNDS[name](ctx, bus)

  current = {
    stop() {
      const t = getCtx().currentTime
      bus.gain.setValueAtTime(bus.gain.value, t)
      bus.gain.linearRampToValueAtTime(0, t + 0.6)
      setTimeout(() => {
        parts.forEach((p) => (typeof p === 'function' ? p() : p.stop()))
        bus.disconnect()
      }, 700)
    },
  }
}

export function stopAmbient() {
  if (current) {
    current.stop()
    current = null
  }
}

export function setAmbientVolume(volume) {
  const ctx = getCtx()
  if (!ctx || !master) return
  master.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.1)
}
