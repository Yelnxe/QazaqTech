import type { Term } from '../data/terms'
import CategoryGrid from '../components/CategoryGrid'

type CategoriesPageProps = {
  terms: Term[]
}

function CategoriesPage({ terms }: CategoriesPageProps) {
  return (
    <section className="pt-14">
      <p className="text-xs uppercase tracking-[0.2em] text-white/50">Санаттар</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">IT салалары</h1>
      <p className="mt-3 max-w-2xl text-white/70">
        Әр санаттың өз беті бар. Санатты ашып, тек сол саладағы терминдерді қараңыз немесе іздеңіз.
      </p>
      <div className="mt-10">
        <CategoryGrid terms={terms} />
      </div>
    </section>
  )
}

export default CategoriesPage
