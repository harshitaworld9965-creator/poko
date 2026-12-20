# Poko · study buddy 🐼🦦

A cute body-doubling focus app. Your buddy (Poko the panda or Miso the otter) works at their little desk while you work.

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
- `src/components/Buddy.jsx`: decides only *how the buddy looks*. All of the buddy's pictures are stacked and crossfaded, and GSAP adds the breathing, wiggle and speech bubble.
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

## Focus history

Tap 📖 in the top bar to see every finished session, grouped by day: what you worked on, how long, what time, and which buddy was with you. It also shows your total for the last 7 days and all time.

History is saved **on this device** (localStorage, one key per day: `poko-shelf-YYYY-MM-DD`), so your phone and tablet each have their own.
- **Download backup** saves everything as a `.json` file.
- **Restore** merges a backup into this device's history. Sessions already there are skipped, so restoring twice is safe. Use it to move history between devices.

Code: `src/lib/history.js` (reading, backup, restore) and `src/components/History.jsx` (the screen).

## Buddies

Pick your study buddy in the app under **Who's studying with you?**
- 🐼 **Poko** the panda: 26 pictures, including friends who visit
- 🦦 **Miso** the otter: 15 pictures, with a pink accent colour
- 🐨 **Eucy** the koala: 19 pictures, with a sage green accent. He's the sleepy one, with extra moments for yawning and nodding off while working.
- 🎲 **Surprise me**: they take turns. A different buddy pops in now and then with a bouncy entrance and a line ("Miso's turn! 🦦"). How often depends on the energy setting: Calm every 5–10 min, Lively every 1–2 min, Playful every 20–40 s. Swaps are skipped while you're away or celebrating.

Everything is set up in `src/components/buddies.js`:
- Pictures are loaded automatically from `src/assets/buddies/<buddy>/`. The file name says what the picture is (`idle`, `working-read`, `done-dance`, `friend-cat`…).
- `POOLS` says which pictures can appear at each moment. A buddy simply skips any picture they don't have.
- `src/hooks/usePose.js` shuffles each pool like a deck of cards, so every picture shows once before any repeats. `snack`, `sneeze` and `stretch` are quick moments with a line.
- **Friends:** any picture named `friend-…` is a rare visit (about 1 in 8 changes) while waiting, focusing or on a break, and the buddy comments on it.

### Adding a new buddy
1. Make a folder `src/assets/buddies/<id>/` with the same file names as Miso's (`idle.webp`, `working.webp`, …).
2. Add an entry to `BUDDIES` in `buddies.js` (name, animal, emoji, snack and snack lines).
3. Optionally add an accent colour in `src/index.css` (see Miso's).

## How lively the buddy is

Choose how often they change under **…'s energy** in the app:
- 😌 **Calm**: every 1–2.5 minutes
- 🙂 **Lively** (default): every 15–30 seconds
- 🤪 **Playful**: every 5–8 seconds

Your choice is remembered. Adding `?fast` to the address also starts him in Playful.
