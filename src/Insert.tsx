import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { Point } from './Floppy'
import type { Project } from './types'

export type SheetBox = {
  left: number
  top: number
  width: number
  minHeight: number
  maxHeight: number
  /** Type size for the whole sheet; everything on it is set in em. */
  em: number
  /** Left margin, wide enough to clear the disk parked on the corner. */
  gutter: number
}

type InsertProps = {
  project: Project
  box: SheetBox
  /** Offset the sheet starts from, i.e. still tucked under the disk. */
  from: Point
  onClose: () => void
}

/** Stable per-stamp tilt, so a sheet looks the same every time it comes out. */
function tilt(seed: string, index: number) {
  let hash = index * 31
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 33 + seed.charCodeAt(i)) % 997
  return (hash % 500) / 100 - 2.5
}

export default function Insert({ project, box, from, onClose }: InsertProps) {
  const reduce = useReducedMotion()
  const sheet = useRef<HTMLElement>(null)

  useEffect(() => {
    sheet.current?.focus({ preventScroll: true })
  }, [])

  const transition = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 230, damping: 30, mass: 0.85 }

  return (
    <motion.article
      ref={sheet}
      className="sheet"
      tabIndex={-1}
      aria-label={`${project.title} case study`}
      style={{
        left: box.left,
        top: box.top,
        width: box.width,
        minHeight: box.minHeight,
        maxHeight: box.maxHeight,
        // @ts-expect-error -- custom properties are fine in a style object
        '--sheet-em': `${box.em}px`,
        '--sheet-gutter': `${box.gutter}px`,
      }}
      initial={{ x: from.x, y: from.y, rotate: -1.4, opacity: 0 }}
      animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
      exit={{
        x: from.x * 0.8,
        y: from.y * 0.8,
        rotate: -1,
        opacity: 0,
        transition: reduce ? { duration: 0 } : { duration: 0.22, ease: [0.4, 0, 1, 1] },
      }}
      transition={transition}
    >
      <button className="sheet-edge" onClick={onClose} aria-label="Put the sheet back">
        <span>Push back</span>
      </button>

      <header className="sheet-head">
        <h1>{project.title}</h1>
        <span className="sheet-year">
          {project.featured && (
            <span className="sheet-star" aria-hidden="true">
              ★
            </span>
          )}
          {project.year}
        </span>
      </header>
      <p className="sheet-role">{project.role}</p>

      {project.categories.length > 0 && (
        <div className="stamps">
          {project.categories.map((category, i) => (
            <span
              key={category}
              className="stamp"
              data-cat={category}
              style={{ ['--stamp-tilt' as string]: `${tilt(project.slug, i)}deg` }}
            >
              {category}
            </span>
          ))}
        </div>
      )}

      {/* Bodies are authored in this repo and rendered at build time. */}
      <div className="sheet-body" dangerouslySetInnerHTML={{ __html: project.body }} />

      <footer className="sheet-foot">
        <span className="sheet-stack">{project.stack.join(' · ')}</span>
        {project.links.live && (
          <a className="sheet-link" href={project.links.live} target="_blank" rel="noreferrer">
            Visit <span aria-hidden="true">↗</span>
          </a>
        )}
      </footer>
    </motion.article>
  )
}
