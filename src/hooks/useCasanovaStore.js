import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const ADMIN_AUTH_KEY = 'casanova_admin_auth_v2'

// ─── helpers ────────────────────────────────────────────────────────────────

function dbRowToMember(row) {
  return {
    id:       row.id,
    codename: row.codename,
    role:     row.role,
    division: row.division,
    status:   row.status,
    rank:     row.rank,
    joinedAt: row.joined_at,
    contact:  row.contact,
    bio:      row.bio,
    avatar:   row.avatar || '',
  }
}

function dbRowToAlliance(row) {
  return {
    id:          row.id,
    name:        row.name,
    subtitle:    row.subtitle,
    description: row.description,
  }
}

// ─── hook ────────────────────────────────────────────────────────────────────

export function useCasanovaStore() {
  const [members,    setMembers]    = useState([])
  const [alliances,  setAlliances]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [isAdminAuth, setIsAdminAuthState] = useState(() => {
    try { return window.localStorage.getItem(ADMIN_AUTH_KEY) === 'true' } catch { return false }
  })

  // Persist admin auth flag locally (no need to store in DB)
  const setIsAdminAuth = useCallback((value) => {
    setIsAdminAuthState(value)
    try { window.localStorage.setItem(ADMIN_AUTH_KEY, String(value)) } catch {}
  }, [])

  // ── initial load ─────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const [{ data: allianceRows }, { data: memberRows }] = await Promise.all([
        supabase.from('alliances').select('*').order('created_at', { ascending: true }),
        supabase.from('members').select('*').order('created_at', { ascending: true }),
      ])
      if (cancelled) return
      setAlliances((allianceRows || []).map(dbRowToAlliance))
      setMembers((memberRows || []).map(dbRowToMember))
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  // ── members CRUD ─────────────────────────────────────────────────────────

  const addMember = useCallback(async (input) => {
    const newMember = {
      id:        `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      codename:  input.codename.trim(),
      role:      input.role.trim()     || 'Member',
      division:  input.division        || alliances[0]?.id || 'VIP',
      status:    input.status          || 'Online',
      rank:      input.rank.trim()     || 'Operative',
      joined_at: input.joinedAt        || new Date().toISOString().slice(0, 10),
      contact:   input.contact.trim()  || '-',
      bio:       input.bio.trim()      || 'สมาชิกในเครือข่าย CASANOVA GANG',
      avatar:    input.avatar?.trim()  || '',
    }
    const { data, error } = await supabase.from('members').insert(newMember).select().single()
    if (!error && data) {
      setMembers((prev) => [dbRowToMember(data), ...prev])
    }
    return data ? dbRowToMember(data) : null
  }, [alliances])

  const updateMember = useCallback(async (id, updates) => {
    const dbUpdates = {}
    if (updates.codename  !== undefined) dbUpdates.codename  = updates.codename.trim()
    if (updates.role      !== undefined) dbUpdates.role      = updates.role.trim()
    if (updates.division  !== undefined) dbUpdates.division  = updates.division
    if (updates.status    !== undefined) dbUpdates.status    = updates.status
    if (updates.rank      !== undefined) dbUpdates.rank      = updates.rank.trim()
    if (updates.contact   !== undefined) dbUpdates.contact   = updates.contact.trim()
    if (updates.bio       !== undefined) dbUpdates.bio       = updates.bio.trim()
    if (updates.avatar    !== undefined) dbUpdates.avatar    = updates.avatar.trim()
    if (updates.joinedAt  !== undefined) dbUpdates.joined_at = updates.joinedAt

    const { data, error } = await supabase.from('members').update(dbUpdates).eq('id', id).select().single()
    if (!error && data) {
      setMembers((prev) => prev.map((m) => (m.id === id ? dbRowToMember(data) : m)))
    }
  }, [])

  const deleteMember = useCallback(async (id) => {
    await supabase.from('members').delete().eq('id', id)
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }, [])

  // ── alliances CRUD ────────────────────────────────────────────────────────

  const addAlliance = useCallback(async ({ name, subtitle, description }) => {
    const normalized = name.trim().toUpperCase()
    if (!normalized) return { ok: false, error: 'กรุณาระบุชื่อกลุ่มพันธมิตร' }
    if (alliances.some((a) => a.id.toUpperCase() === normalized))
      return { ok: false, error: `มีกลุ่ม "${normalized}" อยู่ในระบบแล้ว` }

    const newAlliance = {
      id:          normalized,
      name:        normalized,
      subtitle:    subtitle?.trim()     || 'Alliance Division',
      description: description?.trim() || `กลุ่มพันธมิตร ${normalized} ในสังกัดเครือข่าย CASANOVA`,
    }
    const { data, error } = await supabase.from('alliances').insert(newAlliance).select().single()
    if (error) return { ok: false, error: error.message }
    const alliance = dbRowToAlliance(data)
    setAlliances((prev) => [...prev, alliance])
    return { ok: true, alliance }
  }, [alliances])

  const deleteAlliance = useCallback(async (id) => {
    await supabase.from('alliances').delete().eq('id', id)
    setAlliances((prev) => prev.filter((a) => a.id !== id))
  }, [])

  return {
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
  }
}
