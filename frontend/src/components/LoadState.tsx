import { API_URL } from '../api'

type LoadStateProps = {
  status: 'loading' | 'error'
  onRetry: () => void
}

// Shown while the terms are loading, or when the backend cannot be reached.
function LoadState({ status, onRetry }: LoadStateProps) {
  if (status === 'loading') {
    return <p className="py-16 text-center text-white/60">Жүктелуде…</p>
  }

  return (
    <div role="alert" className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
      <p className="text-lg font-semibold text-white">Серверге қосыла алмады</p>
      <p className="mt-2 text-sm leading-relaxed text-white/70">
        Backend іске қосылғанын тексеріңіз: <code className="font-mono text-accent">{API_URL}</code>.
        Терминалда <code className="font-mono">backend</code> бумасында <code className="font-mono">mvn spring-boot:run</code> орындаңыз.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 min-h-11 rounded-full bg-accent px-6 text-sm font-semibold text-ink hover:brightness-110"
      >
        Қайта көру
      </button>
    </div>
  )
}

export default LoadState
