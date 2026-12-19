import { useEffect, useRef, useState } from 'react'
import Buddy from './components/Buddy'
import SessionSetup from './components/SessionSetup'
import SessionPanel from './components/SessionPanel'
import ChaiShelf from './components/ChaiShelf'
import SoundBar from './components/SoundBar'
import EnergyBar from './components/EnergyBar'
import { useTimer, formatTime } from './hooks/useTimer'
import { useAway } from './hooks/useAway'
import { useDayNight } from './hooks/useDayNight'
import { useChaiShelf } from './hooks/useChaiShelf'
import { playChime, unlockAudio } from './lib/chime'
import { load, save } from './lib/storage'
import './App.css'

// phase: setup → focus → celebrate → break → setup …
// App decides WHAT is happening; Buddy only decides how Poko LOOKS.

const LINES = {
  start: [
    'Okay! Let’s do this together 🐼',
    'I’ll be right here working too.',
    'Headphones on. You’ve got this.',
  ],
  cheer: [
    'Look at you go!',
    'Still here with you 🐼',
    'Tiny steps still count.',
    'Doing great. Sip some water?',
  ],
  done: ['We did it!! 🎉', 'Yay! Another cup on the shelf!', 'That was so good. Proud of us.'],
  breakStart: ['Chai time! Stretch a little ☕', 'Rest your eyes for a bit.', 'Mmm. Warm chai break.'],
  breakOver: ['Break’s over — go again when you’re ready.', 'Feeling fresh? I’m ready when you are.'],
  stopped: ['That’s okay. We can try again anytime 🌱', 'No worries. I’ll be here.'],
  pet: {
    setup: ['Hehe, that tickles!', 'Poko loves head pats 🐼', '*happy panda noises*', 'Again! Again!'],
    focus: ['Hehe! Okay, back to work 🐼', 'A pat! Typing faster now.', 'Fuelled by pats ✨', 'Shh… we’re focusing. (But thank you.)'],
    break: ['Chai AND pats? Perfect break.', 'Mmm, so cozy ☕', 'Best. Break. Ever.'],
    celebrate: ['We earned this pat!', 'Yay yay yay! 🎉', 'Teamwork!'],
  },
  surprise: {
    bamboo: ['*munch munch* 🎋', 'Bamboo break! Brain food.', 'Sorry, snack time 🎋'],
    sneeze: ['Achoo! …excuse me 🙈', 'Achoo! Bless me.', '*sniff* Okay, I’m fine!'],
    stretch: ['Mmmh… big stretch!', 'Stretch with me? 🙆', '*yawwwn* Okay, back to it.'],
  },
  hello: ['Hi! I’m Poko. Want to study together?', 'Hello again! What are we working on?'],
}

const FIRST_VISIT = !load('poko-visited', false)

const pick = (list) => list[Math.floor(Math.random() * list.length)]

function awayText(ms) {
  const min = Math.round(ms / 60000)
  if (min < 1) return 'Oh! You’re back 🐼'
  return `Oh! You’re back 🐼 I dozed off for ${min} min`
}

