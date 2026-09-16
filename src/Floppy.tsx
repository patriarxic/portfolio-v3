import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import type { Project } from './types'

export type Point = { x: number; y: number }
export type Spot = Point & { rotate: number }
export type DiskState = 'idle' | 'open' | 'dimmed'
export type DragBounds = { left: number; right: number; top: number; bottom: number }

/** A pointer that travelled further than this was a drag, not a click. */
const DRAG_THRESHOLD = 5

/** Unscaled disk width, the yardstick for scaling its label with it. */
const BASE_DISK_W = 178

const SPRING = { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 } as const
const INSTANT = { duration: 0 } as const

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * Disks vary in colour so a boxful reads as a collection, not a repeat. Fewer
 * skins than case studies on purpose — a real box has duplicates in it — but
 * enough that no two neighbours in the reading order come out the same colour.
 */
const SKINS = [
  { body: '#d6cab1', hi: '#e8dfca', lo: '#b5a687', accent: '#b4553e', finish: 'plastic' },
  { body: '#32343a', hi: '#4b4e56', lo: '#1e2025', accent: '#5386ab', finish: 'dark' },
  { body: '#b3bcc0', hi: '#d9e1e4', lo: '#8b969b', accent: '#4a6b4a', finish: 'smoke' },
  { body: '#5d5480', hi: '#7b709f', lo: '#423b5e', accent: '#c8a55f', finish: 'plastic' },
  { body: '#a9604a', hi: '#c27d63', lo: '#7f4433', accent: '#3c5f87', finish: 'plastic' },
  { body: '#41655a', hi: '#5d8577', lo: '#2b463e', accent: '#d8b26a', finish: 'dark' },
  { body: '#c9a24b', hi: '#ddbb6c', lo: '#9a7731', accent: '#3f4a63', finish: 'plastic' },
  { body: '#dcd8cf', hi: '#f0ece3', lo: '#b6b1a6', accent: '#7a4a6b', finish: 'smoke' },
]

type FloppyProps = {
  project: Project
  index: number
  /** Where the disk lies on the desk when nothing is open (centre, in px). */
  home: Spot
  size: { w: number; h: number }
  /** Where it settles while its case study is out (centre, in px). */
  rest: Point
  state: DiskState
  z: number
  /** The area of the desk a disk may be thrown into. */
  bounds: DragBounds
  onOpen: (slug: string) => void
  onFront: (slug: string) => void
}

export default function Floppy({
  project,
  index,
  home,
  size,
  rest,
  state,
  z,
  bounds,
  onOpen,
  onFront,
}: FloppyProps) {
  const skin = SKINS[index % SKINS.length]
  const isOpen = state === 'open'
  const dimmed = state === 'dimmed'
  const reduce = useReducedMotion()

  // Every object on the desk is placed by transform alone. Nothing ever moves
  // by `left`/`top`: a changing layout box makes Motion's drag projection
  // compensate for the move, and disks wander off on every resize.
  const homeX = home.x - size.w / 2
  const homeY = home.y - size.h / 2

  const x = useMotionValue(homeX)
  const y = useMotionValue(homeY)
  const rotate = useMotionValue(home.rotate)

  const [grabbed, setGrabbed] = useState(false)
  /** Pointer position at press, for telling a click from a drag. */
  const press = useRef<Point | null>(null)
  /** Where the disk was lying when it was opened, so it can go back there. */
  const parked = useRef<Point>({ x: homeX, y: homeY })
  const wasOpen = useRef(false)
  /** Once the user has moved a disk, the layout stops owning its position. */
  const moved = useRef(false)

  useEffect(() => {
    const transition = reduce ? INSTANT : SPRING

    if (isOpen) {
      if (!wasOpen.current) {
        wasOpen.current = true
        parked.current = { x: x.get(), y: y.get() }
      }
      const out = [
        animate(x, rest.x - size.w / 2, transition),
        animate(y, rest.y - size.h / 2, transition),
        animate(rotate, -1.5, transition),
      ]
      return () => out.forEach((a) => a.stop())
    }

    if (wasOpen.current) {
      wasOpen.current = false
      const back = [
        animate(x, parked.current.x, transition),
        animate(y, parked.current.y, transition),
        animate(rotate, home.rotate, transition),
      ]
      return () => back.forEach((a) => a.stop())
    }

    // Idle: a disk the user has thrown stays thrown, only pulled back onto the
    // desk if the window shrank under it. Untouched disks follow the layout.
    if (moved.current) {
      x.set(clamp(x.get(), bounds.left, bounds.right))
      y.set(clamp(y.get(), bounds.top, bounds.bottom))
      return
    }
    const settle = [animate(x, homeX, transition), animate(y, homeY, transition)]
    return () => settle.forEach((a) => a.stop())
  }, [
    isOpen,
    rest.x,
    rest.y,
    homeX,
    homeY,
    home.rotate,
    size.w,
    size.h,
    bounds.left,
    bounds.right,
    bounds.top,
    bounds.bottom,
    reduce,
    x,
    y,
    rotate,
  ])

  return (
    <motion.div
      className={`floppy${grabbed ? ' is-grabbed' : ''}${isOpen ? ' is-open' : ''}`}
      data-finish={skin.finish}
      role="button"
      tabIndex={0}
      aria-label={`${project.title}, ${project.year}. Open case study.`}
      aria-expanded={isOpen}
      style={{
        x,
        y,
        rotate,
        zIndex: z,
        // @ts-expect-error -- custom properties are fine in a style object
        '--disk-w': `${size.w}px`,
        '--disk-h': `${size.h}px`,
        '--disk-scale': size.w / BASE_DISK_W,
        '--body': skin.body,
        '--body-hi': skin.hi,
        '--body-lo': skin.lo,
        '--accent': skin.accent,
        '--label-tilt': `${(index % 2 === 0 ? -1 : 1) * (0.4 + (index % 3) * 0.25)}deg`,
      }}
      animate={{
        opacity: dimmed ? 0.34 : 1,
        filter: dimmed ? 'blur(2px)' : 'blur(0px)',
      }}
      transition={reduce ? INSTANT : { duration: 0.32, ease: [0.22, 0.61, 0.36, 1] }}
      drag={!isOpen}
      dragConstraints={bounds}
      dragElastic={0.1}
      dragMomentum
      dragTransition={{ power: 0.2, timeConstant: 300, bounceStiffness: 280, bounceDamping: 36 }}
      onPointerDown={(event) => {
        press.current = { x: event.clientX, y: event.clientY }
        setGrabbed(true)
        onFront(project.slug)
      }}
      onPointerUp={(event) => {
        setGrabbed(false)
        const from = press.current
        press.current = null
        if (!from) return
        const travelled = Math.hypot(event.clientX - from.x, event.clientY - from.y)
        if (travelled <= DRAG_THRESHOLD) onOpen(project.slug)
        else moved.current = true
      }}
      onPointerCancel={() => {
        press.current = null
        setGrabbed(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(project.slug)
        }
      }}
    >
      <div className="floppy-shade">
        <div className="floppy-body">
          <div className="floppy-label">
            <span className="floppy-title">{project.title}</span>
            <span className="floppy-line">
              <em>{project.categories[0]}</em>
              {project.year}
            </span>
          </div>
          <span className="floppy-notch" />
          <span className="floppy-arrow" />
          <span className="floppy-shutter" />
        </div>
      </div>
    </motion.div>
  )
}
