import type { Term } from '../data/terms'

type TermCardProps = {
  term: Term
}

function TermCard({ term }: TermCardProps) {
  return (
    <article className="flex min-w-0 flex-col rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm text-white/60">{term.englishTerm}</span>
        <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
          {term.category}
        </span>
      </div>

      <h3 className="mt-3 text-2xl font-semibold text-white">{term.kazakhTranslation}</h3>

      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-white/70">{term.kazakhExplanation}</p>

      {/* "&&" means: show the code block only if the term has an example */}
      {term.example && (
        <code className="mt-5 block whitespace-pre-wrap break-words rounded-xl bg-black/40 px-4 py-2.5 font-mono text-[13px] text-white/80">
          {term.example}
        </code>
      )}
    </article>
  )
}

export default TermCard
