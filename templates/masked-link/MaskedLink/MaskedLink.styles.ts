import styled, { css } from 'styled-components'
import { maskedTheme } from '@/styles/MaskedThemes/MaskedThemes'
import type { MaskedLinkInternalProps } from './MaskedLink.types'

export const MaskedLinkRoot = styled.a<MaskedLinkInternalProps>`
  box-sizing: border-box;
  /* inline por natureza: nunca quebra o fluxo do parágrafo */
  display: inline;
  color: var(--mc-link-fg, currentColor);
  cursor: pointer;
  text-decoration-color: var(--mc-link-decoration, currentColor);
  text-underline-offset: 0.15em;
  transition: color 120ms ease;

  &:hover {
    color: var(--mc-link-fg-hover, var(--mc-link-fg, currentColor));
  }

  &:focus-visible {
    outline: 2px solid var(--mc-link-fg, currentColor);
    outline-offset: 2px;
    border-radius: ${maskedTheme.radius.sm};
  }

  &:active {
    text-decoration-thickness: 2px;
  }

  ${({ $variant }) =>
    $variant === 'standalone' &&
    css`
      font-weight: ${maskedTheme.fontWeight.medium};
    `}

  ${({ $underline }) => {
    switch ($underline) {
      case 'always':
        return css`
          text-decoration-line: underline;
        `
      case 'none':
        return css`
          text-decoration-line: none;
        `
      default:
        return css`
          text-decoration-line: none;
          &:hover {
            text-decoration-line: underline;
          }
        `
    }
  }}  
  
  ${({ $disabled }) =>
    $disabled &&
    css`
      color: var(--mc-link-fg-disabled, inherit);
      opacity: 0.5;
      cursor: not-allowed;
      text-decoration-line: none;
    `}
`
