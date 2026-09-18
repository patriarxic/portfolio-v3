import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import Desk, { NOTE_ID } from './Desk'
import Floppy, { type DiskState, type DragBounds, type Point, type Spot } from './Floppy'
import Insert, { type SheetBox } from './Insert'
import { projectBySlug, projects } from './projects'

const BASE_W = 178
const BASE_H = 184
const NOTE_W = 156
const NOTE_H = 152

/** The narrow breakpoint: below this the desk stacks instead of spreading. */
const NARROW = 760

/**
 * Resting places, as fractions of the desk, hand-placed rather than gridded.
 * A disk with no spot of its own falls back onto someone else's (`index %`),
 * so there is one entry here per case study — loose rows that overlap a little,
 * because a desk with thirteen disks on it should look like a pile.
 */
const WIDE_SPOTS: Spot[] = [
  { x: 0.145, y: 0.25, rotate: -9 },
  { x: 0.285, y: 0.155, rotate: 5 },
  { x: 0.43, y: 0.235, rotate: -4 },
  { x: 0.57, y: 0.145, rotate: 8 },
  { x: 0.715, y: 0.245, rotate: -6 },
  { x: 0.86, y: 0.165, rotate: 4.5 },
  { x: 0.205, y: 0.5, rotate: 6.5 },
  { x: 0.35, y: 0.6, rotate: -7 },
  { x: 0.5, y: 0.475, rotate: 3 },
  { x: 0.645, y: 0.575, rotate: -5.5 },
  { x: 0.795, y: 0.48, rotate: 7 },
  { x: 0.9, y: 0.7, rotate: -3.5 },
  { x: 0.47, y: 0.81, rotate: 5.5 },
]
const WIDE_NOTE: Spot = { x: 0.15, y: 0.79, rotate: 4 }

/**
 * A phone is too narrow to scatter freely: two disks fit side by side and no
 * more, so the tight desk is seven loose rows of two. The note takes the
 * fourteenth slot rather than being dropped on top of a disk, and the last row
 * stops short of the nameplate in the bottom-left corner.
 */
const TIGHT_SPOTS: Spot[] = [
  { x: 0.28, y: 0.08, rotate: -7 },
  { x: 0.71, y: 0.1, rotate: 5 },
  { x: 0.25, y: 0.21, rotate: 4 },
  { x: 0.69, y: 0.225, rotate: -6 },
  { x: 0.3, y: 0.34, rotate: 6.5 },
  { x: 0.72, y: 0.355, rotate: -4 },
  { x: 0.26, y: 0.47, rotate: -8 },
  { x: 0.7, y: 0.485, rotate: 6 },
  { x: 0.31, y: 0.6, rotate: 3.5 },
  { x: 0.68, y: 0.615, rotate: -5 },
  { x: 0.255, y: 0.73, rotate: 6.5 },
  { x: 0.715, y: 0.745, rotate: -3 },
  { x: 0.295, y: 0.86, rotate: 5 },
]
const TIGHT_NOTE: Spot = { x: 0.72, y: 0.875, rotate: 4 }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

type Layout = {
  disk: { w: number; h: number }
  note: { w: number; h: number }
  spots: Spot[]
  notePlace: Spot
  /** The area a disk, or the note, may be dragged into. */
  bounds: DragBounds
  noteBounds: DragBounds
  /** Where the open disk settles. */
  rest: Point
  sheet: SheetBox
  /** How far the sheet is tucked under the disk before it slides out. */
  from: Point
}

/** Keeps every object on the desk, whatever the throw. */
const EDGE = 14

/** Paper proportions and the most sheet any desk gets. */
const PAPER_RATIO = 1.32
/** What a short case study actually comes to, used to place the top edge. */
const TYPICAL_RATIO = 1.17
const MAX_SHEET_W = 620
const MAX_SHEET_H = 820

/**
 * Objects are placed by transform from the desk's origin, so the desk area is
 * the drag area. Handed to Motion as plain numbers rather than a ref: a ref
 * makes Motion measure the DOM, and it mis-measures under StrictMode.
 */
