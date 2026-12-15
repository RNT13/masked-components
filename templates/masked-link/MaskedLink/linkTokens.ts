import { buildTokenStyle, resolveSurface } from '@/styles/MaskedThemes/surfaceTokens'
import { resolveSemanticColors } from '@/styles/MaskedThemes/semanticColors'
import type { DefaultTheme } from 'styled-components'
import type { ColorThemeName } from '@/styles/MaskedThemes/ColorThemes'
import type { LinkVariant } from './MaskedLink.types'

/** Overrides granulares de tokens --mc-link-* (chave = nome sem prefixo). */
export interface LinkTokenOverrides {
  fg?: string
  fgHover?: string
  decoration?: string
}

export interface ResolveLinkTokensInput {
  variant?: LinkVariant
  colorTheme?: ColorThemeName
  tokens?: LinkTokenOverrides
}

/**
 * Deriva tokens --mc-link-*:  
 * - inline/standalone: cor de destaque (colorTheme) ou texto do tema;  
 * - muted: cor secundária, destaque só no hover.  
 * Precedência: tokens > colorTheme > tema.  
 */
export function resolveLinkTokens(
  input: ResolveLinkTokensInput,
  theme: DefaultTheme
): Record<string, string> {
  const semantic = resolveSemanticColors(theme)
  const plain = resolveSurface('plain', input.colorTheme, theme)
  const accent = input.colorTheme ? plain.accent : semantic.text

  let base: Record<string, string | undefined> = {}

  switch (input.variant) {
    case 'muted':
      base = { fg: semantic.muted, fgHover: accent }
      break
    case 'standalone':
      base = { fg: accent, fgHover: accent }
      break
    default:
      base = { fg: accent, fgHover: accent }
  }

  return buildTokenStyle('link', base, input.tokens)
}
