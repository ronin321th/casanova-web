import { useEffect, useState } from 'react'

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

export default function MemberAvatar({
  src,
  name,
  className = 'h-11 w-11 rounded-xl text-sm',
}) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [src])

  const showImage = Boolean(src?.trim()) && !hasError

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-[#0a0b0d] font-[family-name:var(--font-display)] font-semibold text-[#d4af37] ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || 'Member avatar'}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  )
}