export default function App() {
  const theme = useDayNight()
  const { away, lastReturn } = useAway()
  const { cups, addCup, totalMinutes } = useChaiShelf()

  const [phase, setPhase] = useState('setup')
  const [settings, setSettings] = useState(() =>
    load('poko-settings', { task: '', focusMin: 25, breakMin: 5 })
  )
  const [muted, setMuted] = useState(() => load('poko-muted', false))
  const [energy, setEnergy] = useState(() =>
    new URLSearchParams(window.location.search).has('fast') ? 'playful' : load('poko-energy', 'lively')
  )

  function changeEnergy(next) {
    setEnergy(next)
    save('poko-energy', next)
    const lines = {
      calm: 'Okay, I’ll keep it chill 😌',
      lively: 'Ooh, let’s keep things fun!',
      playful: 'Wheee! I can’t sit still 🤪',
    }
    say(lines[next], 3000)
  }
  const [waking, setWaking] = useState(false)

  // ----- speech bubble -----
  const [bubble, setBubble] = useState(() => (FIRST_VISIT ? LINES.hello[0] : LINES.hello[1]))
  useEffect(() => save('poko-visited', true), [])
  const bubbleTimer = useRef(null)
  function say(text, ms = 5000) {
    clearTimeout(bubbleTimer.current)
    setBubble(text)
    if (ms > 0) bubbleTimer.current = setTimeout(() => setBubble(''), ms)
  }
  useEffect(() => () => clearTimeout(bubbleTimer.current), [])

  // ----- timer -----
  const timer = useTimer({
    onFinish: () => {
      if (phase === 'focus') {
        if (!muted) playChime('focus')
        addCup({ task: settings.task, minutes: settings.focusMin })
        setPhase('celebrate')
        say(pick(LINES.done), 0)
      } else if (phase === 'break') {
        if (!muted) playChime('break')
        setPhase('setup')
        say(pick(LINES.breakOver), 8000)
      }
    },
  })

  function startFocus(next) {
    unlockAudio()
    setSettings(next)
    save('poko-settings', next)
    timer.start(next.focusMin)
    setPhase('focus')
    say(pick(LINES.start))
  }

  function startBreak() {
    unlockAudio()
    timer.start(settings.breakMin)
    setPhase('break')
    say(pick(LINES.breakStart))
  }

  function skipBreak() {
    setPhase('setup')
    say('Okay! Ready when you are.')
  }

  function endEarly() {
    const wasFocus = phase === 'focus'
    timer.stop()
    setPhase('setup')
    say(wasFocus ? pick(LINES.stopped) : pick(LINES.breakOver))
  }

  function petPoko() {
    say(pick(LINES.pet[phase] ?? LINES.pet.setup), 3000)
  }

  function pokoSurprise(kind) {
    const lines = LINES.surprise[kind]
    if (lines) say(pick(lines), 3200)
  }

  function toggleMute() {
    setMuted((m) => {
      save('poko-muted', !m)
      return !m
    })
  }

  // ----- Poko notices when you come back to the tab -----
  useEffect(() => {
    if (!lastReturn || phase !== 'focus' || lastReturn.awayMs < 3000) return
    setWaking(true)
    const id = setTimeout(() => {
      setWaking(false)
      say(awayText(lastReturn.awayMs))
    }, 1400)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastReturn])

  // ----- little encouragement every 10 minutes while focusing -----
  useEffect(() => {
    if (phase !== 'focus' || timer.status !== 'running') return
    const id = setInterval(() => {
      if (!document.hidden) say(pick(LINES.cheer))
    }, 10 * 60 * 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timer.status])

  // ----- tab title shows the countdown -----
  useEffect(() => {
    const time = formatTime(timer.remaining)
    document.title =
      phase === 'focus'
        ? `${time} · focusing — Poko`
        : phase === 'break'
          ? `${time} · chai break — Poko`
          : phase === 'celebrate'
            ? '🎉 Done! — Poko'
            : 'Poko · study buddy'
  }, [phase, timer.remaining])

  // ----- which picture Poko shows -----
  let mood = 'idle'
  if (phase === 'focus') {
    if (away || waking) mood = 'away'
    else if (timer.status === 'paused') mood = 'idle'
    else mood = 'working'
  } else if (phase === 'break') mood = 'break'
  else if (phase === 'celebrate') mood = 'done'

  return (
    <div className="app">
      <div className="sky" aria-hidden="true">
        <span className="star" style={{ top: '8%', left: '12%' }} />
        <span className="star" style={{ top: '16%', left: '78%' }} />
        <span className="star" style={{ top: '30%', left: '6%' }} />
        <span className="star" style={{ top: '6%', left: '55%' }} />
        <span className="star" style={{ top: '24%', left: '90%' }} />
        <span className="star" style={{ top: '42%', left: '94%' }} />
      </div>

      <header className="topbar">
        <div className="brand">
          <span className="brand__name">Poko</span>
          <span className="brand__sub">your study buddy</span>
        </div>
        <div className="topbar__actions">
          <span className="chip" title="Changes with the time of day">
            {theme === 'day' ? '☀️ Day' : '🌙 Night'}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Turn chimes on' : 'Mute chimes'}
            title={muted ? 'Chimes off' : 'Chimes on'}
          >
            {muted ? '🔕' : '🔔'}
          </button>
        </div>
      </header>

      <main className="stage">
        <Buddy mood={mood} bubble={bubble} onPet={petPoko} onSurprise={pokoSurprise} energy={energy} />

        {phase === 'setup' && <SessionSetup defaults={settings} onStart={startFocus} />}

        {(phase === 'focus' || phase === 'break') && (
          <SessionPanel phase={phase} task={settings.task} timer={timer} onEnd={endEarly} />
        )}

        {phase === 'celebrate' && (
          <section className="card celebrate">
            <p className="celebrate__title">
              {settings.focusMin} {settings.focusMin === 1 ? 'minute' : 'minutes'} done{settings.task ? ` · ${settings.task}` : ''}
            </p>
            <p className="celebrate__sub">A new cup joined your chai shelf.</p>
            <div className="panel__actions">
              <button type="button" className="btn btn--primary" onClick={startBreak}>
                Take a {settings.breakMin}-min chai break
              </button>
              <button type="button" className="btn btn--ghost" onClick={skipBreak}>
                Skip break
              </button>
            </div>
          </section>
        )}
        <SoundBar />
        <EnergyBar energy={energy} onChange={changeEnergy} />
      </main>

      <ChaiShelf cups={cups} totalMinutes={totalMinutes} />
    </div>
  )
}
