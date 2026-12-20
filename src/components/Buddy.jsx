import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { altFor } from './buddies'
import { usePose } from '../hooks/usePose'
import './Buddy.css'

gsap.registerPlugin(useGSAP)

// Every picture of the current buddy is on the page at once, stacked.
// Changing pose only changes which one is visible, so there's
// never a loading flicker — just a soft crossfade.

const HEART_COLOURS = ['#f28b9b', '#ef6f84', '#f7a8b5', '#e8577a']

export default function Buddy({ buddy, mood = 'idle', bubble = '', onPet, onMoment, energy = 'calm' }) {
  const scope = useRef(null)
  const poseKey = usePose(buddy, mood, onMoment, energy)
  const heartsRef = useRef(null)

  // Tap the buddy → a happy squish + hearts floating up.
  const { contextSafe } = useGSAP({ scope })
  const pet = contextSafe((e) => {
    onPet?.()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!reduce) {
      gsap.fromTo(
        '.buddy__react',
        { scaleX: 1.05, scaleY: 0.93 },
        { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)', transformOrigin: '50% 90%' }
      )
    }

    // start the hearts where you tapped (or the middle, for keyboard)
    const box = heartsRef.current.getBoundingClientRect()
    const x = e.clientX ? e.clientX - box.left : box.width / 2
    const y = e.clientY ? e.clientY - box.top : box.height * 0.35

    const count = reduce ? 1 : 3 + Math.floor(Math.random() * 3)
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('span')
      heart.className = 'buddy__heart'
      heart.textContent = '♥'
      heart.style.left = `${x}px`
      heart.style.top = `${y}px`
      heart.style.color = HEART_COLOURS[i % HEART_COLOURS.length]
      heart.style.fontSize = `${18 + Math.random() * 14}px`
      heartsRef.current.appendChild(heart)

      gsap.fromTo(
        heart,
        { x: 0, y: 0, scale: 0.4, opacity: 0, rotation: 0 },
        {
          x: reduce ? 0 : (Math.random() - 0.5) * 120,
          y: reduce ? -40 : -90 - Math.random() * 80,
          scale: 1,
          rotation: (Math.random() - 0.5) * 40,
          duration: reduce ? 1 : 1.1 + Math.random() * 0.5,
          delay: i * 0.06,
          ease: 'power2.out',
          keyframes: { opacity: [0, 1, 1, 0] },
          onComplete: () => heart.remove(),
        }
      )
    }
  })

  // Gentle breathing loop that never stops (inner layer).
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.buddy__breathe', {
          scaleY: 1.018,
          scaleX: 0.994,
          duration: 1.9,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          transformOrigin: '50% 92%',
        })
      })
    },
    { scope }
  )

  // A little reaction whenever the mood changes (outer layer),
  // so it never fights with the breathing.
  const lastBuddy = useRef(buddy.id)
  useGSAP(
    () => {
      const swapped = lastBuddy.current !== buddy.id
      lastBuddy.current = buddy.id
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (swapped) {
          // a new buddy pops in: drop in from small with a bouncy landing
          gsap.fromTo(
            '.buddy__react',
            { scale: 0.4, y: -40, rotation: -8, autoAlpha: 0 },
            {
              scale: 1,
              y: 0,
              rotation: 0,
              autoAlpha: 1,
              duration: 0.8,
              ease: 'back.out(1.8)',
              transformOrigin: '50% 90%',
            }
          )
          gsap.fromTo(
            '.buddy__poof',
            { scale: 0.3, autoAlpha: 1 },
            { scale: 1.6, autoAlpha: 0, duration: 0.7, ease: 'power2.out' }
          )
        } else if (mood === 'done') {
          gsap.fromTo(
            '.buddy__react',
            { rotation: 0, y: 0 },
            {
              keyframes: [
                { y: -14, rotation: -4, duration: 0.18 },
                { y: 0, rotation: 4, duration: 0.18 },
                { y: -8, rotation: -3, duration: 0.16 },
                { y: 0, rotation: 0, duration: 0.2 },
              ],
              ease: 'power1.inOut',
              transformOrigin: '50% 90%',
            }
          )
        } else {
          gsap.fromTo(
            '.buddy__react',
            { y: 6, scale: 0.985 },
            { y: 0, scale: 1, duration: 0.5, ease: 'back.out(2)' }
          )
        }
      })
    },
    { scope, dependencies: [poseKey, buddy.id] }
  )

  // Speech bubble pops in whenever its text changes.
  useGSAP(
    () => {
      if (!bubble) return
      gsap.fromTo(
        '.buddy__bubble',
        { autoAlpha: 0, y: 8, scale: 0.9 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(2.2)' }
      )
    },
    { scope, dependencies: [bubble] }
  )

  return (
    <div className="buddy" ref={scope}>
      {bubble && (
        <p className="buddy__bubble" role="status">
          {bubble}
        </p>
      )}

      <div className="buddy__glow" aria-hidden="true" />
      <div className="buddy__poof" aria-hidden="true" />

      <button
        type="button"
        className="buddy__react buddy__pet"
        onClick={pet}
        aria-label={`Pet ${buddy.name}. ${altFor(buddy, poseKey)}`}
      >
        <div className="buddy__breathe">
          {Object.entries(buddy.pics).map(([key, src]) => (
            <img
              key={`${buddy.id}-${key}`}
              src={src}
              alt=""
              aria-hidden="true"
              className={`buddy__img ${key === poseKey ? 'buddy__img--active' : ''}`}
              draggable="false"
              decoding="async"
            />
          ))}
        </div>
      </button>

      <div className="buddy__hearts" ref={heartsRef} aria-hidden="true" />
      <div className="buddy__shadow" aria-hidden="true" />
    </div>
  )
}
