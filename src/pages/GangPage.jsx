import { ChevronRight, Crown, Shield, Users } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { GANG_OVERVIEW } from '../data/casanovaData'

export default function GangPage({ members, alliances, onNavigate }) {
  const onlineCount = members.filter((m) => m.status === 'Online').length

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader activePage="gang" onNavigate={onNavigate} />

      <main className="animate-fade-up mt-8 flex-1 space-y-6 pb-10">
        {/* Hero Card */}
        <section className="rounded-2xl border border-[#d4af37]/35 bg-[#1c1e22]/92 p-6 shadow-[0_0_36px_rgba(212,175,55,0.12)] sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4af37]/50 bg-[#0a0b0d] text-[#d4af37]">
              <Crown className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs tracking-[0.28em] text-[#d4af37] uppercase">
                {GANG_OVERVIEW.founded}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[0.2em] text-white sm:text-3xl">
                CASANOVA GANG
              </h1>
            </div>
          </div>

          <p className="mt-5 border-l-2 border-[#d4af37] pl-4 text-base italic text-zinc-300">
            “{GANG_OVERVIEW.motto}”
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-4">
              <p className="text-xs text-zinc-400">สมาชิกทั้งหมด</p>
              <p className="mt-1 text-3xl font-semibold text-[#d4af37]">{members.length}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-4">
              <p className="text-xs text-zinc-400">กำลังออนไลน์</p>
              <p className="mt-1 text-3xl font-semibold text-emerald-400">{onlineCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-4">
              <p className="text-xs text-zinc-400">กลุ่มพันธมิตร</p>
              <p className="mt-1 text-3xl font-semibold text-[#d4af37]">{alliances.length}</p>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="rounded-2xl border border-white/10 bg-[#1c1e22]/90 p-6">
          <h2 className="text-sm font-semibold tracking-[0.2em] text-[#f3d97d] uppercase">
            กฎและแนวทางหลักของแก๊ง
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
            {GANG_OVERVIEW.principles.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border border-white/5 bg-[#0a0b0d]/70 px-4 py-3"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#d4af37]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Alliance Divisions Directory Shortcuts */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-[0.2em] text-zinc-200 uppercase">
              กลุ่มพันธมิตรในสังกัด ({alliances.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/members')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#d4af37] transition hover:underline"
            >
              <Users className="h-3.5 w-3.5" />
              ดูสมาชิกทั้งหมด
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {alliances.map((alliance) => {
              const count = members.filter((m) => m.division === alliance.id).length
              return (
                <button
                  key={alliance.id}
                  type="button"
                  onClick={() => onNavigate(`/members?group=${encodeURIComponent(alliance.id)}`)}
                  className="casanova-card group flex cursor-pointer flex-col justify-between rounded-xl p-4 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.16em] text-zinc-100 group-hover:text-[#f3d97d]">
                        <Shield className="h-4 w-4 text-[#d4af37]" />
                        {alliance.name}
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-[#d4af37]" />
                    </div>
                    <p className="mt-1 text-xs text-[#d4af37]/90">{alliance.subtitle}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {alliance.description}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-white/10 pt-2 text-[11px] text-zinc-400">
                    สมาชิกในกลุ่ม: <span className="font-semibold text-zinc-200">{count} คน</span>
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}
