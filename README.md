# Poko · study buddy 🐼

A cute body-doubling focus app. Poko works at his little desk while you work.

## Run it

```bash
npm install
npm run dev
```

Then open the link it prints (usually http://localhost:5173).

## Deploy

Push to GitHub and import it on Vercel. It's a plain Vite app with no settings or environment variables.

## How it works

| Phase | Poko shows | What happens |
|---|---|---|
| setup | `idle` | You type what you're working on, plus focus and break minutes |
| focus | `working` (`away` if you switch tabs, `idle` when paused) | Countdown, encouragement every 10 min |
| celebrate | `done` | Chime, and a cup is added to today's chai shelf |
| break | `break` | Chai break countdown, then a gentle chime |

## Files

- `src/App.jsx`: the state machine. Decides *what is happening*.
- `src/components/Buddy.jsx`: decides only *how Poko looks*. All 5 images are stacked and crossfaded, and GSAP adds the breathing, wiggle and speech bubble.
- `src/components/SessionSetup.jsx`: the "what are you working on?" form.
- `src/components/SessionPanel.jsx`: timer, progress bar, pause and stop.
- `src/components/ChaiShelf.jsx`: today's finished sessions as little cups.
- `src/hooks/useTimer.js`: an accurate countdown. It stores the *end time*, so background tabs don't drift.
- `src/hooks/useAway.js`: the Page Visibility API notices when you leave or come back.
- `src/hooks/useDayNight.js`: day theme from 6 am to 6 pm, night theme otherwise.
- `src/hooks/useChaiShelf.js`: saves today's cups in localStorage.
- `src/lib/audio.js`: one shared Web Audio context, unlocked on your first tap.
- `src/lib/chime.js`: soft chimes (no sound files).
- `src/lib/ambient.js`: rain, café and fireplace sounds, generated from filtered noise plus random drops, clinks and crackles.
- `src/components/SoundBar.jsx`: choose a background sound and set the volume.

## Petting Poko

Tap Poko and he squishes, hearts float up, and he says a line that matches what you're doing (focus, break, etc.).

## Poko's poses

`src/components/pokoPoses.js` lists every picture (`PICS`) and which ones Poko can use at each moment (`POOLS`):

| Moment | Pictures |
|---|---|
| Start screen | everything except sleeping and cheering (12) |
| Focusing | typing, reading, writing, thinking, chai, cookie, head tilt, bamboo, sneeze, stretch (10) |
| You left the tab | asleep, napping |
| Chai break | chai, cookie, bamboo, stretch, wave, head tilt, smiling |
| Session done | cheering, waving |

`src/hooks/usePose.js` shuffles each pool like a deck of cards, so every picture shows up once before any repeats. Bamboo, sneeze and stretch are quick moments: Poko says a line and moves on after a few seconds.

Choose how often he changes under **Poko's energy** in the app:
- 😌 **Calm**: every 1–2.5 minutes
- 🙂 **Lively** (default): every 15–30 seconds
- 🤪 **Playful**: every 5–8 seconds

Your choice is remembered. Adding `?fast` to the address also starts him in Playful.

## Changing Poko's pictures

To add a picture, put it in `src/assets/buddy/`, import it in `pokoPoses.js`, add it to `PICS`, then add its name to any `POOLS` it should appear in.