function boundsFor(w: number, h: number, vw: number, vh: number): DragBounds {
  return {
    left: EDGE,
    right: Math.max(EDGE, vw - EDGE - w),
    top: EDGE,
    bottom: Math.max(EDGE, vh - EDGE - h),
  }
}

function computeLayout(vw: number, vh: number): Layout {
  const narrow = vw < NARROW
  const scale = clamp(Math.min(vw / 1180, vh / 880), 0.6, 1.08)
  const diskW = Math.round(BASE_W * scale)
  const diskH = Math.round(BASE_H * scale)
  const noteW = Math.round(NOTE_W * scale)
  const noteH = Math.round(NOTE_H * scale)

  const place = (spot: Spot, w: number, h: number): Spot => ({
    x: clamp(spot.x * vw, w / 2 + 10, vw - w / 2 - 10),
    y: clamp(spot.y * vh, h / 2 + 10, vh - h / 2 - 10),
    rotate: spot.rotate,
  })

  const spots = (narrow ? TIGHT_SPOTS : WIDE_SPOTS).map((spot) => place(spot, diskW, diskH))
  const notePlace = place(narrow ? TIGHT_NOTE : WIDE_NOTE, noteW, noteH)
  const bounds = boundsFor(diskW, diskH, vw, vh)
  const noteBounds = boundsFor(noteW, noteH, vw, vh)

  if (narrow) {
    const margin = 13
    const sheetW = vw - margin * 2
    const sheetH = Math.min(vh - margin * 2 - diskH * 0.5, sheetW * 1.9)
    const top = vh - sheetH - margin
    const em = clamp(sheetW / 31, 12.5, 15.5)
    return {
      disk: { w: diskW, h: diskH },
      note: { w: noteW, h: noteH },
      spots,
      notePlace,
      bounds,
      noteBounds,
      rest: { x: vw * 0.5, y: top - diskH * 0.34 },
      sheet: {
        left: margin,
        top,
        width: sheetW,
        minHeight: Math.round(Math.min(sheetH, sheetW * 1.1)),
        maxHeight: Math.round(sheetH),
        em,
        gutter: 2.1 * em,
      },
      from: { x: 0, y: -diskH * 0.5 },
    }
  }

  // The paper is as wide as the desk allows, in portrait proportion, with the
  // disk parked on its top-left corner. Its height follows the case study.
  const overlap = Math.round(diskW * 0.34)
  const roomH = Math.min(vh * 0.86, MAX_SHEET_H)
  const roomW = vw - diskW - 72 + overlap
  const sheetW = Math.round(clamp(Math.min(roomH / PAPER_RATIO, roomW, MAX_SHEET_W), 300, MAX_SHEET_W))
  const em = clamp(sheetW / 36, 11.5, 16.5)
  const left = Math.max(16, (vw - (diskW + sheetW - overlap)) / 2)
  // anchored, not centred: the top edge has to meet the disk, and the sheet
  // grows downward from there. TYPICAL is what a short case study comes to.
  const top = Math.max(16, (vh - Math.min(roomH, sheetW * TYPICAL_RATIO)) / 2)

  return {
    disk: { w: diskW, h: diskH },
    note: { w: noteW, h: noteH },
    spots,
    notePlace,
    bounds,
    noteBounds,
    rest: { x: left + diskW / 2, y: top + diskH * 0.42 },
    sheet: {
      left: left + diskW - overlap,
      top,
      width: sheetW,
      minHeight: Math.round(sheetW * 0.92),
      maxHeight: Math.round(Math.min(roomH, vh - top - 16)),
      em,
      // clear the disk, then leave a margin wide enough to read against
      gutter: overlap + 1.6 * em,
    },
    from: { x: -(overlap + 26), y: 12 },
  }
}

const readViewport = () => ({
  w: document.documentElement.clientWidth,
  h: document.documentElement.clientHeight,
})

