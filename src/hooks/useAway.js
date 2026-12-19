import { useEffect, useState } from 'react'

// Uses the Page Visibility API to notice when you switch tabs
// or minimise the window. Returns:
//   away       – true while the tab is hidden
//   lastReturn – { at, awayMs } each time you come back
//                (a new object every time, so effects can react to it)

export function useAway() {
  const [away, setAway] = useState(() => document.hidden)
  const [lastReturn, setLastReturn] = useState(null)

  useEffect(() => {
    let leftAt = document.hidden ? Date.now() : null

    const handle = () => {
      if (document.hidden) {
        leftAt = Date.now()
        setAway(true)
      } else {
        const awayMs = leftAt ? Date.now() - leftAt : 0
        leftAt = null
        setAway(false)
        setLastReturn({ at: Date.now(), awayMs })
      }
    }

    document.addEventListener('visibilitychange', handle)
    return () => document.removeEventListener('visibilitychange', handle)
  }, [])

  return { away, lastReturn }
}
