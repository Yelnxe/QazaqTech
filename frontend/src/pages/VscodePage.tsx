import type { ReactNode } from 'react'
import { API_URL } from '../api'

// One numbered step on this page
function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/40 text-sm font-semibold text-accent">
        {number}
      </span>
      <div>
        <h3 className="font-semibold text-white">{title}</h3>
        <div className="mt-1 text-[15px] leading-relaxed text-white/70">{children}</div>
      </div>
    </li>
  )
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[13px] text-white">{children}</code>
}

function VscodePage() {
  return (
    <section className="mx-auto max-w-3xl pt-14">
      <p className="text-xs uppercase tracking-[0.2em] text-white/50">VS Code кеңейтуі</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">QazaqTech Translator</h1>
      <p className="mt-3 text-white/70">
        Кодтағы ағылшынша терминді белгілеп, <Code>Ctrl+Alt+K</Code> басыңыз немесе тінтуірдің оң жағын басып
        «Translate to Kazakh» таңдаңыз. Аударма мен түсіндірме хабарламада шығады.
      </p>

      {/* How it works */}
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Қалай жұмыс істейді</h2>
        <ol className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-4">
          <li className="rounded-2xl border border-white/10 bg-black/30 p-4"><span className="text-accent">1.</span> Сіз сөзді белгілейсіз</li>
          <li className="rounded-2xl border border-white/10 bg-black/30 p-4"><span className="text-accent">2.</span> Кеңейту сөзді backend-ке жібереді</li>
          <li className="rounded-2xl border border-white/10 bg-black/30 p-4"><span className="text-accent">3.</span> Backend PostgreSQL-ден іздейді</li>
          <li className="rounded-2xl border border-white/10 bg-black/30 p-4"><span className="text-accent">4.</span> Аударма хабарламада шығады</li>
        </ol>
        <p className="mt-5 text-sm leading-relaxed text-white/60">
          Кеңейтуде өз сөздігі жоқ: ол осы сайт қолданатын серверден іздейді, сондықтан жаңа термин екі жерде де бірден пайда болады.
          Тек сіз белгілеген мәтін ғана жіберіледі, файлдарыңыз оқылмайды.
        </p>
      </div>

      {/* Setup */}
      <h2 className="mt-12 text-lg font-semibold">Орнату</h2>
      <ol className="mt-5 space-y-6">
        <Step number={1} title="Backend-ті іске қосыңыз">
          <Code>backend</Code> бумасында: <Code>mvn spring-boot:run</Code>. Тексеру: браузерде{' '}
          <a href={API_URL + '/api/terms/search?word=api'} className="text-accent hover:underline" target="_blank" rel="noreferrer">
            {API_URL}/api/terms/search?word=api
          </a>{' '}
          JSON көрсетуі керек.
        </Step>
        <Step number={2} title="Кеңейтуді құрастырыңыз">
          <Code>cd vscode-extension</Code>, содан кейін <Code>npm install</Code> және <Code>npm run compile</Code>.
        </Step>
        <Step number={3} title="F5 басыңыз">
          VS Code-та жобаның түбірін немесе <Code>vscode-extension</Code> бумасын ашып, <Code>F5</Code> басыңыз.
          «Extension Development Host» деген жаңа терезе ашылады — кеңейту тек сол терезеде жұмыс істейді.
        </Step>
        <Step number={4} title="Байланысты тексеріңіз">
          Жаңа терезеде <Code>Ctrl+Shift+P</Code> → <Code>QazaqTech: Check Connection</Code>.
          Сервер мекенжайын өзгерту үшін: <Code>QazaqTech: Set Backend URL</Code>.
        </Step>
      </ol>
    </section>
  )
}

export default VscodePage
