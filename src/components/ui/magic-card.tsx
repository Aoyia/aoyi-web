import React, { useCallback, useEffect, useRef } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue } from 'motion/react'
import { cn } from '@/lib/utils'

interface MagicCardProps {
  children?: React.ReactNode
  className?: string
  gradientSize?: number
  gradientColor?: string
  gradientOpacity?: number
  gradientFrom?: string
  gradientTo?: string
}

export function MagicCard({
  children,
  className,
  gradientSize = 200,
  gradientColor = '#262626',
  gradientOpacity = 0.8,
  gradientFrom = '#6366f1',
  gradientTo = '#8b5cf6',
}: MagicCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(-gradientSize)
  const mouseY = useMotionValue(-gradientSize)

  const reset = useCallback(() => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = mouseX.get()
    const y = mouseY.get()
    const distances = {
      left: x,
      right: rect.width - x,
      top: y,
      bottom: rect.height - y,
    }
    const closestEdge = Object.entries(distances).reduce(
      (closest, [edge, distance]) =>
        distance < closest.distance ? { edge, distance } : closest,
      { edge: 'left', distance: distances.left }
    ).edge
    switch (closestEdge) {
      case 'left':
        animate(mouseX, -gradientSize)
        break
      case 'right':
        animate(mouseX, rect.width + gradientSize)
        break
      case 'top':
        animate(mouseY, -gradientSize)
        break
      case 'bottom':
        animate(mouseY, rect.height + gradientSize)
        break
      default:
        animate(mouseX, -gradientSize)
        animate(mouseY, -gradientSize)
    }
  }, [gradientSize, mouseX, mouseY])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      mouseX.set(e.clientX - rect.left)
      mouseY.set(e.clientY - rect.top)
    },
    [mouseX, mouseY]
  )

  useEffect(() => {
    reset()
  }, [reset])

  useEffect(() => {
    const handleGlobalPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) reset()
    }
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') reset()
    }
    window.addEventListener('pointerout', handleGlobalPointerOut)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('pointerout', handleGlobalPointerOut)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [reset])

  return (
    <motion.div
      ref={ref}
      className={cn(
        'group relative overflow-hidden rounded-xl border border-transparent shadow-sm',
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onPointerEnter={reset}
      style={{
        background: useMotionTemplate`linear-gradient(rgba(255,255,255,0.95) 0 0) padding-box, radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientFrom}, ${gradientTo}, rgba(228,228,231,0.5) 100%) border-box`,
      }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 100%)`,
          opacity: gradientOpacity,
        }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  )
}
