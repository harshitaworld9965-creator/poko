import { useEffect, useState } from 'react'

// 'day' from 6 am to 6 pm, 'night' otherwise — checked every minute.
// It also sets data-theme on <html> so CSS can switch colours.

function currentTheme() {
  const h = new Date().getHours()
  return h >= 6 && h < 18 ? 'day' : 'night'
}

export function useDayNight() {
  const [theme, setTheme] = useState(currentTheme)

  useEffect(() => {
    const id = setInterval(() => setTheme(currentTheme()), 60 * 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'day' ? '#f6ecdd' : '#1d1a26'
  }, [theme])

  return theme
}
