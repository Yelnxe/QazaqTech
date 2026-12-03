import { useEffect, useState } from 'react'

/*
 * A very small router based on the part of the address after "#".
 * We do not need an extra library for 5 pages.
 *
 *   #/                         -> home page
 *   #/dictionary               -> all terms
 *   #/dictionary/web           -> one category (slug "web")
 *   #/dictionary/web?q=api     -> search "api" inside that category
 *   #/categories               -> list of categories
 *   #/quiz                     -> quiz
 *   #/vscode                   -> VS Code extension page
 *
 * Why "#"? Changing the part after "#" never reloads the page and needs no server setup.
 */

export type PageName = 'home' | 'dictionary' | 'categories' | 'quiz' | 'vscode' | 'notfound'

export type Route = {
  page: PageName
  categorySlug: string | null // only for the dictionary page
  query: string // search text from ?q=
}

export function parseHash(hash: string): Route {
  // "#/dictionary/web?q=api" -> path "/dictionary/web", search "q=api"
  let text = hash.startsWith('#') ? hash.substring(1) : hash
  let search = ''
  const questionMark = text.indexOf('?')
  if (questionMark !== -1) {
    search = text.substring(questionMark + 1)
    text = text.substring(0, questionMark)
  }

  const query = new URLSearchParams(search).get('q') ?? ''
  const parts = text.split('/').filter((part) => part !== '') // "/dictionary/web" -> ["dictionary", "web"]

  if (parts.length === 0) {
    return { page: 'home', categorySlug: null, query: '' }
  }
  if (parts[0] === 'dictionary') {
    const slug = parts.length > 1 ? parts[1] : null
    return { page: 'dictionary', categorySlug: slug, query }
  }
  if (parts[0] === 'categories') {
    return { page: 'categories', categorySlug: null, query: '' }
  }
  if (parts[0] === 'quiz') {
    return { page: 'quiz', categorySlug: null, query: '' }
  }
  if (parts[0] === 'vscode') {
    return { page: 'vscode', categorySlug: null, query: '' }
  }
  return { page: 'notfound', categorySlug: null, query: '' }
}

// Builds a dictionary address, for example dictionaryLink('web', 'api') -> "#/dictionary/web?q=api"
export function dictionaryLink(slug: string | null, query: string): string {
  let link = '#/dictionary'
  if (slug !== null) {
    link = link + '/' + slug
  }
  if (query.trim() !== '') {
    link = link + '?q=' + encodeURIComponent(query.trim())
  }
  return link
}

// React hook: gives the current route and re-renders the app when the address changes.
export function useRoute(): Route {
  const [route, setRoute] = useState(parseHash(window.location.hash))

  useEffect(() => {
    function handleChange() {
      setRoute(parseHash(window.location.hash))
    }
    window.addEventListener('hashchange', handleChange)
    return () => window.removeEventListener('hashchange', handleChange)
  }, [])

  return route
}
