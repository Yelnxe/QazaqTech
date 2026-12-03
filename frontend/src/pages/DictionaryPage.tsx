import { useEffect, useState } from 'react'
import { findCategoryBySlug, termsOfCategory } from '../data/terms'
import type { Term } from '../data/terms'
import { searchTerms } from '../api'
import { dictionaryLink } from '../router'
import { localSearch } from '../utils/text'
import CategoryTabs from '../components/CategoryTabs'
import TermCard from '../components/TermCard'

type DictionaryPageProps = {
  terms: Term[] // all terms, loaded once by App
  categorySlug: string | null // from the address, e.g. "web"; null = all categories
  routeQuery: string // from the address, e.g. ?q=api
}

function DictionaryPage({ terms, categorySlug, routeQuery }: DictionaryPageProps) {
  const [query, setQuery] = useState(routeQuery)
  // null = no search running (show the whole category). An array = search results.
  const [searchResults, setSearchResults] = useState<Term[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [offline, setOffline] = useState(false) // true when the backend search failed and we searched in the browser

  const category = findCategoryBySlug(categorySlug)
  const categoryName = category === null ? null : category.name
  const text = query.trim()

  // The address changed (for example, the home page search sent "?q=..."): copy it into the input.
  useEffect(() => {
    setQuery(routeQuery)
  }, [routeQuery])

  // Keep the address in sync while typing, so the page can be refreshed or shared.
  // replaceState changes the address without adding a "Back" step for every letter.
  useEffect(() => {
    window.history.replaceState(null, '', dictionaryLink(categorySlug, query))
  }, [query, categorySlug])

  // Ask the backend to search. Wait 250 ms after the last key press so we do not send a request per letter.
  useEffect(() => {
    if (text === '') {
      setSearchResults(null)
      setSearching(false)
      return
    }

    const controller = new AbortController()
    setSearching(true)

    const timer = setTimeout(() => {
      searchTerms(text, categoryName, controller.signal)
        .then((data) => {
          setSearchResults(data)
          setOffline(false)
          setSearching(false)
        })
        .catch((error) => {
          if (error.name === 'AbortError') {
            return // a newer search replaced this one
          }
          // Backend search failed: search the already loaded terms in the browser instead.
          setSearchResults(localSearch(termsOfCategory(terms, categoryName), text))
          setOffline(true)
          setSearching(false)
        })
    }, 250)

    // Runs when the user types again before 250 ms: cancel the old timer and request.
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text, categoryName, terms])

  // Unknown category in the address, e.g. #/dictionary/abc
  if (categorySlug !== null && category === null) {
    return (
      <section className="pt-16 text-center">
        <h1 className="text-3xl font-semibold">Санат табылмады</h1>
        <a href="#/dictionary" className="mt-4 inline-block text-accent hover:underline">Барлық терминдерге өту →</a>
      </section>
    )
  }

  const shown = searchResults !== null ? searchResults : termsOfCategory(terms, categoryName)

  return (
    <section className="pt-14">
      <p className="text-xs uppercase tracking-[0.2em] text-white/50">Сөздік</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        {category === null ? 'Барлық терминдер' : category.name}
      </h1>
      {category !== null && <p className="mt-2 text-white/60">{category.description}</p>}

      {/* Search box */}
      <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-full border border-accent/35 bg-white/5 py-2 pl-5 pr-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa894" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <label htmlFor="dictionary-search" className="sr-only">Терминді іздеу</label>
        <input
          id="dictionary-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={category === null ? 'Ағылшынша, қазақша немесе синоним…' : category.name + ' ішінен іздеу…'}
          className="h-11 min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
        />
        {query !== '' && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="min-h-11 rounded-full px-4 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            Тазалау
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="mt-6">
        <CategoryTabs terms={terms} selectedSlug={categorySlug} query={query} />
      </div>

      {/* Result count */}
      <p className="mt-6 text-sm text-white/60" aria-live="polite">
        {searching
          ? 'Іздеуде…'
          : text === ''
            ? shown.length + ' термин'
            : '«' + text + '» бойынша ' + shown.length + ' нәтиже'}
        {offline && !searching && ' (сервер іздеуі қолжетімсіз, браузерде ізделді)'}
      </p>

      {/* Results */}
      {shown.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((term) => (
            <TermCard key={term.id} term={term} />
          ))}
        </div>
      ) : (
        !searching && (
          <div className="mt-10 rounded-3xl border border-dashed border-white/15 p-10 text-center text-white/70">
            <p>«{text}» табылмады.</p>
            <p className="mt-2 text-sm text-white/50">
              Басқа сөзді, қазақша аударманы немесе синонимді жазып көріңіз.
            </p>
            {category !== null && (
              <a href={dictionaryLink(null, query)} className="mt-4 inline-block text-accent hover:underline">
                Барлық санаттардан іздеу →
              </a>
            )}
          </div>
        )
      )}
    </section>
  )
}

export default DictionaryPage
