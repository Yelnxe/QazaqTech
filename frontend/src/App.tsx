import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Term } from './data/terms'
import { fetchAllTerms } from './api'
import { useRoute } from './router'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LoadState from './components/LoadState'
import HomePage from './pages/HomePage'
import DictionaryPage from './pages/DictionaryPage'
import CategoriesPage from './pages/CategoriesPage'
import QuizPage from './pages/QuizPage'
import VscodePage from './pages/VscodePage'

function App() {
  const route = useRoute()

  // All terms are loaded ONCE here and shared with every page.
  // ~330 terms is small, so the category pages and the quiz can work with them instantly.
  const [terms, setTerms] = useState<Term[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [reload, setReload] = useState(0) // changing this number repeats the request ("Қайта көру")

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    fetchAllTerms(controller.signal)
      .then((data) => {
        setTerms(data)
        setStatus('ready')
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error')
        }
      })
    return () => controller.abort()
  }, [reload])

  // Scroll to the top when the user opens another page or category
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.page, route.categorySlug])

  // Pages that need the terms show "loading" or "cannot reach the server" first
  function needsTerms(page: ReactNode) {
    if (status !== 'ready') {
      return (
        <div className="pt-16">
          <LoadState status={status} onRetry={() => setReload(reload + 1)} />
        </div>
      )
    }
    return page
  }

  let content: ReactNode
  if (route.page === 'home') {
    content = <HomePage terms={terms} />
  } else if (route.page === 'dictionary') {
    content = needsTerms(<DictionaryPage terms={terms} categorySlug={route.categorySlug} routeQuery={route.query} />)
  } else if (route.page === 'categories') {
    content = needsTerms(<CategoriesPage terms={terms} />)
  } else if (route.page === 'quiz') {
    content = needsTerms(<QuizPage terms={terms} />)
  } else if (route.page === 'vscode') {
    content = <VscodePage />
  } else {
    content = (
      <section className="pt-16 text-center">
        <h1 className="text-3xl font-semibold">Бет табылмады</h1>
        <a href="#/" className="mt-4 inline-block text-accent hover:underline">Басты бетке оралу →</a>
      </section>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background glow: blurred green circles */}
      <div aria-hidden="true"
        className="pointer-events-none absolute -left-56 -top-40 h-[620px] w-[620px] rounded-full bg-[#2f4a1c] opacity-50 blur-[140px]" />
      <div aria-hidden="true"
        className="pointer-events-none absolute -right-64 top-96 h-[560px] w-[680px] rounded-full bg-[#3b5a1f] opacity-40 blur-[150px]" />

      <div className="relative mx-auto max-w-6xl px-6 pt-6">
        <Navbar page={route.page} />
        <main>{content}</main>
        <Footer />
      </div>
    </div>
  )
}

export default App
