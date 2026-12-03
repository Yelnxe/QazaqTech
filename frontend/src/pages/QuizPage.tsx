import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { CATEGORIES, findCategoryBySlug, termsOfCategory } from '../data/terms'
import type { Term } from '../data/terms'
import { normalize, shuffle } from '../utils/text'

type QuizPageProps = {
  terms: Term[]
}

type Direction = 'en-kk' | 'kk-en' // English → Kazakh, or Kazakh → English
type Mode = 'choice' | 'typing' // pick one of 4 answers, or type the answer

type Question = {
  term: Term
  prompt: string // the word we show
  answer: string // the correct answer
  options: string[] // 4 choices (used only in "choice" mode)
}

type Answer = {
  question: Question
  given: string // what the user chose or typed; '' = "I don't know"
  correct: boolean
}

const OPTION_COUNT = 4
const COUNTS = [5, 10, 20]

// The word we ask about, and the word the user must answer
function promptOf(term: Term, direction: Direction): string {
  return direction === 'en-kk' ? term.englishTerm : term.kazakhTranslation
}
function answerOf(term: Term, direction: Direction): string {
  return direction === 'en-kk' ? term.kazakhTranslation : term.englishTerm
}

/**
 * Makes the list of questions.
 * pool     = terms to ask about (one category, all terms, or only the missed ones)
 * allTerms = every term; wrong answers (distractors) are taken from here,
 *            from the same category first, so the choices look similar and the quiz is not too easy.
 */
function buildQuestions(pool: Term[], allTerms: Term[], direction: Direction, count: number): Question[] {
  const picked = shuffle(pool).slice(0, count)
  const questions: Question[] = []

  for (let i = 0; i < picked.length; i++) {
    const term = picked[i]
    const answer = answerOf(term, direction)

    // Candidates: same category first, then everything else (both shuffled)
    const sameCategory: Term[] = []
    const otherCategory: Term[] = []
    for (let j = 0; j < allTerms.length; j++) {
      const other = allTerms[j]
      if (other.id === term.id) {
        continue
      }
      if (other.category === term.category) {
        sameCategory.push(other)
      } else {
        otherCategory.push(other)
      }
    }
    const candidates = shuffle(sameCategory).concat(shuffle(otherCategory))

    // Take 3 wrong answers whose text is different from the right answer and from each other
    const options: string[] = [answer]
    const used: string[] = [normalize(answer)]
    for (let j = 0; j < candidates.length && options.length < OPTION_COUNT; j++) {
      const text = answerOf(candidates[j], direction)
      if (!used.includes(normalize(text))) {
        options.push(text)
        used.push(normalize(text))
      }
    }

    questions.push({ term, prompt: promptOf(term, direction), answer, options: shuffle(options) })
  }
  return questions
}

// A pill button for the settings screen. aria-pressed tells screen readers which one is selected.
function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={
        'min-h-11 rounded-full border px-4 text-sm ' +
        (selected ? 'border-accent bg-accent font-semibold text-ink' : 'border-white/15 bg-white/5 text-white/80 hover:text-white')
      }
    >
      {children}
    </button>
  )
}

