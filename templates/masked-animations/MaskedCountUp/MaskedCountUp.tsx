'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from '@/hooks/masked-hooks/useInView'
import { usePrefersReducedMotion } from '@/hooks/masked-hooks/usePrefersReducedMotion'
import { CountUpRoot } from './MaskedCountUp.styles'
import type { MaskedCountUpProps } from './MaskedCountUp.types'

const easings = {
  linear: (t: number) => t,
  easeOut: (t: number) => 1 - Math.pow(1 - t, 3)
} as const

/**
 * MaskedCountUp — número que transiciona de `from` até `to`.  
 *
 * Dispara ao entrar em view (useInView) ou no mount.  
 * Com prefers-reduced-motion, renderiza o valor final sem animar.  
 *
 * @example  
 * <MaskedCountUp to={1280} suffix=" usuários" />  
 * <MaskedCountUp to={99.9} decimals={1} format={(v) => `${v}%`} />  
 */
export function MaskedCountUp({
  to,
  from = 0,
  duration = 1200,
  decimals = 0,
  format,
  prefix = '',
  suffix = '',
  easing = 'easeOut',
  startOnView = true,
  respectReducedMotion = true,
  className
}: MaskedCountUpProps) {
  const reduced = usePrefersReducedMotion()
  const { ref, isVisible } = useInView<HTMLSpanElement>(0.4, true)
  const [value, setValue] = useState(from)
  const startedRef = useRef(false)

  const shouldStart = startOnView ? isVisible : true
  const skipAnimation = respectReducedMotion && reduced

  useEffect(() => {
    if (!shouldStart || startedRef.current || skipAnimation || duration <= 0) return
    startedRef.current = true

    let raf = 0
    // O relógio da animação é o timestamp do próprio rAF — capturado no
    // primeiro frame, não em performance.now() (que pode divergir do
    // relógio dos frames, ex.: em testes com rAF mockado).
    let start: number | null = null
    const ease = easings[easing]

    const tick = (now: number) => {
      if (start === null) start = now
      const t = Math.min((now - start) / duration, 1)
      setValue(from + (to - from) * ease(t))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [shouldStart, skipAnimation, from, to, duration, easing])

  // Sem animação (reduced motion ou duration 0): mostra o valor final
  // diretamente, sem setState — mas só depois de started, como antes.
  const shown = (skipAnimation || duration <= 0) && shouldStart ? to : value
  const text = format ? format(shown) : `${prefix}${shown.toFixed(decimals)}${suffix}`

  return (
    <CountUpRoot ref={ref} className={className}>
      {text}
    </CountUpRoot>
  )
}
