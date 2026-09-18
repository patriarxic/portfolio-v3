import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * The light switch, wearing the face of a little desktop unit. Day runs 07:00
 * to 18:59 on the visitor's own clock; either side of that the lamp comes down
 * and the desk is lit for night. Nothing else in the app decides the theme —
 * this component writes `data-theme` on the document and index.css does the
 * rest, so there is one source of truth and it is the hour.
 */
const DAY_FROM = 7
const NIGHT_FROM = 19

/** Browser chrome follows the desk, so a phone doesn't frame it in the wrong tone. */
const TAB_COLOUR = { day: '#6a4f43', night: '#3c2d24' }

const pad = (value: number) => String(value).padStart(2, '0')

export default function Clock() {
  const [now, setNow] = useState(() => new Date())
  const reduce = useReducedMotion()

  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = window.setInterval(tick, 1000)
    // a tab that slept through 19:00 wakes up showing the wrong hour — and,
    // worse, the wrong lighting
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const hours = now.getHours()
  const theme = hours >= DAY_FROM && hours < NIGHT_FROM ? 'day' : 'night'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TAB_COLOUR[theme])
  }, [theme])

  const hh = pad(hours)
  const mm = pad(now.getMinutes())
  /** The colon blinks the second off, the way every one of these did. */
  const blinked = !reduce && now.getSeconds() % 2 === 1

  return (
    <div className="clock">
      <div className="clock-screen">
        <time className="clock-time" dateTime={`${hh}:${mm}`}>
          {hh}
          <span className={`clock-colon${blinked ? ' is-off' : ''}`}>:</span>
          {mm}
        </time>
        <span className="clock-mode">{theme}</span>
      </div>
      <span className="clock-led" aria-hidden="true" />
    </div>
  )
}