function QuizPage({ terms }: QuizPageProps) {
  // Settings
  const [categorySlug, setCategorySlug] = useState('all')
  const [direction, setDirection] = useState<Direction>('en-kk')
  const [mode, setMode] = useState<Mode>('choice')
  const [count, setCount] = useState(10)

  // Quiz progress
  const [phase, setPhase] = useState<'setup' | 'playing' | 'finished'>('setup')
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0) // number of the current question, starting from 0
  const [answers, setAnswers] = useState<Answer[]>([])
  const [typed, setTyped] = useState('') // text in the input (typing mode)

  const category = findCategoryBySlug(categorySlug === 'all' ? null : categorySlug)
  const pool = termsOfCategory(terms, category === null ? null : category.name)

  // The current question is answered when there are more answers than "index"
  const answered = answers.length > index
  const current = questions[index]
  const lastAnswer = answered ? answers[index] : null

  let score = 0
  for (let i = 0; i < answers.length; i++) {
    if (answers[i].correct) {
      score++
    }
  }

  function start(fromTerms: Term[], howMany: number) {
    setQuestions(buildQuestions(fromTerms, terms, direction, howMany))
    setIndex(0)
    setAnswers([])
    setTyped('')
    setPhase('playing')
  }

  function submitAnswer(given: string) {
    if (answered) {
      return // the same question cannot be answered twice
    }
    const correct = given !== '' && normalize(given) === normalize(current.answer)
    setAnswers(answers.concat([{ question: current, given, correct }]))
  }

  function handleTypingSubmit(event: FormEvent) {
    event.preventDefault()
    if (typed.trim() !== '') {
      submitAnswer(typed)
    }
  }

  function next() {
    if (index + 1 >= questions.length) {
      setPhase('finished')
    } else {
      setIndex(index + 1)
      setTyped('')
    }
  }

  // ---------------------------------------------------------------- settings screen
  if (phase === 'setup') {
    return (
      <section className="mx-auto max-w-2xl pt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-white/50">Тест</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Терминдерді қаншалықты білесіз?</h1>
        <p className="mt-3 text-white/70">Баптауларды таңдап, тестті бастаңыз. Әр жауаптан кейін дұрыс нұсқа мен түсіндірме көрсетіледі.</p>

        <div className="mt-10 space-y-8 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <div>
            <label htmlFor="quiz-category" className="text-sm font-semibold">Санат</label>
            <select
              id="quiz-category"
              value={categorySlug}
              onChange={(event) => setCategorySlug(event.target.value)}
              className="mt-3 block min-h-11 w-full rounded-2xl border border-white/15 bg-ink px-4 text-white"
            >
              <option value="all">Барлық санаттар ({terms.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({termsOfCategory(terms, c.name).length})
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">Бағыт</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              <Choice selected={direction === 'en-kk'} onClick={() => setDirection('en-kk')}>English → Қазақша</Choice>
              <Choice selected={direction === 'kk-en'} onClick={() => setDirection('kk-en')}>Қазақша → English</Choice>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold">Сұрақ түрі</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              <Choice selected={mode === 'choice'} onClick={() => setMode('choice')}>4 нұсқадан таңдау</Choice>
              <Choice selected={mode === 'typing'} onClick={() => setMode('typing')}>Жауапты жазу</Choice>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold">Сұрақ саны</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {COUNTS.map((n) => (
                <Choice key={n} selected={count === n} onClick={() => setCount(n)}>{n}</Choice>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            disabled={pool.length === 0}
            onClick={() => start(pool, Math.min(count, pool.length))}
            className="min-h-12 w-full rounded-full bg-accent px-6 font-semibold text-ink hover:brightness-110 disabled:opacity-40"
          >
            Тестті бастау
          </button>
        </div>
      </section>
    )
  }

  // ---------------------------------------------------------------- results screen
  if (phase === 'finished') {
    const missed: Term[] = []
    for (let i = 0; i < answers.length; i++) {
      if (!answers[i].correct) {
        missed.push(answers[i].question.term)
      }
    }
    const percent = Math.round((score * 100) / answers.length)
    let message = 'Жақсы бастама! Қателерді қайталап көріңіз.'
    if (percent === 100) {
      message = 'Керемет! Барлығы дұрыс.'
    } else if (percent >= 80) {
      message = 'Өте жақсы нәтиже!'
    } else if (percent >= 50) {
      message = 'Жаман емес. Тағы бір рет көріңіз.'
    }

    return (
      <section className="mx-auto max-w-2xl pt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-white/50">Нәтиже</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight">
          {score} / {answers.length}{' '}
          <span className="ml-3 font-serif text-3xl italic text-accent">{percent}%</span>
        </h1>
        <p className="mt-3 text-white/70">{message}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          {missed.length > 0 && (
            <button
              type="button"
              onClick={() => start(missed, missed.length)}
              className="min-h-12 rounded-full bg-accent px-6 font-semibold text-ink hover:brightness-110"
            >
              Қателерді қайталау ({missed.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => start(pool, Math.min(count, pool.length))}
            className="min-h-12 rounded-full border border-white/20 px-6 font-semibold text-white hover:bg-white/10"
          >
            Қайта бастау
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="min-h-12 rounded-full px-6 text-white/70 hover:text-white"
          >
            Баптауларды өзгерту
          </button>
        </div>

        {missed.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold">Қате жауаптар</h2>
            <ul className="mt-4 divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/5">
              {answers.map((a, i) =>
                a.correct ? null : (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-4">
                    <span className="text-white">{a.question.prompt}</span>
                    <span className="text-right">
                      <span className="font-semibold text-accent">{a.question.answer}</span>
                      <span className="block text-xs text-rose-300">
                        Сіздің жауабыңыз: {a.given === '' ? 'білмеймін' : a.given}
                      </span>
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
      </section>
    )
  }

  // ---------------------------------------------------------------- question screen
  return (
    <section className="mx-auto max-w-2xl pt-14">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-white/60">
        <span>Сұрақ {index + 1} / {questions.length}</span>
        <span>Ұпай: <span className="font-semibold text-accent">{score}</span></span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: ((index + (answered ? 1 : 0)) * 100) / questions.length + '%' }}
        />
      </div>

      {/* The word */}
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
        <p className="text-sm text-white/60">
          {direction === 'en-kk' ? 'Қазақша аудармасы қандай?' : 'Ағылшынша қалай аталады?'}
        </p>
        <p className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{current.prompt}</p>
        <p className="mt-3 text-xs text-white/50">{current.term.category}</p>
      </div>

      {/* Answers: 4 buttons, or an input */}
      {mode === 'choice' ? (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {current.options.map((option) => {
            const isRight = option === current.answer
            const isPicked = lastAnswer !== null && option === lastAnswer.given
            let look = 'border-white/15 bg-white/5 text-white hover:border-white/40'
            if (answered && isRight) {
              look = 'border-accent bg-accent/15 text-accent'
            } else if (answered && isPicked) {
              look = 'border-rose-400 bg-rose-400/10 text-rose-200'
            } else if (answered) {
              look = 'border-white/10 text-white/40'
            }
            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => submitAnswer(option)}
                className={'min-h-14 rounded-2xl border px-5 py-3 text-left text-base ' + look}
              >
                {option}
                {answered && isRight && ' ✓'}
                {answered && isPicked && !isRight && ' ✗'}
              </button>
            )
          })}
        </div>
      ) : (
        <form onSubmit={handleTypingSubmit} className="mt-6 flex flex-wrap gap-3">
          <label htmlFor="quiz-answer" className="sr-only">Жауабыңыз</label>
          <input
            id="quiz-answer"
            type="text"
            autoComplete="off"
            autoFocus
            value={answered && lastAnswer !== null ? lastAnswer.given : typed}
            disabled={answered}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={direction === 'en-kk' ? 'Қазақша жазыңыз…' : 'Type in English…'}
            className="min-h-12 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-5 text-base text-white placeholder:text-white/40 focus:outline-none disabled:opacity-70"
          />
          {!answered && (
            <button type="submit" className="min-h-12 rounded-full bg-accent px-6 font-semibold text-ink hover:brightness-110">
              Тексеру
            </button>
          )}
        </form>
      )}

      {/* "I don't know" before answering; feedback after answering */}
      {!answered ? (
        <button
          type="button"
          onClick={() => submitAnswer('')}
          className="mt-4 min-h-11 text-sm text-white/60 underline-offset-4 hover:text-white hover:underline"
        >
          Білмеймін
        </button>
      ) : (
        lastAnswer !== null && (
          <div
            role="status"
            className={
              'mt-6 rounded-3xl border p-6 ' +
              (lastAnswer.correct ? 'border-accent/40 bg-accent/10' : 'border-rose-400/40 bg-rose-400/10')
            }
          >
            <p className={'text-lg font-semibold ' + (lastAnswer.correct ? 'text-accent' : 'text-rose-200')}>
              {lastAnswer.correct ? 'Дұрыс!' : 'Қате.'}
            </p>
            {!lastAnswer.correct && (
              <p className="mt-1 text-white">
                Дұрыс жауап: <span className="font-semibold">{current.answer}</span>
              </p>
            )}
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">
              <span className="text-white">{current.term.englishTerm}</span> — {current.term.kazakhExplanation}
            </p>
            {current.term.example && (
              <code className="mt-3 block whitespace-pre-wrap break-words rounded-xl bg-black/40 px-4 py-2 font-mono text-[13px] text-white/80">
                {current.term.example}
              </code>
            )}
            <button
              type="button"
              autoFocus
              onClick={next}
              className="mt-5 min-h-12 rounded-full bg-accent px-6 font-semibold text-ink hover:brightness-110"
            >
              {index + 1 >= questions.length ? 'Нәтижені көру' : 'Келесі сұрақ →'}
            </button>
          </div>
        )
      )}
    </section>
  )
}

export default QuizPage
