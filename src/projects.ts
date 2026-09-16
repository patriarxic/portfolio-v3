import { parseProject } from './markdown'
import type { Project } from './types'

/** Every case study is inlined at build time — the site never fetches anything. */
const files = import.meta.glob('../projects/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/** Reading order on the desk. Anything not listed falls in after, alphabetically. */
const ORDER = [
  'up-hellas',
  'akoloutho',
  'stratakis-lab',
  'sales-offer',
  'tarot',
  'fitpass-venues',
  'textures-atlas',
  'spinzy',
  'benefit-card',
  'cipher',
  'signet',
  'simplepad',
  'favigo',
]

const rank = (slug: string) => {
  const i = ORDER.indexOf(slug)
  return i === -1 ? ORDER.length : i
}

export const projects: Project[] = Object.entries(files)
  .map(([path, raw]) => parseProject(raw, path))
  .sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug))

export const projectBySlug = new Map(projects.map((p) => [p.slug, p]))
