'use client'

import { useState } from 'react'
import { useInView } from '@/hooks/masked-hooks/useInView'
import { useInterval } from '@/hooks/masked-hooks/useInterval'
import { usePrefersReducedMotion } from '@/hooks/masked-hooks/usePrefersReducedMotion'
import { Cursor, TypewriterRoot } from './MaskedTypewriter.styles'
import type { MaskedTypewriterProps } from './MaskedTypewriter.types'

type Phase = 'typing' | 'pausing' | 'deleting'

interface Machine {
  index: number
  length: number
  phase: Phase
}

const INITIAL: Machine = { index: 0, length: 0, phase: 'typing' }

export function MaskedTypewriter({
  text,
  speed = 45,
  deleteSpeed,
  pause = 1600,
  cursor = true,
  cursorChar = '|',
  loop = true,
  startOnMount = false,
  className
}: MaskedTypewriterProps) {
  const texts = Array.isArray(text) ? text : [text]
  const reduced = usePrefersReducedMotion()
  const { ref, isVisible } = useInView<HTMLSpanElement>(0.1, true)
  const started = startOnMount || isVisible

  // Máquina de fases em state com updates funcionais: imune a batching
  // (vários ticks no mesmo frame sempre recebem o estado mais recente).
  const [machine, setMachine] = useState<Machine>(INITIAL)

  // reinicia quando o texto muda — padrão "adjust state during render":
  // depende do conteúdo, não da identidade do array (recriado a cada render)
  const textsKey = texts.join('')
  const [prevKey, setPrevKey] = useState(textsKey)
  if (prevKey !== textsKey) {
    setPrevKey(textsKey)
    setMachine(INITIAL)
  }

  const eraseSpeed = deleteSpeed ?? Math.max(20, Math.round(speed / 2))
  const single = texts.length <= 1

  const delay =
    !started || reduced
      ? null
      : machine.phase === 'typing'
        ? speed
        : machine.phase === 'pausing'
          ? pause
          : eraseSpeed

  useInterval(() => {
    setMachine((s) => {
      const current = texts[s.index] ?? ''

      if (s.phase === 'typing') {
        if (s.length < current.length) {
          return { ...s, length: s.length + 1 }
        }
        if (single && !loop) {
          return s // texto único sem loop: para com o texto completo
        }
        return { ...s, phase: 'pausing' }
      }

      if (s.phase === 'pausing') {
        return single && loop
          ? { ...s, phase: 'typing', length: 0 } // reinicia o mesmo texto
          : { ...s, phase: 'deleting' }
      }

      // deleting
      if (s.length > 0) {
        return { ...s, length: s.length - 1 }
      }
      return { index: (s.index + 1) % texts.length, length: 0, phase: 'typing' }
    })
  }, delay)

  const { index, length } = machine
  const current = texts[index] ?? ''
  const shown = reduced || !started ? current : current.slice(0, length)

  return (
    <TypewriterRoot ref={ref} className={className} aria-label={current}>
      <span aria-hidden="true">{shown}</span>
      {cursor && !reduced && <Cursor aria-hidden="true">{cursorChar}</Cursor>}
    </TypewriterRoot>
  )
}
