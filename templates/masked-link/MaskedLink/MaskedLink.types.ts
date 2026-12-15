import type {
  AnchorHTMLAttributes,
  CSSProperties,
  ElementType,
  HTMLAttributeAnchorTarget,
  MouseEvent,
  ReactNode
} from 'react'
import type { ColorThemeName } from '@/styles/MaskedThemes/ColorThemes'
import type { LinkTokenOverrides } from './linkTokens'

/** Aparência do link. Default 'inline'. */
export type LinkVariant = 'inline' | 'standalone' | 'muted'

/** Comportamento do sublinhado. Default por variante (inline: always). */
export type LinkUnderline = 'always' | 'hover' | 'none'

/** Props próprias do MaskedLink (API pública). */
export type MaskedLinkBaseProps = {
  /** Destino do link (obrigatório). */
  href: string
  variant?: LinkVariant
  underline?: LinkUnderline
  /**
   * Força tratamento de link externo. Quando omitido, URLs que começam  
   * com http:// ou https:// são detectadas automaticamente.  
   */
  external?: boolean
  /** target customizado. Default: '_blank' em links externos. */
  target?: HTMLAttributeAnchorTarget
  /** rel customizado. Default: 'noopener noreferrer' quando target='_blank'. */
  rel?: string
  /**
   * Desabilita o link: renderiza <span> (sem href, sem navegação),  
   * aria-disabled, fora da ordem de tabulação e imune a clique/teclado.  
   */
  disabled?: boolean
  /** Paleta registrada ou chave da paleta (cor de destaque do link). */
  colorTheme?: ColorThemeName
  /** Overrides granulares de tokens --mc-link-*. */
  tokens?: LinkTokenOverrides
  /** Componente de link (ex.: next/link). Precedência: prop > provider > <a>. */
  linkComponent?: ElementType
  className?: string
  style?: CSSProperties
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

/** Props transient internas (styled-components) — nunca API pública. */
export type MaskedLinkInternalProps = {
  $variant: LinkVariant
  $underline: LinkUnderline
  $disabled: boolean
}

export type MaskedLinkProps = MaskedLinkBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof MaskedLinkBaseProps | 'style' | 'href'>
