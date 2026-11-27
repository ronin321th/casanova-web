import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  Search,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react'
import MemberAvatar from '../components/MemberAvatar'
import MembersMusicPlayer from '../components/MembersMusicPlayer'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'

function getContactHref(rawContact) {
  const value = (rawContact || '').trim()
  if (!value || value === '-') return null

  const candidate = /^https?:\/\//i.test(value)
    ? value
    : /^(www\.|[a-z0-9-]+\.(com|net|org|gg|me|io|co|th|tv|link)(\/|$))/i.test(value)
      ? `https://${value}`
      : null

  if (!candidate) return null

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href
    }
    return null
  } catch {
    return null
  }
}

function MemberProfilePopup({ member, allianceInfo, onClose }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCopied(false)
  }, [member])

  useEffect(() => {
    if (!member) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [member, onClose])

  if (!member) return null

  const contactText = member.contact?.trim() || '-'
  const contactHref = getContactHref(contactText)

  const handleCopyContact = async () => {
    if (!contactText || contactText === '-') return
    try {
      await navigator.clipboard.writeText(contactText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  }

  return (
    <div
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-panel-enter relative w-full max-w-md rounded-2xl border border-[#d4af37]/60 bg-[#1c1e22] p-6 text-zinc-100 shadow-[0_0_45px_rgba(212,175,55,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดโปรไฟล์"
          className="absolute top-4 right-4 cursor-pointer rounded-lg border border-white/10 bg-[#0a0b0d]/80 p-2 text-zinc-400 transition hover:border-[#d4af37] hover:text-[#d4af37]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-4">
          <MemberAvatar
            src={member.avatar}
            name={member.codename}
            className="h-20 w-20 rounded-2xl border-[#d4af37]/50 text-2xl"
          />
          <div className="min-w-0 pr-6">
            <h3 className="truncate font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.14em] text-white">
              {member.codename}
            </h3>
            <p className="mt-0.5 text-sm text-zinc-400">{member.role}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={member.status} />
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-2.5 py-0.5 text-xs font-medium tracking-wider text-[#f3d97d]">
                <Shield className="h-3 w-3" />
                {member.division}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-3">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Award className="h-3.5 w-3.5 text-[#d4af37]" />
              ระดับยศ
            </span>
            <p className="mt-1 text-sm font-medium text-zinc-100">{member.rank || '-'}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-3">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-[#d4af37]" />
              วันที่เข้าร่วม
            </span>
            <p className="mt-1 text-sm font-medium text-zinc-100">{member.joinedAt || '-'}</p>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <MessageSquare className="h-3.5 w-3.5 text-[#d4af37]" />
              ช่องทางติดต่อ
            </span>
            {contactText !== '-' && (
              <button
                type="button"
                onClick={handleCopyContact}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-[#1c1e22] px-2 py-0.5 text-[11px] text-zinc-300 transition hover:border-[#d4af37] hover:text-[#f3d97d]"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'คัดลอกแล้ว' : 'คัดลอก'}
              </button>
            )}
          </div>

          {contactHref ? (
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-[#f3d97d] underline-offset-4 transition hover:text-[#d4af37] hover:underline"
            >
              <span className="break-all">{contactText}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : (
            <p className="mt-1.5 break-all text-sm font-medium text-zinc-100">{contactText}</p>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-white/10 bg-[#0a0b0d]/80 p-3.5">
          <span className="flex items-center gap-1.5 text-xs text-zinc-400">
            <User className="h-3.5 w-3.5 text-[#d4af37]" />
            ประวัติ / ข้อมูลโปรไฟล์
          </span>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
            {member.bio || 'ยังไม่มีรายละเอียดเพิ่มเติม'}
          </p>
          {allianceInfo && (
            <p className="mt-2.5 border-t border-white/10 pt-2 text-xs text-zinc-400">
              สังกัดกลุ่ม <span className="font-semibold text-[#d4af37]">{allianceInfo.name}</span> —{' '}
              {allianceInfo.subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function MembersPage({
  initialDivision = 'ALL',
  members,
  alliances,
  onNavigate,
}) {
  const [selectedDivision, setSelectedDivision] = useState(initialDivision)
  const [query, setQuery] = useState('')
  const [activeMember, setActiveMember] = useState(null)

  useEffect(() => {
    setSelectedDivision(initialDivision || 'ALL')
    setActiveMember(null)
  }, [initialDivision])

  const activeAlliance = useMemo(
    () => alliances.find((item) => item.id === selectedDivision) || null,
    [alliances, selectedDivision],
  )

  const filteredMembers = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return members.filter((member) => {
      const matchesDivision = selectedDivision === 'ALL' || member.division === selectedDivision
      if (!matchesDivision) return false
      if (!keyword) return true
      return (
        member.codename.toLowerCase().includes(keyword) ||
        member.role.toLowerCase().includes(keyword) ||
        member.division.toLowerCase().includes(keyword) ||
        (member.rank || '').toLowerCase().includes(keyword) ||
        (member.bio || '').toLowerCase().includes(keyword)
      )
    })
  }, [members, selectedDivision, query])

  const selectDivision = (divisionId) => {
    setSelectedDivision(divisionId)
    if (divisionId === 'ALL') {
      onNavigate('/members')
    } else {
      onNavigate(`/members?group=${encodeURIComponent(divisionId)}`)
    }
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader activePage="members" onNavigate={onNavigate} />

      <main className="animate-fade-up mt-8 flex-1 space-y-6 pb-36">
        {/* Title & Division Overview */}
        <section className="rounded-2xl border border-white/10 bg-[#1c1e22]/92 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#0a0b0d] text-[#d4af37]">
                {activeAlliance ? <Shield className="h-6 w-6" /> : <Users className="h-6 w-6" />}
              </div>
              <div>
                <p className="text-xs tracking-[0.22em] text-[#d4af37] uppercase">
                  {activeAlliance ? activeAlliance.subtitle : 'Roster Directory'}
                </p>
                <h1 className="text-2xl font-semibold text-white">
                  {activeAlliance ? `สมาชิกกลุ่ม ${activeAlliance.name}` : 'รายชื่อสมาชิกทั้งหมด'}
                </h1>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0a0b0d]/80 px-4 py-2 text-xs text-zinc-300">
              แสดงผล <span className="font-semibold text-[#d4af37]">{filteredMembers.length}</span> คน
            </div>
          </div>

          {activeAlliance?.description && (
            <p className="mt-4 rounded-xl border border-white/5 bg-[#0a0b0d]/70 px-4 py-3 text-sm text-zinc-300">
              {activeAlliance.description}
            </p>
          )}

          {/* Group Filter Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectDivision('ALL')}
              className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium tracking-wider transition ${
                selectedDivision === 'ALL'
                  ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d97d] shadow-[0_0_12px_rgba(212,175,55,0.25)]'
                  : 'border-white/10 bg-[#0a0b0d]/80 text-zinc-400 hover:border-[#d4af37]/50 hover:text-zinc-200'
              }`}
            >
              ทั้งหมด ({members.length})
            </button>
            {alliances.map((alliance) => {
              const count = members.filter((m) => m.division === alliance.id).length
              const isSelected = selectedDivision === alliance.id
              return (
                <button
                  key={alliance.id}
                  type="button"
                  onClick={() => selectDivision(alliance.id)}
                  className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition ${
                    isSelected
                      ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d97d] shadow-[0_0_12px_rgba(212,175,55,0.25)]'
                      : 'border-white/10 bg-[#0a0b0d]/80 text-zinc-400 hover:border-[#d4af37]/50 hover:text-zinc-200'
                  }`}
                >
                  {alliance.name} ({count})
                </button>
              )
            })}
          </div>

          {/* Search Bar */}
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อ, ตำแหน่ง, ยศ, หรือกลุ่ม..."
              className="w-full rounded-xl border border-white/10 bg-[#0a0b0d] py-3 pr-4 pl-10 text-sm text-zinc-100 placeholder-zinc-500 transition focus:border-[#d4af37] focus:outline-none"
            />
          </div>
        </section>

        {/* Members Grid */}
        {filteredMembers.length > 0 ? (
          <section className="grid grid-cols-1 gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setActiveMember(member)}
                className="casanova-card group flex cursor-pointer flex-col justify-between rounded-2xl p-5 text-left sm:p-5.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-4">
                    <MemberAvatar
                      src={member.avatar}
                      name={member.codename}
                      className="h-16 w-16 rounded-2xl text-lg transition group-hover:border-[#d4af37]/60 sm:h-[72px] sm:w-[72px]"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold tracking-wide text-zinc-100 group-hover:text-[#f3d97d] sm:text-[17px]">
                        {member.codename}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-zinc-400 sm:text-sm">
                        {member.role}
                      </p>
                      {member.rank && (
                        <p className="mt-1 truncate text-[11px] text-zinc-500">{member.rank}</p>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={member.status} />
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium tracking-wider text-[#d4af37]">
                    <Shield className="h-3.5 w-3.5" />
                    {member.division}
                  </span>
                  <span className="text-zinc-400 group-hover:text-zinc-200">คลิกดูโปรไฟล์ →</span>
                </div>
              </button>
            ))}
          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#1c1e22]/70 py-14 text-center text-sm text-zinc-400">
            ไม่พบสมาชิกที่ตรงกับเงื่อนไขการค้นหา
          </div>
        )}
      </main>

      <MembersMusicPlayer />

      <MemberProfilePopup
        member={activeMember}
        allianceInfo={alliances.find((a) => a.id === activeMember?.division) || null}
        onClose={() => setActiveMember(null)}
      />
    </div>
  )
}
