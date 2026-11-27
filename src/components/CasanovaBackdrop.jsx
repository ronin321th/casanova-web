import MistCanvas from './MistCanvas'

export default function CasanovaBackdrop({ showWatermark = true }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0a0b0d] select-none"
    >
      {/* Lightweight GPU-Composited Radial Mist Clouds (no heavy CSS blur filter) */}
      <div className="animate-mist-a absolute -top-24 -left-24 h-[72vh] w-[82vw] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,rgba(203,213,225,0.04)_42%,transparent_70%)]" />
      <div className="animate-mist-b absolute -right-24 -bottom-24 h-[74vh] w-[84vw] rounded-full bg-[radial-gradient(circle,rgba(226,232,240,0.09)_0%,rgba(148,163,184,0.035)_45%,transparent_72%)]" />

      {/* Continuous Sweeping Overhead Spotlight Cone */}
      <div className="animate-beam-sweep absolute -top-20 left-1/2 h-[78vh] w-[60vw] origin-top bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.11),rgba(226,232,240,0.03)_48%,transparent_74%)]" />

      {/* Half-Resolution Pre-Cached Canvas Mist & Rising White Particles */}
      <MistCanvas />

      {/* Subtle Overhead Light Bar */}
      <div className="absolute top-0 left-1/2 h-[2px] w-64 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent shadow-[0_0_22px_3px_rgba(255,255,255,0.22)] sm:w-96" />

      {/* Pure White / Silver Floating Watermark Logo (GPU-only floatSlow) */}
      {showWatermark && (
        <div className="animate-float-slow absolute inset-0 flex flex-col items-center justify-center px-4 pb-16 sm:pb-24">
          {/* Soft Static White Back-Glow (replaces expensive animated drop-shadow) */}
          <div className="absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.11)_0%,transparent_70%)] sm:h-96 sm:w-96" />

          {/* Classic Royal Crown Emblem */}
          <svg
            viewBox="0 0 180 124"
            className="relative mb-2 h-20 w-28 opacity-85 sm:mb-3 sm:h-28 sm:w-40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="silverCrown"
                x1="24"
                y1="10"
                x2="156"
                y2="112"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#f8fafc" />
                <stop offset="80%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>

            <circle cx="90" cy="14" r="5.5" fill="url(#silverCrown)" />
            <path d="M90 20V29" stroke="url(#silverCrown)" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M82.5 24H97.5" stroke="url(#silverCrown)" strokeWidth="3.4" strokeLinecap="round" />

            <path
              d="M36 86C24 62 31 35 55 34C72 33 82 47 90 62C98 47 108 33 125 34C149 35 156 62 144 86Z"
              fill="url(#silverCrown)"
              fillOpacity="0.14"
              stroke="url(#silverCrown)"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            <path
              d="M90 31C72 44 65 65 69 86H111C115 65 108 44 90 31Z"
              fill="url(#silverCrown)"
              fillOpacity="0.2"
              stroke="url(#silverCrown)"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <path d="M90 31V86" stroke="url(#silverCrown)" strokeWidth="3.4" strokeLinecap="round" />

            <circle cx="29" cy="53" r="3.8" fill="url(#silverCrown)" />
            <circle cx="151" cy="53" r="3.8" fill="url(#silverCrown)" />
            <circle cx="57" cy="34" r="3.2" fill="#ffffff" />
            <circle cx="123" cy="34" r="3.2" fill="#ffffff" />

            <rect x="33" y="86" width="114" height="10" rx="3" fill="url(#silverCrown)" />
            <rect
              x="36"
              y="100"
              width="108"
              height="4"
              rx="2"
              fill="url(#silverCrown)"
              opacity="0.85"
            />
            <circle cx="56" cy="91" r="2.2" fill="#0a0b0d" />
            <circle cx="90" cy="91" r="2.6" fill="#0a0b0d" />
            <circle cx="124" cy="91" r="2.2" fill="#0a0b0d" />
          </svg>

          {/* Luxury "Casanova" Watermark in Pinyon Script */}
          <div className="relative -rotate-4 transform">
            <span
              style={{
                fontFamily: "var(--font-script)",
                textShadow: '0 0 28px rgba(255, 255, 255, 0.28)',
              }}
              className="block bg-gradient-to-b from-[#ffffff] via-[#f1f5f9] to-[#cbd5e1] bg-clip-text px-8 py-2 text-[21vw] leading-[1.12] tracking-wide text-transparent opacity-85 sm:text-[156px] md:text-[192px]"
            >
              Casanova
            </span>
          </div>
        </div>
      )}

      {/* Smooth Dark Edge Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#0a0b0d_96%)]" />
    </div>
  )
}
