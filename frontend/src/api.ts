import type { Term } from './data/terms'

// 127.0.0.1 instead of "localhost": on some Windows machines "localhost" goes to IPv6 first.
// To use another address, create frontend/.env with VITE_API_URL=http://...
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8080'

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(API_URL + path, { signal })
  if (!response.ok) {
    throw new Error('Server error: ' + response.status)
  }
  return (await response.json()) as T
}

// GET /api/terms: every term, sorted by English name.
export function fetchAllTerms(signal?: AbortSignal): Promise<Term[]> {
  return getJson<Term[]>('/api/terms', signal)
}

// GET /api/terms/search?word=...&category=...: best matches first.
// The backend searches English name, Kazakh translation, tags and explanation.
export function searchTerms(word: string, category: string | null, signal?: AbortSignal): Promise<Term[]> {
  let path = '/api/terms/search?word=' + encodeURIComponent(word)
  if (category !== null) {
    path = path + '&category=' + encodeURIComponent(category)
  }
  return getJson<Term[]>(path, signal)
}
