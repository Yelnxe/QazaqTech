import { CATEGORIES, countInCategory } from '../data/terms'
import type { Term } from '../data/terms'
import { dictionaryLink } from '../router'

type CategoryTabsProps = {
  terms: Term[]
  selectedSlug: string | null // null = "Барлығы"
  query: string // kept in the links, so switching category keeps the search text
}

// A row of tabs. Each tab is a real link to that category's page (#/dictionary/<slug>).
function CategoryTabs({ terms, selectedSlug, query }: CategoryTabsProps) {
  function tabClass(active: boolean): string {
    return (
      'inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm ' +
      (active
        ? 'border-accent bg-accent font-semibold text-ink'
        : 'border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:text-white')
    )
  }

  return (
    // On a phone the row scrolls sideways instead of wrapping into many lines
    <nav aria-label="Санаттар" className="-mx-6 overflow-x-auto px-6 pb-2">
      <div className="flex gap-2">
        <a
          href={dictionaryLink(null, query)}
          aria-current={selectedSlug === null ? 'page' : undefined}
          className={tabClass(selectedSlug === null)}
        >
          Барлығы <span className="opacity-60">{terms.length}</span>
        </a>
        {CATEGORIES.map((category) => (
          <a
            key={category.slug}
            href={dictionaryLink(category.slug, query)}
            aria-current={selectedSlug === category.slug ? 'page' : undefined}
            className={tabClass(selectedSlug === category.slug)}
          >
            {category.name} <span className="opacity-60">{countInCategory(terms, category.name)}</span>
          </a>
        ))}
      </div>
    </nav>
  )
}

export default CategoryTabs
