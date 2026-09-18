import { load } from 'js-yaml'
import { marked } from 'marked'
import { CATEGORIES, type Category, type Project } from './types'

/** Captures the YAML between the opening and closing `---` lines, then the body. */
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?([\s\S]*)$/

function fail(file: string, message: string): never {
  throw new Error(`${file}: ${message}`)
}

function str(file: string, field: string, value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') fail(file, `\`${field}\` must be a non-empty string`)
  return value.trim()
}

function strList(file: string, field: string, value: unknown): string[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) fail(file, `\`${field}\` must be a list`)
  return value.map((item, i) => str(file, `${field}[${i}]`, item))
}

function categories(file: string, value: unknown): Category[] {
  return strList(file, 'categories', value).map((item) => {
    const found = CATEGORIES.find((c) => c === item.toLowerCase())
    if (!found) fail(file, `unknown category "${item}" (allowed: ${CATEGORIES.join(', ')})`)
    return found
  })
}

export function parseProject(raw: string, file: string): Project {
  const match = FRONTMATTER.exec(raw.replace(/^\uFEFF/, '').trimStart())
  if (!match) fail(file, 'missing a `---` frontmatter block')

  const front = load(match[1])
  if (front === null || typeof front !== 'object' || Array.isArray(front)) {
    fail(file, 'frontmatter must be a YAML mapping')
  }
  const data = front as Record<string, unknown>

  const year = Number(data.year)
  if (!Number.isFinite(year)) fail(file, '`year` must be a number')

  const links = (data.links ?? {}) as Record<string, unknown>
  if (typeof links !== 'object' || Array.isArray(links)) fail(file, '`links` must be a mapping')

  return {
    title: str(file, 'title', data.title),
    slug: str(file, 'slug', data.slug),
    year,
    role: str(file, 'role', data.role),
    categories: categories(file, data.categories),
    stack: strList(file, 'stack', data.stack),
    links: { live: links.live === undefined ? undefined : str(file, 'links.live', links.live) },
    featured: data.featured === true,
    body: marked.parse(match[2].trim(), { async: false, gfm: true }),
  }
}
