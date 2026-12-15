'use client'

import type { KeyboardEvent, MouseEvent } from 'react'

import { useMaskedConfig } from '@/components/ui/MaskedConfigProvider'
import { useMaskedTheme } from '@/styles/MaskedThemes/useMaskedTheme'

import { MaskedLinkRoot } from './MaskedLink.styles'
import { resolveLinkTokens } from './linkTokens'
import type { MaskedLinkProps } from './MaskedLink.types'

const EXTERNAL_RE = /^https?:\/\//i

/**
 * Link textual standalone — leve, inline por natureza.  
 *
 * Usa o `linkComponent` do MaskedConfigProvider (ex.: next/link) quando  
 * definido; sem provider, renderiza <a> nativo. Funciona dentro de  
 * parágrafos sem quebrar o fluxo (display: inline, sem wrappers).  
 *
 * Links externos (http/https, ou `external`) abrem com target="_blank"  
 * e rel="noopener noreferrer" por padrão — ambos personalizáveis.  
 *
 * `disabled` renderiza <span> sem href: o elemento deixa de ser um link  
 * funcional para navegadores, leitores de tela e teclado.  
 *
 * Diferença para MaskedButton variant="link": aquele é uma ação/CTA com  
 * aparência de link e toda a estrutura de botão; este é um link textual  
 * de verdade, para navegação e conteúdo corrido.  
 *
 * @example  
 * Texto com um <MaskedLink href="/docs">link inline</MaskedLink> no meio.  
 * <MaskedLink href="https://exemplo.com" variant="standalone">Externo</MaskedLink>  
 */
export function MaskedLink(props: MaskedLinkProps) {
  const theme = useMaskedTheme()
  const config = useMaskedConfig()
  const {
    href,
    variant = 'inline',
    underline,
    external,
    target,
    rel,
    disabled = false,
    colorTheme,
    tokens,
    linkComponent,
    className,
    style,
    children,
    onClick,
    ...rest
  } = props

  const isExternal = external ?? EXTERNAL_RE.test(href)
  const resolvedTarget = target ?? (isExternal ? '_blank' : undefined)
  const resolvedRel = rel ?? (resolvedTarget === '_blank' ? 'noopener noreferrer' : undefined)
  const resolvedUnderline = underline ?? (variant === 'inline' ? 'always' : 'hover')
  const tokenStyle = resolveLinkTokens({ variant, colorTheme, tokens }, theme)

  // Renderizador de link: prop > provider > <a> nativo
  const LinkTag = linkComponent ?? config.linkComponent

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    onClick?.(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (disabled && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return (
    <MaskedLinkRoot
      as={disabled ? 'span' : LinkTag}
      href={disabled ? undefined : href}
      target={disabled ? undefined : resolvedTarget}
      rel={disabled ? undefined : resolvedRel}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      $variant={variant}
      $underline={resolvedUnderline}
      $disabled={disabled}
      className={className}
      style={{ ...tokenStyle, ...style }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </MaskedLinkRoot>
  )
}
