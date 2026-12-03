import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Term } from '../data/terms'
import { dictionaryLink } from '../router'
import CategoryGrid from '../components/CategoryGrid'

type HomePageProps = {
  terms: Term[]
}

// Small green check icon, used 3 times under the search bar
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4f57a" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  )
}

function HomePage({ terms }: HomePageProps) {
  const [query, setQuery] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // stop the browser from reloading the page
    // Go to the dictionary page and search there: "#/dictionary?q=implementation"
    window.location.hash = dictionaryLink(null, query)
  }

  return (
    <>
      {/* Hero */}
      <header className="flex flex-col items-center pb-20 pt-20 text-center sm:pt-24">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1.5 pl-2 pr-4 text-[13px] text-white/80">
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-semibold text-accent">Жаңа</span>
          Тест бөлімі және {terms.length > 0 ? terms.length : '300+'} термин
        </div>

        <h1 className="mt-7 max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          IT терминдер —<br />
          <span className="font-serif font-medium italic text-accent">қазақ</span> тілінде.
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
          Ағылшынша IT терминдердің қазақша аудармасы, түсіндірмесі және код мысалдары — бір жерде.
        </p>

        <form
          onSubmit={handleSubmit}
          role="search"
          className="mt-10 flex w-full max-w-xl items-center gap-2 rounded-full border border-accent/35 bg-white/5 py-2 pl-5 pr-2 shadow-[0_0_48px_rgba(212,245,122,0.12)]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa894" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <label htmlFor="home-search" className="sr-only">Терминді іздеу</label>
          <input
            id="home-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Мысалы, implementation немесе іске асыру"
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
          />
          <button type="submit" className="min-h-12 rounded-full bg-accent px-6 font-semibold text-ink hover:brightness-110">
            Іздеу
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-6 text-[13px] text-white/60">
          <span className="inline-flex items-center gap-1.5"><CheckIcon />Ағылшынша немесе қазақша іздеу</span>
          <span className="inline-flex items-center gap-1.5"><CheckIcon />8 IT санаты</span>
          <span className="inline-flex items-center gap-1.5"><CheckIcon />Тіркелусіз</span>
        </div>
      </header>

      {/* Three feature cards */}
      <section aria-label="Мүмкіндіктер" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <a href="#/dictionary" className="rounded-3xl border border-white/10 bg-white/5 p-7 transition hover:border-accent/40">
          <h2 className="text-lg font-semibold">Сөздік</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-white/70">
            Терминді ағылшынша, қазақша, синонимі немесе түсіндірмесі бойынша табыңыз.
          </p>
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/35 p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-white">Implementation</span>
              <span className="text-white/40">→</span>
              <span className="font-semibold text-accent">Іске асыру</span>
            </div>
          </div>
        </a>

        <a href="#/quiz" className="rounded-3xl border border-white/10 bg-white/5 p-7 transition hover:border-accent/40">
          <h2 className="text-lg font-semibold">Тест</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-white/70">
            Білімді тексеріңіз: дұрыс аударманы таңдаңыз немесе жазыңыз, қателерді қайталаңыз.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2 text-sm">
            <span className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-accent">Мұрагерлік ✓</span>
            <span className="rounded-xl border border-white/10 px-3 py-2 text-white/60">Кесте</span>
          </div>
        </a>

        <a href="#/vscode" className="rounded-3xl border border-white/10 bg-white/5 p-7 transition hover:border-accent/40">
          <h2 className="text-lg font-semibold">VS Code ішінде</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-white/70">
            Сөзді белгілеп, <span className="font-mono text-white">Ctrl+Alt+K</span> басыңыз — аудармасы бірден шығады.
          </p>
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/45 p-4 font-mono text-xs text-white/60">
            class Dog <span className="rounded bg-accent/25 px-1 text-white">extends</span> Animal {'{ }'}
          </div>
        </a>
      </section>

      {/* Categories */}
      <section className="pt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">Санаттар</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Салаңызды таңдаңыз</h2>
          </div>
          <a href="#/categories" className="text-sm text-accent hover:underline">Барлық санаттар →</a>
        </div>
        <div className="mt-8">
          <CategoryGrid terms={terms} />
        </div>
      </section>
    </>
  )
}

export default HomePage
