import type { Term } from '../data/terms'

// Kazakh letters and their closest plain Cyrillic letter.
// Then "мурагерлик" (typed without a Kazakh keyboard) equals "Мұрагерлік".
const KAZAKH_LETTERS = 'әғқңөұүһіё'
const PLAIN_LETTERS = 'агкноуухие'

/**
 * Makes text easy to compare. The same rules as TextNormalizer.java in the backend:
 *   "Мұрагерлік"  -> "мурагерлик"
 *   " Front-End " -> "front end"
 *   "Node.JS"     -> "node js"
 */
export function normalize(text: string): string {
  // NFD splits letters like "é" into "e" + an accent mark; the regex then removes the marks.
  const lower = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

  let result = ''
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i]
    const index = KAZAKH_LETTERS.indexOf(ch)
    if (index !== -1) {
      result = result + PLAIN_LETTERS[index]
    } else {
      result = result + ch
    }
  }

  // Every run of characters that are not letters or digits becomes one space.
  return result.replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

/**
 * Search in the browser, used only when the backend search request fails.
 * A term matches when its English name, Kazakh translation, tags or explanation
 * contains the typed text (after normalize). English and Kazakh name matches come first.
 */
export function localSearch(terms: Term[], query: string): Term[] {
  const text = normalize(query)
  if (text === '') {
    return []
  }
  const nameMatches: Term[] = []
  const otherMatches: Term[] = []

  for (let i = 0; i < terms.length; i++) {
    const t = terms[i]
    const names = normalize(t.englishTerm) + ' | ' + normalize(t.kazakhTranslation)
    const rest = normalize(t.tags.join(' , ')) + ' | ' + normalize(t.kazakhExplanation)
    if (names.includes(text)) {
      nameMatches.push(t)
    } else if (rest.includes(text)) {
      otherMatches.push(t)
    }
  }
  return nameMatches.concat(otherMatches)
}

/** Returns a new array with the same items in random order (Fisher–Yates shuffle). */
export function shuffle<T>(items: T[]): T[] {
  const arr = items.slice() // copy, so the original array is not changed
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)) // random index from 0 to i
    const temp = arr[i]
    arr[i] = arr[j]
    arr[j] = temp
  }
  return arr
}