/**
 * Watches the document box rather than trusting `resize` alone: mobile browser
 * chrome and embedded viewports both change size without always firing it.
 */
function useViewport() {
  const [size, setSize] = useState(readViewport)

  useEffect(() => {
    const update = () =>
      setSize((prev) => {
        const next = readViewport()
        return prev.w === next.w && prev.h === next.h ? prev : next
      })

    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    window.visualViewport?.addEventListener('resize', update)
    update()

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])

  return size
}

/**
 * Every case study has a real URL: `/projects/<slug>`, with the bare desk at
 * the root. Deep links therefore need a host that serves index.html for unknown
 * paths — see public/_redirects.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '')
const ROOT = `${BASE}/`
const PREFIX = `${BASE}/projects/`

/** `/projects/signal` -> `signal`, but only if that is really a project. */
function slugFromPath(): string | null {
  const path = decodeURIComponent(window.location.pathname)
  if (!path.startsWith(PREFIX)) return null
  const slug = path.slice(PREFIX.length).replace(/\/+$/, '').trim()
  return projectBySlug.has(slug) ? slug : null
}

const urlFor = (slug: string | null) =>
  (slug === null ? ROOT : PREFIX + slug) + window.location.search

/**
 * The desk used to live at `/#signal`. Old links still work: the hash is
 * swapped for the path once, on boot, without leaving an entry behind. An
 * address under /projects that names nothing falls back to the bare desk.
 */
function normaliseUrl() {
  const hash = decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).trim()
  if (hash && projectBySlug.has(hash)) {
    window.history.replaceState(null, '', urlFor(hash))
    return
  }
  if (hash) {
    window.history.replaceState(null, '', urlFor(slugFromPath()))
    return
  }
  const path = decodeURIComponent(window.location.pathname)
  if (path !== ROOT && slugFromPath() === null) {
    window.history.replaceState(null, '', urlFor(null))
  }
}

normaliseUrl()

export default function App() {
  const { w, h } = useViewport()
  const layout = useMemo(() => computeLayout(w, h), [w, h])

  const [openSlug, setOpenSlug] = useState<string | null>(slugFromPath)
  const [front, setFront] = useState<string | null>(null)

  const open = useMemo(() => (openSlug ? projectBySlug.get(openSlug) ?? null : null), [openSlug])

  // the address bar is the single shareable handle on the state machine
  useEffect(() => {
    const sync = () => setOpenSlug(slugFromPath())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  /** Moves both halves of the state at once: React's, and the browser's. */
  const go = useCallback((slug: string | null) => {
    setOpenSlug(slug)
    if (window.location.pathname !== urlFor(slug).split('?')[0]) {
      window.history.pushState(null, '', urlFor(slug))
    }
  }, [])

  const close = useCallback(() => go(null), [go])

  const toggle = useCallback(
    (slug: string) => go(slug === openSlug ? null : slug),
    [openSlug, go],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openSlug) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openSlug, close])

  return (
    <Desk
      sticky={{ ...layout.notePlace, ...layout.note }}
      stickyBounds={layout.noteBounds}
      stickyZ={front === NOTE_ID ? 30 : 8}
      dimmed={openSlug !== null}
      isOpen={openSlug !== null}
      onFront={setFront}
      onBackdrop={close}
    >
      {projects.map((project, index) => {
        const state: DiskState =
          project.slug === openSlug ? 'open' : openSlug === null ? 'idle' : 'dimmed'
        const z = state === 'open' ? 50 : front === project.slug ? 30 : 10 + index
        return (
          <Floppy
            key={project.slug}
            project={project}
            index={index}
            home={layout.spots[index % layout.spots.length]}
            size={layout.disk}
            rest={layout.rest}
            state={state}
            z={z}
            bounds={layout.bounds}
            onOpen={toggle}
            onFront={setFront}
          />
        )
      })}

      <AnimatePresence mode="wait">
        {open && (
          <Insert
            key={open.slug}
            project={open}
            box={layout.sheet}
            from={layout.from}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </Desk>
  )
}
