import { useCallback, useEffect, useRef, useState } from 'react'
import Buddy from './components/Buddy'
import SessionSetup from './components/SessionSetup'
import SessionPanel from './components/SessionPanel'
import ChaiShelf from './components/ChaiShelf'
import SoundBar from './components/SoundBar'
import EnergyBar from './components/EnergyBar'
import BuddyPicker from './components/BuddyPicker'
import History from './components/History'
import { BUDDIES } from './components/buddies'
import { useTimer, formatTime } from './hooks/useTimer'
import { useAway } from './hooks/useAway'
import { useDayNight } from './hooks/useDayNight'
import { useChaiShelf } from './hooks/useChaiShelf'
import { playChime, unlockAudio } from './lib/chime'
import { load, save } from './lib/storage'
import './App.css'

// phase: setup → focus → celebrate → break → setup …
// App decides WHAT is happening; Buddy only decides how the buddy LOOKS.
// In lines, {name}, {emoji} and {animal} are filled in for the current buddy.

const LINES = {
  start: [
    'Okay! Let’s do this together {emoji}',
    'I’ll be right here working too.',
    'Headphones on. You’ve got this.',
  ],
  cheer: [
    'Look at you go!',
    'Still here with you {emoji}',
    'Tiny steps still count.',
    'Doing great. Sip some water?',
  ],
  done: ['We did it!! 🎉', 'Yay! Another cup on the shelf!', 'That was so good. Proud of us.'],
  breakStart: ['Chai time! Stretch a little ☕', 'Rest your eyes for a bit.', 'Mmm. Warm chai break.'],
  breakOver: ['Break’s over — go again when you’re ready.', 'Feeling fresh? I’m ready when you are.'],
  stopped: ['That’s okay. We can try again anytime 🌱', 'No worries. I’ll be here.'],
  pet: {
    setup: ['Hehe, that tickles!', '{name} loves head pats {emoji}', '*happy {animal} noises*', 'Again! Again!'],
    focus: ['Hehe! Okay, back to work {emoji}', 'A pat! Typing faster now.', 'Fuelled by pats ✨', 'Shh… we’re focusing. (But thank you.)'],
    break: ['Chai AND pats? Perfect break.', 'Mmm, so cozy ☕', 'Best. Break. Ever.'],
    celebrate: ['We earned this pat!', 'Yay yay yay! 🎉', 'Teamwork!'],
  },
  moment: {
    sneeze: ['Achoo! …excuse me 🙈', 'Achoo! Bless me.', '*sniff* Okay, I’m fine!'],
    stretch: ['Mmmh… big stretch!', 'Stretch with me? 🙆', '*yawwwn* Okay, back to it.'],
    'idle-yawn': ['*yaaawn*… sorry 🥱', 'So cozy… must… stay… awake.'],
    'working-doze': ['*snrk*… I’m awake! I’m awake!', 'Just resting my eyes… 😴', 'Wha—? Yes! Working!'],
    'friend-sparrow': ['A little sparrow came to visit! 🐦', 'Shh… a sparrow is reading with me.'],
    'friend-bunny': ['A bunny brought me a carrot! 🥕', 'Visitor! Hi, bunny 🐰'],
    'friend-cat': ['Shh… kitty is napping here 🐱', 'I’ll just work around the cat.'],
    'friend-hedgehog': ['Cookie break with my hedgehog friend 🦔', 'Sharing is caring 🍪'],
    'friend-butterfly': ['A butterfly… on my nose… 🦋', 'Don’t move. Butterfly. 🦋'],
  },
  hello: ['Hi! I’m {name} {emoji} Want to study together?', 'Hello again! What are we working on?'],
  switched: ['Hi! I’m {name} {emoji} Let’s study together!', '{name} reporting for study duty {emoji}'],
  popIn: [
    'Surprise! It’s {name} {emoji}',
    '{name}’s turn! {emoji}',
    'Tag, I’m in! {emoji}',
    '{name} here — shift change! {emoji}',
    'Pssst… {name} took over the desk {emoji}',
  ],
  surpriseOn: ['Ooh, surprise mode! We’ll take turns 🎲'],
}

const FIRST_VISIT = !load('poko-visited', false)

const BUDDY_IDS = Object.keys(BUDDIES)
const randomBuddy = (except) => {
  const options = BUDDY_IDS.filter((id) => id !== except)
  return options[Math.floor(Math.random() * options.length)]
}

// 'poko' | 'miso' | 'random' (Surprise me: they take turns)
const SAVED_CHOICE = load('poko-buddy', 'poko')
const START_CHOICE = SAVED_CHOICE === 'random' || BUDDIES[SAVED_CHOICE] ? SAVED_CHOICE : 'poko'
const START_BUDDY = START_CHOICE === 'random' ? randomBuddy() : START_CHOICE

// In Surprise mode, how often a different buddy pops in (ms), by energy.
const SWAP_EVERY = {
  calm: [5 * 60000, 10 * 60000],
  lively: [60000, 2 * 60000],
  playful: [20000, 40000],
}

const fill = (text, b) =>
  text.replaceAll('{name}', b.name).replaceAll('{emoji}', b.emoji).replaceAll('{animal}', b.animal)

const pick = (list, b) => fill(list[Math.floor(Math.random() * list.length)], b)

function awayText(ms, b) {
  const min = Math.round(ms / 60000)
  if (min < 1) return `Oh! You’re back ${b.emoji}`
  return `Oh! You’re back ${b.emoji} I dozed off for ${min} min`
}

