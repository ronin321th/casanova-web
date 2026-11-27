import { ArrowLeft } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'gang', label: 'CASANOVA GANG', path: '/gang' },
  { id: 'members', label: 'รายชื่อสมาชิก', path: '/members' },
  { id: 'admin', label: 'ADMIN', path: '/admin' },
]

export default function PageHeader({ activePage, onNavigate }) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="casanova-card inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium tracking-wider text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4 text-[#d4af37]" />
        หน้าหลัก
      </button>

      <button
        type="button"
        onClick={() => onNavigate('/')}
        style={{ textShadow: '0 0 18px rgba(255, 255, 255, 0.24)' }}
        className="cursor-pointer font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.38em] text-white uppercase transition hover:opacity-85 sm:text-2xl"
      >
        CASANOVA
      </button>

      <nav aria-label="สลับหน้า" className="flex flex-wrap items-center gap-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium tracking-wider transition ${
                isActive
                  ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d97d] shadow-[0_0_14px_rgba(212,175,55,0.28)]'
                  : 'border-white/10 bg-[#1c1e22] text-zinc-300 hover:border-[#d4af37]/60 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
