import { useRef, useState } from 'react'
import {
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import MemberAvatar from '../components/MemberAvatar'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { MEMBER_STATUSES } from '../data/casanovaData'
import { compressAvatarImage } from '../utils/imageUtils'

const EMPTY_MEMBER_FORM = {
  codename: '',
  role: '',
  division: 'VIP',
  status: 'Online',
  rank: '',
  contact: '',
  bio: '',
  avatar: '',
}

export default function AdminPage({
  isAuthenticated,
  onAuthChange,
  members,
  alliances,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onAddAlliance,
  onDeleteAlliance,
  onNavigate,
}) {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')

  const [activeTab, setActiveTab] = useState('members')
  const [editingId, setEditingId] = useState(null)
  const [memberForm, setMemberForm] = useState({
    ...EMPTY_MEMBER_FORM,
    division: alliances[0]?.id || 'VIP',
  })
  const [memberNotice, setMemberNotice] = useState('')
  const avatarInputRef = useRef(null)

  const [allianceForm, setAllianceForm] = useState({
    name: '',
    subtitle: '',
    description: '',
  })
  const [allianceNotice, setAllianceNotice] = useState({ type: '', text: '' })

  const resetMemberForm = () => {
    setEditingId(null)
    setMemberForm({
      ...EMPTY_MEMBER_FORM,
      division: alliances[0]?.id || 'VIP',
    })
  }

  const handleLogin = (event) => {
    event.preventDefault()
    if (password === 'Casanova123') {
      onAuthChange(true)
      setLoginError('')
      setPassword('')
    } else {
      setLoginError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง')
    }
  }

  const handleMemberSubmit = async (event) => {
    event.preventDefault()
    if (!memberForm.codename.trim()) {
      setMemberNotice('กรุณาระบุชื่อสมาชิก (Codename)')
      return
    }

    setMemberNotice('กำลังบันทึก…')
    if (editingId) {
      await onUpdateMember(editingId, memberForm)
      setMemberNotice(`อัปเดตข้อมูล "${memberForm.codename.trim()}" แล้ว`)
    } else {
      await onAddMember(memberForm)
      setMemberNotice(`เพิ่มสมาชิก "${memberForm.codename.trim()}" ลงในระบบแล้ว`)
    }
    resetMemberForm()
  }

  const startEditMember = (member) => {
    setEditingId(member.id)
    setMemberForm({
      codename: member.codename || '',
      role: member.role || '',
      division: member.division || alliances[0]?.id || 'VIP',
      status: member.status || 'Online',
      rank: member.rank || '',
      contact: member.contact || '',
      bio: member.bio || '',
      avatar: member.avatar || '',
    })
    setMemberNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const compressedDataUrl = await compressAvatarImage(file)
      setMemberForm((prev) => ({ ...prev, avatar: compressedDataUrl }))
      setMemberNotice('อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว (กดบันทึกเพื่อยืนยัน)')
    } catch (error) {
      setMemberNotice(error.message || 'ไม่สามารถอัปโหลดรูปภาพได้')
    }
  }

  const handleAllianceSubmit = async (event) => {
    event.preventDefault()
    const result = await onAddAlliance(allianceForm)
    if (!result.ok) {
      setAllianceNotice({ type: 'error', text: result.error })
      return
    }
    setAllianceNotice({
      type: 'success',
      text: `เพิ่มกลุ่มพันธมิตร "${result.alliance.name}" บนหน้าแรกแล้ว`,
    })
    setAllianceForm({ name: '', subtitle: '', description: '' })
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader activePage="admin" onNavigate={onNavigate} />

      <main className="animate-fade-up mt-8 flex flex-1 flex-col pb-10">
        {!isAuthenticated ? (
          <div className="my-auto flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl border border-[#d4af37]/50 bg-[#1c1e22]/95 p-6 shadow-[0_0_40px_rgba(212,175,55,0.18)] sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#0a0b0d] text-[#d4af37]">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs tracking-[0.22em] text-[#d4af37] uppercase">Restricted Area</p>
                  <h1 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.16em] text-white">
                    ADMIN LOGIN
                  </h1>
                </div>
              </div>

              <p className="mt-4 text-sm text-zinc-400">
                เข้าสู่ระบบหลังบ้านเพื่อจัดการรายชื่อสมาชิกและกลุ่มพันธมิตรหน้าแรก
              </p>

              <form onSubmit={handleLogin} className="mt-5 space-y-3">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่าน ADMIN..."
                    autoFocus
                    className="w-full rounded-xl border border-white/10 bg-[#0a0b0d] py-3 pr-10 pl-4 text-sm text-zinc-100 placeholder-zinc-500 transition focus:border-[#d4af37] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-[#d4af37]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {loginError && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="casanova-card w-full cursor-pointer rounded-xl py-3 text-sm font-medium tracking-[0.14em] text-[#d4af37] uppercase"
                >
                  เข้าสู่ระบบ ADMIN
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Top Summary Bar */}
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d4af37]/35 bg-[#1c1e22]/92 p-6">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#0a0b0d] text-[#d4af37]">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs tracking-[0.22em] text-[#d4af37] uppercase">
                    Backoffice Control
                  </p>
                  <h1 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.16em] text-white sm:text-2xl">
                    ADMIN PANEL
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition ${
                    activeTab === 'members'
                      ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d97d]'
                      : 'border-white/10 bg-[#0a0b0d]/80 text-zinc-400 hover:border-[#d4af37]/40 hover:text-zinc-200'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  จัดการสมาชิก ({members.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('alliances')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition ${
                    activeTab === 'alliances'
                      ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d97d]'
                      : 'border-white/10 bg-[#0a0b0d]/80 text-zinc-400 hover:border-[#d4af37]/40 hover:text-zinc-200'
                  }`}
                >
                  <Shield className="h-4 w-4" />
                  กลุ่มพันธมิตรหน้าแรก ({alliances.length})
                </button>
                <button
                  type="button"
                  onClick={() => onAuthChange(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#0a0b0d] px-3.5 py-2 text-xs text-zinc-300 transition hover:border-[#d4af37] hover:text-[#d4af37]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  ออกจากระบบ
                </button>
              </div>
            </section>

            {activeTab === 'members' ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Add / Edit Member Form */}
                <form
                  onSubmit={handleMemberSubmit}
                  className="space-y-3 rounded-2xl border border-white/10 bg-[#1c1e22]/92 p-5 lg:col-span-5"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#f3d97d]">
                      {editingId ? 'แก้ไขข้อมูลสมาชิก' : 'เพิ่มสมาชิกใหม่'}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetMemberForm}
                        className="cursor-pointer text-xs text-zinc-400 underline hover:text-zinc-200"
                      >
                        ยกเลิกการแก้ไข
                      </button>
                    )}
                  </div>

                  {/* Avatar Upload & URL Input */}
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0a0b0d]/85 p-3">
                    <MemberAvatar
                      src={memberForm.avatar}
                      name={memberForm.codename || 'CA'}
                      className="h-14 w-14 rounded-xl border-[#d4af37]/40 text-base"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={avatarInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => avatarInputRef.current?.click()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d4af37]/40 bg-[#1c1e22] px-3 py-1.5 text-xs font-medium text-[#f3d97d] transition hover:border-[#d4af37]"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          อัปโหลดรูปโปรไฟล์
                        </button>
                        {memberForm.avatar && (
                          <button
                            type="button"
                            onClick={() => setMemberForm((prev) => ({ ...prev, avatar: '' }))}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#1c1e22] px-2.5 py-1.5 text-xs text-red-300 transition hover:border-red-400/60"
                          >
                            <X className="h-3.5 w-3.5" />
                            ลบรูป
                          </button>
                        )}
                      </div>
                      <input
                        type="url"
                        value={memberForm.avatar.startsWith('data:') ? '' : memberForm.avatar}
                        onChange={(e) =>
                          setMemberForm((prev) => ({ ...prev, avatar: e.target.value }))
                        }
                        placeholder={
                          memberForm.avatar.startsWith('data:')
                            ? 'อัปโหลดรูปจากเครื่องแล้ว (หรือวางลิงก์ URL ทับ)'
                            : 'หรือวางลิงก์รูปภาพ (https://...)'
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#1c1e22] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={memberForm.codename}
                    onChange={(e) => setMemberForm((prev) => ({ ...prev, codename: e.target.value }))}
                    placeholder="ชื่อสมาชิก / Codename *"
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={memberForm.role}
                    onChange={(e) => setMemberForm((prev) => ({ ...prev, role: e.target.value }))}
                    placeholder="ตำแหน่ง (เช่น Captain, Tactician)"
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <select
                      value={memberForm.division}
                      onChange={(e) =>
                        setMemberForm((prev) => ({ ...prev, division: e.target.value }))
                      }
                      className="rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 focus:border-[#d4af37] focus:outline-none"
                    >
                      {alliances.map((alliance) => (
                        <option key={alliance.id} value={alliance.id}>
                          กลุ่ม: {alliance.name}
                        </option>
                      ))}
                      {!alliances.some((a) => a.id === memberForm.division) && memberForm.division && (
                        <option value={memberForm.division}>กลุ่ม: {memberForm.division}</option>
                      )}
                    </select>
                    <select
                      value={memberForm.status}
                      onChange={(e) =>
                        setMemberForm((prev) => ({ ...prev, status: e.target.value }))
                      }
                      className="rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 focus:border-[#d4af37] focus:outline-none"
                    >
                      {MEMBER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          สถานะ: {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={memberForm.rank}
                      onChange={(e) => setMemberForm((prev) => ({ ...prev, rank: e.target.value }))}
                      placeholder="ระดับยศ (เช่น Commander)"
                      className="rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={memberForm.contact}
                      onChange={(e) =>
                        setMemberForm((prev) => ({ ...prev, contact: e.target.value }))
                      }
                      placeholder="ช่องทางติดต่อ (ลิงก์ FB / IG / Discord)"
                      className="rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={memberForm.bio}
                    onChange={(e) => setMemberForm((prev) => ({ ...prev, bio: e.target.value }))}
                    placeholder="ข้อมูลโปรไฟล์ / หมายเหตุเพิ่มเติม..."
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />

                  {memberNotice && (
                    <p className="rounded-lg border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-2 text-xs text-[#f3d97d]">
                      {memberNotice}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="casanova-card inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wider text-[#d4af37] uppercase"
                  >
                    <Plus className="h-4 w-4" />
                    {editingId ? 'บันทึกการแก้ไข' : 'เพิ่มสมาชิก'}
                  </button>
                </form>

                {/* Member List */}
                <div className="space-y-2.5 lg:col-span-7">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1c1e22]/90 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <MemberAvatar
                          src={member.avatar}
                          name={member.codename}
                          className="h-10 w-10 rounded-lg text-xs"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-zinc-100">
                              {member.codename}
                            </span>
                            <StatusBadge status={member.status} />
                          </div>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {member.role} · <span className="text-[#d4af37]">{member.division}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditMember(member)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#d4af37] hover:text-[#d4af37]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingId === member.id) resetMemberForm()
                            onDeleteMember(member.id)
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-1.5 text-xs text-red-300 transition hover:border-red-400/70 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          ลบ
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Add Alliance Form */}
                <form
                  onSubmit={handleAllianceSubmit}
                  className="space-y-3 rounded-2xl border border-white/10 bg-[#1c1e22]/92 p-5 lg:col-span-5"
                >
                  <h2 className="text-sm font-semibold text-[#f3d97d]">
                    เพิ่มปุ่มกลุ่มพันธมิตรหน้าแรก
                  </h2>

                  <input
                    type="text"
                    value={allianceForm.name}
                    onChange={(e) => setAllianceForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="ชื่อกลุ่ม (เช่น TITAN) *"
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 uppercase placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={allianceForm.subtitle}
                    onChange={(e) =>
                      setAllianceForm((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    placeholder="คำโปรยย่อย (เช่น Special Force)"
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={allianceForm.description}
                    onChange={(e) =>
                      setAllianceForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="คำอธิบายกลุ่มพันธมิตร..."
                    className="w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#d4af37] focus:outline-none"
                  />

                  {allianceNotice.text && (
                    <p
                      className={`rounded-lg border px-3 py-2 text-xs ${
                        allianceNotice.type === 'error'
                          ? 'border-red-500/30 bg-red-500/10 text-red-300'
                          : 'border-[#d4af37]/30 bg-[#d4af37]/10 text-[#f3d97d]'
                      }`}
                    >
                      {allianceNotice.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="casanova-card inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wider text-[#d4af37] uppercase"
                  >
                    <Plus className="h-4 w-4" />
                    เพิ่มกลุ่มพันธมิตร
                  </button>
                </form>

                {/* Alliance List */}
                <div className="space-y-2.5 lg:col-span-7">
                  {alliances.map((alliance) => {
                    const count = members.filter((m) => m.division === alliance.id).length
                    return (
                      <div
                        key={alliance.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1c1e22]/90 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-[0.14em] text-zinc-100">
                              {alliance.name}
                            </span>
                            <span className="rounded-full border border-white/10 bg-[#0a0b0d] px-2.5 py-0.5 text-[11px] text-zinc-400">
                              {count} สมาชิก
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-zinc-400">
                            {alliance.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteAlliance(alliance.id)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-1.5 text-xs text-red-300 transition hover:border-red-400/70 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          ลบกลุ่ม
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
