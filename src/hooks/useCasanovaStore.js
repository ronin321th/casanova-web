import { useEffect, useState } from 'react'
import { DEFAULT_ALLIANCES, DEFAULT_MEMBERS } from '../data/casanovaData'

const STORAGE_KEYS = {
  members: 'casanova_members_v1',
  alliances: 'casanova_alliances_v1',
  adminAuth: 'casanova_admin_auth_v2',
}

function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function useCasanovaStore() {
  const [members, setMembers] = useState(() => loadFromStorage(STORAGE_KEYS.members, DEFAULT_MEMBERS))
  const [alliances, setAlliances] = useState(() =>
    loadFromStorage(STORAGE_KEYS.alliances, DEFAULT_ALLIANCES),
  )
  const [isAdminAuth, setIsAdminAuth] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.adminAuth) === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.members, members)
  }, [members])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.alliances, alliances)
  }, [alliances])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.adminAuth, String(isAdminAuth))
    } catch {
      // Ignore storage errors
    }
  }, [isAdminAuth])

  const addMember = (memberInput) => {
    const newMember = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      codename: memberInput.codename.trim(),
      role: memberInput.role.trim() || 'Member',
      division: memberInput.division || alliances[0]?.id || 'VIP',
      status: memberInput.status || 'Online',
      rank: memberInput.rank.trim() || 'Operative',
      joinedAt: memberInput.joinedAt || new Date().toISOString().slice(0, 10),
      contact: memberInput.contact.trim() || '-',
      bio: memberInput.bio.trim() || 'สมาชิกในเครือข่าย CASANOVA GANG',
      avatar: memberInput.avatar?.trim() || '',
    }
    setMembers((prev) => [newMember, ...prev])
    return newMember
  }

  const updateMember = (id, updates) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id
          ? {
              ...member,
              ...updates,
              codename: updates.codename?.trim() ?? member.codename,
              role: updates.role?.trim() ?? member.role,
              rank: updates.rank?.trim() ?? member.rank,
              contact: updates.contact?.trim() ?? member.contact,
              bio: updates.bio?.trim() ?? member.bio,
              avatar: updates.avatar !== undefined ? updates.avatar.trim() : member.avatar || '',
            }
          : member,
      ),
    )
  }

  const deleteMember = (id) => {
    setMembers((prev) => prev.filter((member) => member.id !== id))
  }

  const addAlliance = ({ name, subtitle, description }) => {
    const normalized = name.trim().toUpperCase()
    if (!normalized) return { ok: false, error: 'กรุณาระบุชื่อกลุ่มพันธมิตร' }

    const exists = alliances.some((item) => item.id.toUpperCase() === normalized)
    if (exists) return { ok: false, error: `มีกลุ่ม "${normalized}" อยู่ในระบบแล้ว` }

    const newAlliance = {
      id: normalized,
      name: normalized,
      subtitle: subtitle?.trim() || 'Alliance Division',
      description:
        description?.trim() || `กลุ่มพันธมิตร ${normalized} ในสังกัดเครือข่าย CASANOVA`,
    }
    setAlliances((prev) => [...prev, newAlliance])
    return { ok: true, alliance: newAlliance }
  }

  const deleteAlliance = (id) => {
    setAlliances((prev) => prev.filter((item) => item.id !== id))
  }

  return {
    members,
    alliances,
    isAdminAuth,
    setIsAdminAuth,
    addMember,
    updateMember,
    deleteMember,
    addAlliance,
    deleteAlliance,
  }
}
