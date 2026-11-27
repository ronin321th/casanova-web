import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { MEMBERS_PLAYLIST } from '../data/musicPlaylist'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

let ytApiPromise = null

function loadYouTubeIframeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady()
      resolve(window.YT)
    }

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

export default function MembersMusicPlayer() {
  const audioRef = useRef(null)
  const ytContainerRef = useRef(null)
  const ytPlayerRef = useRef(null)
  const fileInputRef = useRef(null)
  const objectUrlRef = useRef(null)
  const isSeekingRef = useRef(false)

  const [tracks, setTracks] = useState(MEMBERS_PLAYLIST)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [isMuted, setIsMuted] = useState(false)
  const [ytReady, setYtReady] = useState(false)
  const [embedBlocked, setEmbedBlocked] = useState(false)

  const currentTrack = tracks[currentIndex] || tracks[0]
  const isYouTube = currentTrack?.type === 'youtube'

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  // Sync volume & mute across both YouTube & HTMLAudio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume
    }
    if (ytPlayerRef.current && ytReady) {
      try {
        if (isMuted) {
          ytPlayerRef.current.mute()
        } else {
          ytPlayerRef.current.unMute()
          ytPlayerRef.current.setVolume(Math.round(volume * 100))
        }
      } catch {
        // Ignore transient YT API readiness errors
      }
    }
  }, [volume, isMuted, ytReady])

  // Initialize or switch YouTube IFrame Player
  useEffect(() => {
    if (!isYouTube || !currentTrack?.youtubeId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy()
        } catch {
          // Ignore destroy errors
        }
        ytPlayerRef.current = null
        setYtReady(false)
      }
      return undefined
    }

    let cancelled = false
    setEmbedBlocked(false)
    setCurrentTime(0)
    setDuration(0)

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !ytContainerRef.current) return

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy()
        } catch {
          // Ignore
        }
      }

      ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
        width: '200',
        height: '200',
        videoId: currentTrack.youtubeId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          playlist: currentTrack.youtubeId,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return
            setYtReady(true)
            try {
              if (isMuted) {
                event.target.mute()
              } else {
                event.target.unMute()
                event.target.setVolume(Math.round(volume * 100))
              }
              const total = event.target.getDuration?.()
              if (total > 0) setDuration(total)
              event.target.playVideo()
            } catch {
              // Autoplay may require user interaction
            }
          },
          onStateChange: (event) => {
            if (cancelled) return
            const state = event.data
            if (state === YT.PlayerState.PLAYING) {
              setIsPlaying(true)
              const total = event.target.getDuration?.()
              if (total > 0) setDuration(total)
            } else if (state === YT.PlayerState.PAUSED || state === YT.PlayerState.CUED) {
              setIsPlaying(false)
            } else if (state === YT.PlayerState.ENDED) {
              if (tracks.length > 1) {
                setCurrentIndex((prev) => (prev + 1) % tracks.length)
              } else {
                event.target.seekTo(0, true)
                event.target.playVideo()
              }
            }
          },
          onError: () => {
            if (cancelled) return
            setEmbedBlocked(true)
            setIsPlaying(false)
          },
        },
      })
    })

    return () => {
      cancelled = true
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy()
        } catch {
          // Ignore
        }
        ytPlayerRef.current = null
      }
      setYtReady(false)
    }
  }, [isYouTube, currentTrack?.youtubeId])

  // Poll YouTube current time while playing
  useEffect(() => {
    if (!isYouTube || !isPlaying || !ytReady) return undefined
    const timer = window.setInterval(() => {
      const player = ytPlayerRef.current
      if (!player || isSeekingRef.current) return
      try {
        const now = player.getCurrentTime?.()
        const total = player.getDuration?.()
        if (Number.isFinite(now)) setCurrentTime(now)
        if (Number.isFinite(total) && total > 0) setDuration(total)
      } catch {
        // Ignore polling errors
      }
    }, 250)
    return () => window.clearInterval(timer)
  }, [isYouTube, isPlaying, ytReady])

  // Play local/direct HTML5 audio tracks when selected
  useEffect(() => {
    if (isYouTube || !currentTrack?.src) return
    const audio = audioRef.current
    if (!audio) return
    setCurrentTime(0)
    setDuration(0)
    audio.load()
    const promise = audio.play()
    if (promise && typeof promise.then === 'function') {
      promise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }
  }, [isYouTube, currentTrack?.src])

  const togglePlay = async () => {
    if (isYouTube) {
      if (embedBlocked && currentTrack?.youtubeUrl) {
        window.open(currentTrack.youtubeUrl, '_blank', 'noopener,noreferrer')
        return
      }
      const player = ytPlayerRef.current
      if (!player || !ytReady) return
      if (isPlaying) {
        player.pauseVideo()
        setIsPlaying(false)
      } else {
        player.playVideo()
      }
      return
    }

    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      try {
        await audio.play()
        setIsPlaying(true)
      } catch {
        setIsPlaying(false)
      }
    }
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + tracks.length) % tracks.length)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % tracks.length)
  }

  const handleSeekChange = (event) => {
    const nextTime = Number(event.target.value)
    setCurrentTime(nextTime)
    if (isYouTube && ytPlayerRef.current && ytReady) {
      ytPlayerRef.current.seekTo(nextTime, true)
    } else if (audioRef.current) {
      audioRef.current.currentTime = nextTime
    }
  }

  const handleVolumeChange = (event) => {
    const nextVolume = Number(event.target.value)
    setVolume(nextVolume)
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false)
    }
  }

  const handleLocalFilePick = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }
    const blobUrl = URL.createObjectURL(file)
    objectUrlRef.current = blobUrl

    const cleanName = file.name.replace(/\.[^/.]+$/, '')
    const customTrack = {
      id: `local-${Date.now()}`,
      type: 'audio',
      title: cleanName,
      artist: 'Local Audio Track',
      src: blobUrl,
      cover: '',
    }
    setTracks((prev) => [customTrack, ...prev])
    setCurrentIndex(0)
    event.target.value = ''
  }

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const volumePercent = (isMuted ? 0 : volume) * 100

  return (
    <aside
      aria-label="เครื่องเล่นเพลงประกอบหน้าสมาชิก"
      className="fixed right-4 bottom-4 z-40 w-[calc(100%-2rem)] max-w-[390px] sm:right-6 sm:bottom-6"
    >
      {/* Offscreen YouTube IFrame host (200x200 ensures browser allows audio playback) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] h-[200px] w-[200px] opacity-0"
      >
        <div ref={ytContainerRef} />
      </div>

      {/* Fallback HTML5 audio for local uploads */}
      {!isYouTube && (
        <audio
          ref={audioRef}
          src={currentTrack?.src}
          loop={tracks.length === 1}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => {
            if (tracks.length > 1) handleNext()
          }}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleLocalFilePick}
        className="hidden"
      />

      <div className="casanova-card flex overflow-hidden rounded-2xl !bg-[#14161a]/95 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
        {/* Left Album Cover */}
        {!isCollapsed && (
          <div className="relative flex w-28 shrink-0 items-center justify-center border-r border-white/10 bg-[#0a0b0d]">
            {currentTrack?.cover ? (
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.16),#0a0b0d_75%)] p-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d4af37]/45 bg-[#1c1e22] text-[#d4af37]">
                  <Music className="h-5 w-5" />
                </div>
                <span className="font-[family-name:var(--font-display)] text-[9px] tracking-[0.22em] text-zinc-400 uppercase">
                  CASANOVA
                </span>
              </div>
            )}
          </div>
        )}

        {/* Right Controls & Metadata */}
        <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:px-4 sm:py-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-[0.2em] text-zinc-400 uppercase">
                {embedBlocked ? 'EMBED RESTRICTED' : isPlaying ? 'NOW PLAYING' : 'PAUSED'}
              </p>
              <h2 className="mt-0.5 truncate text-sm font-semibold tracking-wide text-white">
                {currentTrack?.title || 'CASANOVA AUDIO'}
              </h2>
              {!isCollapsed && (
                <p className="truncate text-[11px] text-zinc-400">
                  {embedBlocked ? (
                    <a
                      href={currentTrack.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#d4af37] hover:underline"
                    >
                      เปิดฟังบน YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    currentTrack?.artist
                  )}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="เลือกไฟล์เพลงจากเครื่อง"
                aria-label="เลือกไฟล์เพลงจากเครื่อง"
                className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-white/5 hover:text-[#d4af37]"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsCollapsed((prev) => !prev)}
                aria-label={isCollapsed ? 'ขยายเครื่องเล่นเพลง' : 'ย่อเครื่องเล่นเพลง'}
                className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                {isCollapsed ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {!isCollapsed ? (
            <>
              {/* Seek / Progress Slider */}
              <div className="mt-2.5 flex items-center gap-2">
                <span className="w-8 text-[10px] tabular-nums text-zinc-400">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={duration > 0 ? currentTime : 0}
                  onMouseDown={() => {
                    isSeekingRef.current = true
                  }}
                  onMouseUp={() => {
                    isSeekingRef.current = false
                  }}
                  onTouchStart={() => {
                    isSeekingRef.current = true
                  }}
                  onTouchEnd={() => {
                    isSeekingRef.current = false
                  }}
                  onChange={handleSeekChange}
                  disabled={duration <= 0}
                  aria-label="ตำแหน่งเวลาเพลง"
                  style={{
                    background: `linear-gradient(to right, #d4af37 ${progressPercent}%, rgba(255,255,255,0.14) ${progressPercent}%)`,
                  }}
                  className="casanova-range h-1 w-full cursor-pointer appearance-none rounded-full"
                />
                <span className="w-8 text-right text-[10px] tabular-nums text-zinc-400">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Playback & Volume Controls */}
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="เพลงก่อนหน้า"
                    className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:text-white"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'หยุดชั่วคราว' : 'เล่นเพลง'}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#1c1e22] text-[#f3d97d] transition hover:border-[#d4af37] hover:shadow-[0_0_12px_rgba(212,175,55,0.35)]"
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="เพลงถัดไป"
                    className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:text-white"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    aria-label={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
                    className="cursor-pointer text-zinc-400 transition hover:text-[#d4af37]"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="ระดับเสียง"
                    style={{
                      background: `linear-gradient(to right, #d4af37 ${volumePercent}%, rgba(255,255,255,0.14) ${volumePercent}%)`,
                    }}
                    className="casanova-range h-1 w-20 cursor-pointer appearance-none rounded-full"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#f3d97d]"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? 'กำลังเล่น' : 'เล่นเพลง'}</span>
              </button>
              <span className="text-[10px] tabular-nums text-zinc-400">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
