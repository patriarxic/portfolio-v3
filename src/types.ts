/** The only categories a project may declare. */
export const CATEGORIES = ['website', 'product', 'ui/ux', 'dev', 'brand'] as const

export type Category = (typeof CATEGORIES)[number]

export type Project = {
  title: string
  slug: string
  year: number
  role: string
  categories: Category[]
  stack: string[]
  links: { live?: string }
  /** Marked on the desk with a foil star. */
  featured: boolean
  /** Body markdown, already rendered to HTML. */
  body: string
}
