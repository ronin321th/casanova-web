import { useEffect, useRef } from 'react'

function createRadialSprite(size, stops) {
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite

  const half = size / 2
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
  for (const [offset, color] of stops) {
    gradient.addColorStop(offset, color)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}

export default function MistCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    // Pre-render all radial sprites once; drawing cached sprites is orders of magnitude faster
    const whiteMist = createRadialSprite(160, [
      [0, 'rgba(255, 255, 255, 0.26)'],
      [0.4, 'rgba(255, 255, 255, 0.13)'],
      [0.75, 'rgba(255, 255, 255, 0.03)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ])
    const silverMist = createRadialSprite(160, [
      [0, 'rgba(203, 213, 225, 0.22)'],
      [0.4, 'rgba(203, 213, 225, 0.11)'],
      [0.75, 'rgba(203, 213, 225, 0.025)'],
      [1, 'rgba(203, 213, 225, 0)'],
    ])
    const spotSprite = createRadialSprite(200, [
      [0, 'rgba(255, 255, 255, 0.11)'],
      [0.5, 'rgba(226, 232, 240, 0.04)'],
      [1, 'rgba(10, 11, 13, 0)'],
    ])

    // Render mist at 0.5x viewport scale for ultra-low fill-rate and natural softness
    const RENDER_SCALE = 0.5
    let width = 0
    let height = 0

    const resize = () => {
      width = Math.max(320, Math.floor(window.innerWidth * RENDER_SCALE))
      height = Math.max(240, Math.floor(window.innerHeight * RENDER_SCALE))
      canvas.width = width
      canvas.height = height
    }
    resize()

    const pointer = {
      targetX: width * 0.5,
      targetY: height * 0.46,
      x: width * 0.5,
      y: height * 0.46,
      active: false,
    }

    const handlePointerMove = (event) => {
      pointer.targetX = event.clientX * RENDER_SCALE
      pointer.targetY = event.clientY * RENDER_SCALE
      pointer.active = true
    }

    const handlePointerLeave = () => {
      pointer.active = false
    }

    const plumes = Array.from({ length: 10 }, (_, index) => {
      const radius = 140 + (index % 4) * 48
      const dir = index % 2 === 0 ? 1 : -1
      const baseVx = dir * (0.35 + (index % 3) * 0.18)
      const baseVy = -0.14 - (index % 3) * 0.09
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        baseVx,
        baseVy,
        vx: baseVx,
        vy: baseVy,
        alpha: 0.32 + (index % 3) * 0.12,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.012 + (index % 4) * 0.004,
        sprite: index % 2 === 0 ? whiteMist : silverMist,
      }
    })

    const motes = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 1 + Math.random() * 1.1,
      vy: -0.25 - Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.25 + Math.random() * 0.45,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.03 + Math.random() * 0.03,
    }))

    let time = 0
    let frameId = 0

    const drawFrame = () => {
      time += 0.016
      ctx.clearRect(0, 0, width, height)

      if (!pointer.active) {
        pointer.targetX = width * 0.5 + Math.sin(time * 0.7) * (width * 0.22)
        pointer.targetY = height * 0.48 + Math.cos(time * 0.5) * (height * 0.14)
      }
      pointer.x += (pointer.targetX - pointer.x) * 0.06
      pointer.y += (pointer.targetY - pointer.y) * 0.06

      // Cached spotlight drawImage (zero gradient allocations)
      const spotR = Math.max(width, height) * 0.4
      ctx.globalAlpha = pointer.active ? 0.95 : 0.75
      ctx.drawImage(spotSprite, pointer.x - spotR, pointer.y - spotR, spotR * 2, spotR * 2)

      // Draw looping mist plumes
      for (const p of plumes) {
        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          const influence = 145
          if (distSq > 1 && distSq < influence * influence) {
            const dist = Math.sqrt(distSq)
            const force = ((influence - dist) / influence) * 0.055
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
          }
        }

        p.vx += (p.baseVx - p.vx) * 0.03
        p.vy += (p.baseVy - p.vy) * 0.03
        p.x += p.vx + Math.sin(p.phase) * 0.18
        p.y += p.vy
        p.phase += p.phaseSpeed

        const margin = p.radius * 0.7
        if (p.x < -margin) p.x = width + margin
        if (p.x > width + margin) p.x = -margin
        if (p.y < -margin) p.y = height + margin
        if (p.y > height + margin) p.y = -margin

        ctx.globalAlpha = p.alpha * (0.75 + Math.sin(p.phase) * 0.25)
        const d = p.radius * 2
        ctx.drawImage(p.sprite, p.x - p.radius, p.y - p.radius, d, d)
      }

      // Draw rising silver-white dust particles using fast fillRect
      ctx.fillStyle = '#ffffff'
      for (const m of motes) {
        m.x += m.vx
        m.y += m.vy
        m.twinkle += m.twinkleSpeed
        if (m.y < -4) {
          m.y = height + 4
          m.x = Math.random() * width
        }
        if (m.x < -4) m.x = width + 4
        if (m.x > width + 4) m.x = -4

        ctx.globalAlpha = m.alpha * (0.4 + 0.6 * Math.sin(m.twinkle))
        ctx.fillRect(m.x, m.y, m.size, m.size)
      }

      ctx.globalAlpha = 1
      frameId = window.requestAnimationFrame(drawFrame)
    }

    frameId = window.requestAnimationFrame(drawFrame)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
}
