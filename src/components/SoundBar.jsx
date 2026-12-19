import { useEffect, useState } from 'react'
import { playAmbient, stopAmbient, setAmbientVolume } from '../lib/ambient'
import { load, save } from '../lib/storage'

// Cozy background sounds: pick one (or Off) and set the volume.
// Your choice is remembered, but sound only starts after you tap,
// because browsers block audio that starts by itself.

const OPTIONS = [
  { id: 'off', label: 'Off', icon: '🔇' },
  { id: 'rain', label: 'Rain', icon: '🌧️' },
  { id: 'cafe', label: 'Café', icon: '☕' },
  { id: 'fire', label: 'Fireplace', icon: '🔥' },
]

export default function SoundBar() {
  const [sound, setSound] = useState('off') // what's playing right now
  const [volume, setVolume] = useState(() => load('poko-volume', 0.5))
  const lastChoice = load('poko-sound', 'off')

  function choose(id) {
    setSound(id)
    save('poko-sound', id)
    if (id === 'off') stopAmbient()
    else playAmbient(id, volume)
  }

  function changeVolume(e) {
    const v = Number(e.target.value)
    setVolume(v)
    save('poko-volume', v)
    setAmbientVolume(v)
  }

  // stop sounds if this component ever unmounts
  useEffect(() => () => stopAmbient(), [])

  return (
    <section className="soundbar card" aria-label="Background sounds">
      <div className="soundbar__options" role="radiogroup" aria-label="Background sound">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={sound === opt.id}
            className={`sound-chip ${sound === opt.id ? 'sound-chip--on' : ''}`}
            onClick={() => choose(opt.id)}
          >
            <span aria-hidden="true">{opt.icon}</span> {opt.label}
          </button>
        ))}
      </div>

      {sound === 'off' && lastChoice !== 'off' && (
        <button type="button" className="soundbar__resume" onClick={() => choose(lastChoice)}>
          Play {OPTIONS.find((o) => o.id === lastChoice)?.label.toLowerCase()} again?
        </button>
      )}

      <label className="soundbar__volume">
        <span className="visually-hidden">Volume</span>
        <span aria-hidden="true">🔈</span>
        <input
          type="range"
          min="0.05"
          max="1"
          step="0.05"
          value={volume}
          onChange={changeVolume}
          disabled={sound === 'off'}
        />
        <span aria-hidden="true">🔊</span>
      </label>
    </section>
  )
}
