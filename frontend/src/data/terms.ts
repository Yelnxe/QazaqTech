// One IT term, exactly as the backend sends it in JSON.
export type Term = {
  id: number
  englishTerm: string
  kazakhTranslation: string
  kazakhExplanation: string
  category: string
  example: string | null
  tags: string[]
  createdAt: string
}

// A category has a short Latin "slug" for the address bar (#/dictionary/web)
// and the Kazakh name that is stored in the database.
export type Category = {
  slug: string
  name: string
  description: string
}

export const CATEGORIES: Category[] = [
  { slug: 'programming', name: 'Бағдарламалау', description: 'Айнымалы, класс, цикл, рекурсия' },
  { slug: 'software-engineering', name: 'Бағдарламалық инженерия', description: 'Талаптар, тестілеу, Git, Agile' },
  { slug: 'web', name: 'Веб-әзірлеу', description: 'Frontend, API, HTML, CSS' },
  { slug: 'databases', name: 'Дерекқорлар', description: 'SQL, кесте, кілт, транзакция' },
  { slug: 'networking', name: 'Желілер', description: 'IP, DNS, маршрутизатор, протокол' },
  { slug: 'security', name: 'Киберқауіпсіздік', description: 'Шифрлау, фишинг, осалдық' },
  { slug: 'ai', name: 'Жасанды интеллект', description: 'Нейрондық желі, модель, оқыту' },
  { slug: 'devops', name: 'DevOps және бұлт', description: 'Контейнер, CI/CD, бұлт' },
]

// Returns the category with this slug, or null if there is none.
export function findCategoryBySlug(slug: string | null): Category | null {
  if (slug === null) {
    return null
  }
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].slug === slug) {
      return CATEGORIES[i]
    }
  }
  return null
}

// Counts how many terms belong to the given category name.
export function countInCategory(terms: Term[], categoryName: string): number {
  let count = 0
  for (let i = 0; i < terms.length; i++) {
    if (terms[i].category === categoryName) {
      count++
    }
  }
  return count
}

// Returns only the terms of one category. null means "all categories".
export function termsOfCategory(terms: Term[], categoryName: string | null): Term[] {
  if (categoryName === null) {
    return terms
  }
  const result: Term[] = []
  for (let i = 0; i < terms.length; i++) {
    if (terms[i].category === categoryName) {
      result.push(terms[i])
    }
  }
  return result
}
