import { CATEGORIES, countInCategory } from '../data/terms'
import type { Term } from '../data/terms'
import { dictionaryLink } from '../router'

type CategoryGridProps = {
  terms: Term[] // used only to show how many terms each category has
}

// 8 cards, one per category. Each card opens that category's own page.
function CategoryGrid({ terms }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CATEGORIES.map((category) => (
        <a
          key={category.slug}
          href={dictionaryLink(category.slug, '')}
          className="group flex flex-col rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-accent/40 hover:bg-white/[0.07]"
        >
          <span className="text-sm text-accent">{countInCategory(terms, category.name)} термин</span>
          <span className="mt-2 text-lg font-semibold text-white">{category.name}</span>
          <span className="mt-1 text-sm text-white/60">{category.description}</span>
          <span className="mt-5 text-sm text-white/70 group-hover:text-white">Ашу →</span>
        </a>
      ))}
    </div>
  )
}

export default CategoryGrid
