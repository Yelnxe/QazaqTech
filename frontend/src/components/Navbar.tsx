import type { PageName } from '../router'

type NavbarProps = {
  page: PageName
}

// One link of the menu. It is lime and bold when it is the current page.
function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        'whitespace-nowrap rounded-full px-3 py-2 text-sm ' +
        (active ? 'bg-white/10 font-semibold text-white' : 'text-white/70 hover:text-white')
      }
    >
      {label}
    </a>
  )
}

function Navbar({ page }: NavbarProps) {
  return (
    <nav
      aria-label="Негізгі мәзір"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[28px] border border-white/10 bg-white/5 py-2.5 pl-5 pr-2.5 backdrop-blur-md"
    >
      {/* Logo */}
      <a href="#/" className="order-1 flex items-center gap-2.5 text-white">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#d4f57a"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l7 4v10l-7 4-7-4V7z" />
          <path d="M9 10l3 2 3-2" />
          <path d="M12 12v5" />
        </svg>
        <span className="text-[15px] font-bold tracking-[0.14em]">QAZAQTECH</span>
      </a>

      {/* Links: on a phone they move to their own row and can scroll sideways */}
      <div className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto md:order-2 md:mx-0 md:w-auto md:flex-1 md:justify-center">
        <NavLink href="#/" label="Басты бет" active={page === 'home'} />
        <NavLink href="#/dictionary" label="Сөздік" active={page === 'dictionary'} />
        <NavLink href="#/categories" label="Санаттар" active={page === 'categories'} />
        <NavLink href="#/vscode" label="VS Code" active={page === 'vscode'} />
      </div>

      {/* Quiz button */}
      <a
        href="#/quiz"
        aria-current={page === 'quiz' ? 'page' : undefined}
        className="order-2 ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-ink hover:brightness-110 md:order-3 md:ml-0"
      >
        {/* Short label on a phone so the button fits next to the logo */}
        <span className="sm:hidden">Тест</span>
        <span className="hidden sm:inline">Тест тапсыру</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      </a>
    </nav>
  )
}

export default Navbar
