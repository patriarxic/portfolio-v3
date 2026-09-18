import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import Clock from './Clock'
import type { DragBounds, Spot } from './Floppy'

/** The only place identity lives. Edit these three lines, not an about page. */
const ME = {
  name: 'Fotis',
  note: 'Design & front-end. Client work, tools and experiments — one desk.',
  contact: 'fotios.pechlivanis@gmail.com',
}

/** The sticky note competes with the disks for the top of the pile. */
export const NOTE_ID = '__note'

/** Unscaled note width, the yardstick for scaling its type with it. */
const NOTE_BASE_W = 156

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

type StickySpot = Spot & { w: number; h: number }

type DeskProps = {
  sticky: StickySpot
  stickyBounds: DragBounds
  stickyZ: number
  dimmed: boolean
  isOpen: boolean
  onFront: (id: string) => void
  onBackdrop: () => void
  children: ReactNode
}

export default function Desk({
  sticky,
  stickyBounds,
  stickyZ,
  dimmed,
  isOpen,
  onFront,
  onBackdrop,
  children,
}: DeskProps) {
  return (
    <div
      className="desk"
      onPointerDown={(event) => {
        // only a press on the bare surface, never one that bubbled off an object
        if (event.target === event.currentTarget) onBackdrop()
      }}
    >
      {children}

      <StickyNote
        spot={sticky}
        bounds={stickyBounds}
        z={stickyZ}
        dimmed={dimmed}
        onFront={onFront}
      />

      <div className="nameplate">
        <b>{ME.name}</b>
        <span>Selected work</span>
      </div>

      <Clock />

      <p className="hint">{isOpen ? 'Esc to put it back' : 'Drag the disks · click one to read'}</p>
    </div>
  )
}

type StickyProps = {
  spot: StickySpot
  bounds: DragBounds
  z: number
  dimmed: boolean
  onFront: (id: string) => void
}

function StickyNote({ spot, bounds, z, dimmed, onFront }: StickyProps) {
  const [grabbed, setGrabbed] = useState(false)
  const reduce = useReducedMotion()

  // placed by transform, like everything else on the desk (see Floppy)
  const homeX = spot.x - spot.w / 2
  const homeY = spot.y - spot.h / 2
  const x = useMotionValue(homeX)
  const y = useMotionValue(homeY)
  const moved = useRef(false)

  useEffect(() => {
    if (moved.current) {
      x.set(clamp(x.get(), bounds.left, bounds.right))
      y.set(clamp(y.get(), bounds.top, bounds.bottom))
      return
    }
    const transition = reduce
      ? { duration: 0 }
      : ({ type: 'spring', stiffness: 220, damping: 26, mass: 0.9 } as const)
    const settle = [animate(x, homeX, transition), animate(y, homeY, transition)]
    return () => settle.forEach((a) => a.stop())
  }, [homeX, homeY, bounds.left, bounds.right, bounds.top, bounds.bottom, reduce, x, y])

  return (
    <motion.div
      className={`sticky${grabbed ? ' is-grabbed' : ''}`}
      style={{
        x,
        y,
        rotate: spot.rotate,
        zIndex: z,
        // @ts-expect-error -- custom properties are fine in a style object
        '--note-w': `${spot.w}px`,
        '--note-h': `${spot.h}px`,
        '--note-scale': spot.w / NOTE_BASE_W,
      }}
      animate={{ opacity: dimmed ? 0.34 : 1, filter: dimmed ? 'blur(2px)' : 'blur(0px)' }}
      transition={reduce ? { duration: 0 } : { duration: 0.32, ease: [0.22, 0.61, 0.36, 1] }}
      drag
      dragConstraints={bounds}
      dragElastic={0.1}
      dragMomentum
      dragTransition={{ power: 0.18, timeConstant: 280, bounceStiffness: 280, bounceDamping: 36 }}
      onPointerDown={() => {
        setGrabbed(true)
        onFront(NOTE_ID)
      }}
      onPointerUp={() => setGrabbed(false)}
      onPointerCancel={() => setGrabbed(false)}
      onDragEnd={() => {
        moved.current = true
      }}
    >
      <h2>{ME.name}</h2>
      <p>{ME.note}</p>
      <a href={`mailto:${ME.contact}`} onPointerDown={(event) => event.stopPropagation()}>
        {ME.contact}
      </a>
    </motion.div>
  )
}
