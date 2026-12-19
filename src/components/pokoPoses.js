// Every picture of Poko, grouped by mood.
// The FIRST picture in each mood is the one shown when that mood starts;
// the rest are variations Poko drifts into now and then.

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

export const POSES = {
  idle: [
    { key: 'idle', src: idle, alt: 'Poko smiling at you from his little desk' },
    { key: 'idle-wave', src: idleWave, alt: 'Poko waving hello' },
    { key: 'idle-tilt', src: idleTilt, alt: 'Poko tilting his head curiously' },
  ],
  working: [
    { key: 'working', src: working, alt: 'Poko typing on his laptop, very focused' },
    { key: 'working-read', src: workingRead, alt: 'Poko reading a book and turning a page' },
    { key: 'working-write', src: workingWrite, alt: 'Poko writing in his notebook' },
    { key: 'working-think', src: workingThink, alt: 'Poko thinking with a pencil on his chin' },
  ],
  away: [
    { key: 'away', src: away, alt: 'Poko asleep with his head on the desk' },
    { key: 'away-nap', src: awayNap, alt: 'Poko napping on his books' },
  ],
  break: [
    { key: 'break', src: breakChai, alt: 'Poko sipping a warm cup of chai' },
    { key: 'break-cookie', src: breakCookie, alt: 'Poko nibbling a cookie with his chai' },
  ],
  done: [{ key: 'done', src: done, alt: 'Poko cheering with both arms up' }],
}

// Rare, short surprises (a few seconds), only while idle or working.
export const SURPRISES = [
  { key: 'bamboo', src: bamboo, alt: 'Poko happily munching bamboo', duration: 5000 },
  { key: 'sneeze', src: sneeze, alt: 'Poko sneezing into a tissue', duration: 3000 },
  { key: 'stretch', src: stretch, alt: 'Poko stretching with a big yawn', duration: 4000 },
]

export const SURPRISE_MOODS = ['idle', 'working']

// one flat list, so every picture is on the page (no loading flicker)
export const ALL_POSES = [...Object.values(POSES).flat(), ...SURPRISES]
