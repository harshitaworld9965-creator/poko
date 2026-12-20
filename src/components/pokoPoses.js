// Every picture of Poko, and which ones he can use at each moment.

import idle from '../assets/buddy/idle.webp'
import idleWave from '../assets/buddy/idle-wave.webp'
import idleTilt from '../assets/buddy/idle-tilt.webp'
import working from '../assets/buddy/working.webp'
import workingRead from '../assets/buddy/working-read.webp'
import workingWrite from '../assets/buddy/working-write.webp'
import workingThink from '../assets/buddy/working-think.webp'
import away from '../assets/buddy/away.webp'
import awayNap from '../assets/buddy/away-nap.webp'
import breakChai from '../assets/buddy/break.webp'
import breakCookie from '../assets/buddy/break-cookie.webp'
import done from '../assets/buddy/done.webp'
import bamboo from '../assets/buddy/surprise-bamboo.webp'
import sneeze from '../assets/buddy/surprise-sneeze.webp'
import stretch from '../assets/buddy/surprise-stretch.webp'

// `brief` = a quick moment (in ms): Poko says a line, then moves on sooner.
export const PICS = {
  idle: { src: idle, alt: 'Poko smiling at you from his little desk' },
  'idle-wave': { src: idleWave, alt: 'Poko waving hello' },
  'idle-tilt': { src: idleTilt, alt: 'Poko tilting his head curiously' },
  working: { src: working, alt: 'Poko typing on his laptop, very focused' },
  'working-read': { src: workingRead, alt: 'Poko reading a book and turning a page' },
  'working-write': { src: workingWrite, alt: 'Poko writing in his notebook' },
  'working-think': { src: workingThink, alt: 'Poko thinking with a pencil on his chin' },
  away: { src: away, alt: 'Poko asleep with his head on the desk' },
  'away-nap': { src: awayNap, alt: 'Poko napping on his books' },
  break: { src: breakChai, alt: 'Poko sipping a warm cup of chai' },
  'break-cookie': { src: breakCookie, alt: 'Poko nibbling a cookie with his chai' },
  done: { src: done, alt: 'Poko cheering with both arms up' },
  bamboo: { src: bamboo, alt: 'Poko happily munching bamboo', brief: 5000 },
  sneeze: { src: sneeze, alt: 'Poko sneezing into a tissue', brief: 3000 },
  stretch: { src: stretch, alt: 'Poko stretching with a big yawn', brief: 4000 },
}

// Which pictures Poko can use at each moment.
// The FIRST one is shown as soon as that moment starts.
// After that he shuffles through ALL of them before repeating any.
export const POOLS = {
  // start screen: anything except sleeping or cheering
  idle: [
    'idle', 'idle-wave', 'idle-tilt',
    'working', 'working-read', 'working-write', 'working-think',
    'break', 'break-cookie',
    'bamboo', 'sneeze', 'stretch',
  ],
  // focusing: mostly working, with sips, snacks and little moments
  working: [
    'working', 'working-read', 'working-write', 'working-think',
    'break', 'break-cookie', 'idle-tilt',
    'bamboo', 'sneeze', 'stretch',
  ],
  // you left the tab
  away: ['away', 'away-nap'],
  // chai break: relaxing things
  break: ['break', 'break-cookie', 'bamboo', 'stretch', 'idle-wave', 'idle-tilt', 'idle'],
  // session finished
  done: ['done', 'idle-wave'],
}

// one flat list, so every picture is already on the page (no loading flicker)
export const ALL_POSES = Object.entries(PICS).map(([key, pic]) => ({ key, ...pic }))
