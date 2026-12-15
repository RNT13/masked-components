import styled from 'styled-components'
import { maskedTheme } from '@/styles/MaskedThemes/MaskedThemes'
import type { MaskedImageInternalProps } from './MaskedImage.types'

export const MaskedImg = styled.img<MaskedImageInternalProps>`
  box-sizing: border-box;
  display: block;
  max-width: 100%;
  height: auto;
  object-fit: ${({ $fit }) => $fit};
  ${({ $aspectRatio }) => $aspectRatio && `aspect-ratio: ${$aspectRatio};`}
  ${({ $radius }) =>
    $radius !== undefined &&
    `border-radius: ${typeof $radius === 'number' ? `${$radius}px` : $radius};`}  
  background: var(--mc-image-bg, ${maskedTheme.colors?.surfaceColor ?? '#ffffff'});
`
