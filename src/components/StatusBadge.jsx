export default function StatusBadge({ status }) {
  const styles =
    status === 'Online'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      : status === 'In Mission'
        ? 'border-[#d4af37]/40 bg-[#d4af37]/10 text-[#f3d97d]'
        : 'border-zinc-700 bg-zinc-800/60 text-zinc-400'

  const dotColor =
    status === 'Online'
      ? 'bg-emerald-400'
      : status === 'In Mission'
        ? 'bg-[#d4af37]'
        : 'bg-zinc-500'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  )
}
