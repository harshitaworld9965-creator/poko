// All the study buddies, their pictures, and which pictures
// they can use at each moment.
//
// Pictures are picked up automatically from src/assets/buddies/<id>/,
// so adding a picture = dropping a file in the folder with the right name.

const FILES = import.meta.glob('../assets/buddies/*/*.webp', {
  eager: true,
  import: 'default',
})

function picturesFor(id) {
  const pics = {}
  for (const [path, src] of Object.entries(FILES)) {
    const match = path.match(/buddies\/([^/]+)\/([^/]+)\.webp$/)
    if (match && match[1] === id) pics[match[2]] = src
  }
  return pics
}

export const BUDDIES = {
  poko: {
    id: 'poko',
    name: 'Poko',
    animal: 'panda',
    emoji: '🐼',
    snack: 'bamboo',
    snackLines: ['*munch munch* 🎋', 'Bamboo break! Brain food.', 'Sorry, snack time 🎋'],
    pics: picturesFor('poko'),
  },
  miso: {
    id: 'miso',
    name: 'Miso',
    animal: 'otter',
    emoji: '🦦',
    snack: 'a little fish',
    snackLines: ['*nom nom* fishy snack 🐟', 'Fish break! Don’t tell anyone.', 'Brain food 🐟'],
    pics: picturesFor('miso'),
  },
  eucy: {
    id: 'eucy',
    name: 'Eucy',
    animal: 'koala',
    emoji: '🐨',
    snack: 'eucalyptus leaves',
    snackLines: ['*munch* eucalyptus time 🌿', 'Leafy snack, sleepy brain 🌿', 'Mmm… leaves. Then nap? No! Work.'],
    pics: picturesFor('eucy'),
  },
}

export const BUDDY_IDS = Object.keys(BUDDIES)

// Short descriptions for screen readers. {name} and {snack} are filled in.
const ALT = {
  idle: '{name} smiling at you from the little desk',
  'idle-wave': '{name} waving hello',
  'idle-tilt': '{name} tilting their head curiously',
  'idle-yawn': '{name} yawning and rubbing one eye',
  working: '{name} typing on the laptop, very focused',
  'working-read': '{name} reading a book and turning a page',
  'working-write': '{name} writing in a notebook',
  'working-think': '{name} thinking with a pencil on their chin',
  'working-doze': '{name} nodding off over the laptop, one eye still open',
  away: '{name} asleep with their head on the desk',
  'away-nap': '{name} napping on the books',
  'away-blanket': '{name} asleep, wrapped in a cozy blanket',
  'away-laptop': '{name} dozing with their head on the laptop',
  break: '{name} sipping a warm drink',
  'break-cookie': '{name} nibbling a cookie with a warm drink',
  'break-dumpling': '{name} eating a dumpling with chopsticks',
  done: '{name} cheering with both arms up',
  'done-dance': '{name} doing a happy little dance',
  'done-confetti': '{name} throwing confetti in the air',
  'done-trophy': '{name} proudly holding up a tiny trophy',
  snack: '{name} happily munching {snack}',
  sneeze: '{name} sneezing into a tissue',
  stretch: '{name} stretching with a big yawn',
  'friend-sparrow': 'A tiny sparrow visiting {name} on the books',
  'friend-bunny': 'A little bunny offering {name} a carrot',
  'friend-cat': 'A little cat napping on {name}’s desk',
  'friend-hedgehog': 'A tiny hedgehog sharing a cookie with {name}',
  'friend-butterfly': 'A butterfly landing on {name}’s nose',
}

export function altFor(buddy, key) {
  return (ALT[key] ?? '{name}').replace('{name}', buddy.name).replace('{snack}', buddy.snack)
}

// Quick moments: the buddy says a line, then moves on sooner (ms).
export const BRIEF = { snack: 5000, sneeze: 3000, stretch: 4000, 'idle-yawn': 3500, 'working-doze': 4000 }
export const FRIEND_TIME = 7000

// Which pictures can appear at each moment. The FIRST one shows as soon
// as that moment starts; then the buddy shuffles through all of them.
// Pictures a buddy doesn't have are simply skipped.
const POOLS = {
  idle: [
    'idle', 'idle-wave', 'idle-tilt',
    'working', 'working-read', 'working-write', 'working-think',
    'break', 'break-cookie',
    'snack', 'sneeze', 'stretch', 'idle-yawn',
  ],
  working: [
    'working', 'working-read', 'working-write', 'working-think',
    'break', 'break-cookie', 'idle-tilt',
    'snack', 'sneeze', 'stretch', 'working-doze',
  ],
  away: ['away', 'away-nap', 'away-blanket', 'away-laptop'],
  break: [
    'break', 'break-cookie', 'break-dumpling',
    'snack', 'stretch', 'idle-wave', 'idle-tilt', 'idle', 'idle-yawn',
  ],
  done: ['done', 'done-dance', 'done-confetti', 'done-trophy', 'idle-wave'],
}

// Friends drop by now and then, but only at relaxed-enough moments.
export const FRIEND_MOODS = ['idle', 'working', 'break']
export const FRIEND_CHANCE = 0.12

export function poolFor(buddy, mood) {
  return (POOLS[mood] ?? POOLS.idle).filter((key) => buddy.pics[key])
}

export function friendsFor(buddy) {
  return Object.keys(buddy.pics).filter((key) => key.startsWith('friend-'))
}
