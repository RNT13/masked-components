import { useState } from 'react'

/**
 * usePrevious — retorna o valor do render anterior.  
 * Útil para comparar props, animar transições e detectar mudanças.  
 *
 * Implementado com o padrão "adjust state during render" do React:  
 * setState durante o render é permitido para estado derivado de props —  
 * o React re-renderiza imediatamente antes de commitar.  
 */
export function usePrevious<T>(value: T): T | undefined {
  const [state, setState] = useState<{ curr: T; prev?: T }>({ curr: value })

  if (state.curr !== value) {
    setState({ curr: value, prev: state.curr })
  }

  return state.prev
}