export default function App() {
  const theme = useDayNight()
  const { away, lastReturn } = useAway()
  const { cups, addCup, totalMinutes, reload } = useChaiShelf()
  const [showHistory, setShowHistory] = useState(false)

  const [choice, setChoice] = useState(START_CHOICE)
  const [buddyId, setBuddyId] = useState(START_BUDDY)
  const buddy = BUDDIES[buddyId]
  const buddyIdRef = useRef(buddyId)
  buddyIdRef.current = buddyId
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
  const [bubble, setBubble] = useState(() =>
    fill(FIRST_VISIT ? LINES.hello[0] : LINES.hello[1], BUDDIES[START_BUDDY])
  )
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
        addCup({ task: settings.task, minutes: settings.focusMin, buddy: buddyId })
        setPhase('celebrate')
        say(pick(LINES.done, buddy), 0)
      } else if (phase === 'break') {
        if (!muted) playChime('break')
        setPhase('setup')
        say(pick(LINES.breakOver, buddy), 8000)
      }
    },
  })

  function startFocus(next) {
    unlockAudio()
    setSettings(next)
    save('poko-settings', next)
    timer.start(next.focusMin)
    setPhase('focus')
    say(pick(LINES.start, buddy))
  }

  function startBreak() {
    unlockAudio()
    timer.start(settings.breakMin)
    setPhase('break')
    say(pick(LINES.breakStart, buddy))
  }

  function skipBreak() {
    setPhase('setup')
    say('Okay! Ready when you are.')
  }

  function endEarly() {
    const wasFocus = phase === 'focus'
    timer.stop()
    setPhase('setup')
    say(wasFocus ? pick(LINES.stopped, buddy) : pick(LINES.breakOver, buddy))
  }

  function changeBuddy(next) {
    if (next === choice) return
    setChoice(next)
    save('poko-buddy', next)
    if (next === 'random') {
      const id = randomBuddy(buddyId)
      setBuddyId(id)
      say(pick(LINES.surpriseOn, BUDDIES[id]), 4000)
    } else {
      setBuddyId(next)
      say(pick(LINES.switched, BUDDIES[next]), 4000)
    }
  }

  function petBuddy() {
    say(pick(LINES.pet[phase] ?? LINES.pet.setup, buddy), 3000)
  }

  // snack / sneeze / stretch / a friend visiting
  function buddyMoment(kind) {
    const lines = kind === 'snack' ? buddy.snackLines : LINES.moment[kind]
    if (lines) say(pick(lines, buddy), kind.startsWith('friend-') ? 5000 : 3200)
  }

  const closeHistory = useCallback(() => setShowHistory(false), [])

  function toggleMute() {
    setMuted((m) => {
      save('poko-muted', !m)
      return !m
    })
  }

  // ----- the buddy notices when you come back to the tab -----
  useEffect(() => {
    if (!lastReturn || phase !== 'focus' || lastReturn.awayMs < 3000) return
    setWaking(true)
    const id = setTimeout(() => {
      setWaking(false)
      say(awayText(lastReturn.awayMs, buddy))
    }, 1400)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastReturn])

  // ----- little encouragement every 10 minutes while focusing -----
  useEffect(() => {
    if (phase !== 'focus' || timer.status !== 'running') return
    const id = setInterval(() => {
      if (!document.hidden) say(pick(LINES.cheer, buddy))
    }, 10 * 60 * 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timer.status])

  // ----- tab title shows the countdown -----
  useEffect(() => {
    const time = formatTime(timer.remaining)
    document.title =
      phase === 'focus'
        ? `${time} · focusing — ${buddy.name}`
        : phase === 'break'
          ? `${time} · chai break — ${buddy.name}`
          : phase === 'celebrate'
            ? `🎉 Done! — ${buddy.name}`
            : `${buddy.name} · study buddy`
  }, [phase, timer.remaining, buddy.name])

  // ----- Surprise mode: a different buddy pops in now and then -----
  useEffect(() => {
    if (choice !== 'random') return
    const [min, max] = SWAP_EVERY[energy] ?? SWAP_EVERY.lively
    let id
    const schedule = () => {
      id = setTimeout(() => {
        // don't swap while you're away or mid-celebration
        if (!document.hidden && phase !== 'celebrate') {
          const next = randomBuddy(buddyIdRef.current)
          setBuddyId(next)
          say(pick(LINES.popIn, BUDDIES[next]), 4000)
        }
        schedule()
      }, min + Math.random() * (max - min))
    }
    schedule()
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, energy, phase])

  // each buddy has their own accent colour (see index.css)
  useEffect(() => {
    document.documentElement.dataset.buddy = buddyId
  }, [buddyId])

  // ----- which moment the buddy is in -----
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
          <span className="brand__name">{buddy.name}</span>
          <span className="brand__sub">your study buddy</span>
        </div>
        <div className="topbar__actions">
          <span className="chip" title="Changes with the time of day">
            {theme === 'day' ? '☀️ Day' : '🌙 Night'}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowHistory(true)}
            aria-label="Focus history"
            title="Focus history"
          >
            📖
          </button>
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
        <Buddy
          buddy={buddy}
          mood={mood}
          bubble={bubble}
          onPet={petBuddy}
          onMoment={buddyMoment}
          energy={energy}
        />

        {phase === 'setup' && (
          <SessionSetup defaults={settings} onStart={startFocus} buddyName={buddy.name} />
        )}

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
        <BuddyPicker choice={choice} onChange={changeBuddy} />
        <SoundBar />
        <EnergyBar energy={energy} onChange={changeEnergy} buddyName={buddy.name} />
      </main>

      <ChaiShelf cups={cups} totalMinutes={totalMinutes} />

      {showHistory && <History onClose={closeHistory} onRestored={reload} />}
    </div>
  )
}
