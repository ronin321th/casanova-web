import { useCallback, useEffect, useState } from 'react'
import { ChevronRight, Crown, ShieldAlert, Users } from 'lucide-react'
import CasanovaBackdrop from './components/CasanovaBackdrop'
import { useCasanovaStore } from './hooks/useCasanovaStore'
import AdminPage from './pages/AdminPage'
import GangPage from './pages/GangPage'
import MembersPage from './pages/MembersPage'

const MAIN_BUTTONS = [
  {
    id: 'gang',
    label: 'CASANOVA GANG',
    sublabel: 'ข้อมูลและโครงสร้างแก๊ง',
    path: '/gang',
    icon: Crown,
  },
  {
    id: 'members',
    label: 'รายชื่อสมาชิก',
    sublabel: 'ตรวจสอบทำเนียบสมาชิกและดูโปรไฟล์',
    path: '/members',
    icon: Users,
  },
  {
    id: 'admin',
    label: 'ADMIN',
    sublabel: 'ระบบจัดการสมาชิกและกลุ่มพันธมิตร',
    path: '/admin',
    icon: ShieldAlert,
  },
]

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [pathname, search = ''] = raw.split('?')
  const params = new URLSearchParams(search)

  if (pathname === '/gang') return { page: 'gang' }
  if (pathname === '/members') {
    return { page: 'members', division: params.get('group') || 'ALL' }
  }
  if (pathname === '/admin') return { page: 'admin' }
  return { page: 'home' }
}

export default function App() {
  const {
    members,
    alliances,
    loading,
    isAdminAuth,
    setIsAdminAuth,
    addMember,
    updateMember,
    deleteMember,
    addAlliance,
    deleteAlliance,
  } = useCasanovaStore()

  const [route, setRoute] = useState(parseHashRoute)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((path) => {
    const normalized = path.startsWith('/') ? path : `/${path}`
    const targetHash = `#${normalized}`
    if (window.location.hash === targetHash) {
      setRoute(parseHashRoute())
    } else {
      window.location.hash = normalized
    }
    window.scrollTo({ top: 0 })
  }, [])

  if (loading) {
    return (
      <div className="relative z-0 min-h-screen text-zinc-100">
        <CasanovaBackdrop showWatermark={false} />
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#d4af37]/30 border-t-[#d4af37]" />
          <p className="text-sm tracking-[0.22em] text-zinc-400 uppercase">กำลังโหลดข้อมูล…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative z-0 min-h-screen text-zinc-100">
      <CasanovaBackdrop showWatermark={route.page === 'home'} />

      {route.page === 'gang' && (
        <GangPage members={members} alliances={alliances} onNavigate={navigate} />
      )}

      {route.page === 'members' && (
        <MembersPage
          initialDivision={route.division}
          members={members}
          alliances={alliances}
          onNavigate={navigate}
        />
      )}

      {route.page === 'admin' && (
        <AdminPage
          isAuthenticated={isAdminAuth}
          onAuthChange={setIsAdminAuth}
          members={members}
          alliances={alliances}
          onAddMember={addMember}
          onUpdateMember={updateMember}
          onDeleteMember={deleteMember}
          onAddAlliance={addAlliance}
          onDeleteAlliance={deleteAlliance}
          onNavigate={navigate}
        />
      )}

      {route.page === 'home' && (
        <div className="flex min-h-screen flex-col justify-between px-4 py-8 sm:px-8 sm:py-10">
          {/* Top Section: Centered uppercase pure-white CASANOVA brand header */}
          <header className="animate-fade-down relative z-10 flex flex-col items-center justify-center pt-1 text-center">
            <div className="flex items-center gap-4">
              <span className="hidden h-px w-12 bg-gradient-to-r from-transparent to-white/50 sm:block" />
              <h1
                style={{ textShadow: '0 0 18px rgba(255, 255, 255, 0.24)' }}
                className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[0.42em] text-white uppercase sm:text-4xl"
              >
                CASANOVA
              </h1>
              <span className="hidden h-px w-12 bg-gradient-to-l from-transparent to-white/50 sm:block" />
            </div>
            <div className="mt-3 h-px w-24 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
          </header>

          {/* Center Section: 3 vertical main buttons */}
          <main className="relative z-10 my-10 flex flex-1 items-center justify-center">
            <nav aria-label="เมนูหลัก" className="relative z-10 flex w-full max-w-md flex-col gap-4">
              {MAIN_BUTTONS.map((item, index) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.path)}
                    style={{ '--enter-delay': `${140 + index * 100}ms` }}
                    className="casanova-card animate-fade-up group flex w-full cursor-pointer items-center justify-between rounded-xl !bg-[#1c1e22]/92 px-6 py-4.5 text-left"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0a0b0d]/85 text-zinc-400 transition-colors duration-250 group-hover:border-[#d4af37]/60 group-hover:text-[#d4af37]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="block text-base font-semibold tracking-[0.16em] text-zinc-100 transition-colors duration-250 group-hover:text-[#f3d97d] sm:text-lg">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-500 transition-colors duration-250 group-hover:text-zinc-400">
                          {item.sublabel}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-zinc-600 transition-all duration-250 group-hover:translate-x-0.5 group-hover:text-[#d4af37]" />
                  </button>
                )
              })}
            </nav>
          </main>

          {/* Bottom Section: Horizontal row of alliance group buttons */}
          <footer className="relative z-10 mx-auto w-full max-w-6xl pb-1">
            <p className="mb-3 text-center text-[11px] font-medium tracking-[0.28em] text-zinc-500 uppercase">
              Alliance Divisions
            </p>
            {alliances.length > 0 ? (
              <div
                aria-label="กลุ่มพันธมิตร"
                className="flex flex-row flex-wrap items-center justify-center gap-2.5 lg:flex-nowrap"
              >
                {alliances.map((alliance, index) => (
                  <button
                    key={alliance.id}
                    type="button"
                    onClick={() => navigate(`/members?group=${encodeURIComponent(alliance.id)}`)}
                    style={{ '--enter-delay': `${420 + index * 55}ms` }}
                    className="casanova-card animate-fade-up group flex min-w-[110px] flex-1 cursor-pointer items-center justify-center rounded-lg px-3 py-3 text-center sm:min-w-[116px]"
                  >
                    <span className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.18em] text-zinc-300 uppercase transition-colors duration-250 group-hover:text-[#f3d97d] sm:text-[13px]">
                      {alliance.name}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-zinc-500">
                ยังไม่มีกลุ่มพันธมิตร สามารถเพิ่มได้ที่เมนู ADMIN
              </p>
            )}
          </footer>
        </div>
      )}
    </div>
  )
}
