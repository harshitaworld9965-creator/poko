// Focus-session history, stored on this device (localStorage).
// Each day is saved under its own key: poko-shelf-YYYY-MM-DD → [cup, cup, …]
// A cup = { id, task, minutes, finishedAt, buddy }

import { load, save, todayKey } from './storage'

const PREFIX = 'poko-shelf-'

function dayKeys() {
  const keys = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(PREFIX)) keys.push(k)
    }
  } catch {
    /* storage blocked */
  }
  return keys
}

// [{ day: '2026-12-20', cups: [...] }, …] newest first, empty days skipped
export function listDays() {
  return dayKeys()
    .map((k) => ({ day: k.slice(PREFIX.length), cups: load(k, []) }))
    .filter((d) => Array.isArray(d.cups) && d.cups.length > 0)
    .sort((a, b) => (a.day < b.day ? 1 : -1))
}

// ----- backup -----

export function makeBackup() {
  const days = {}
  for (const { day, cups } of listDays()) days[day] = cups
  return { app: 'poko-study-buddy', version: 1, exportedAt: new Date().toISOString(), days }
}

export function downloadBackup() {
  const data = JSON.stringify(makeBackup(), null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `poko-history-${todayKey()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Merges a backup into this device's history. Sessions already here
// (same id) are skipped, so restoring the same file twice is harmless.
// Returns how many sessions were added.
export function restoreBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('That file isn’t a Poko backup.')
  }
  if (!data || data.app !== 'poko-study-buddy' || typeof data.days !== 'object') {
    throw new Error('That file isn’t a Poko backup.')
  }

  let added = 0
  for (const [day, cups] of Object.entries(data.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(cups)) continue
    const current = load(PREFIX + day, [])
    const seen = new Set(current.map((c) => c.id))
    const fresh = cups.filter(
      (c) => c && typeof c.id === 'number' && typeof c.minutes === 'number' && !seen.has(c.id)
    )
    if (fresh.length) {
      const merged = [...current, ...fresh].sort((a, b) => a.finishedAt - b.finishedAt)
      save(PREFIX + day, merged)
      added += fresh.length
    }
  }
  return added
}
