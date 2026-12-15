import type { CSSProperties, ElementType, ImgHTMLAttributes, ReactNode } from 'react'

/** object-fit da imagem. Default 'cover'. */
export type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'

/** Props próprias do MaskedImage (API pública). */
export type MaskedImageBaseProps = {
  /** Origem da imagem (obrigatória). */
  src: string
  /** Texto alternativo (obrigatório — use "" só para imagem decorativa, decisão explícita). */
  alt: string
  width?: number
  height?: number
  /** aspect-ratio CSS (ex.: '16/9'). Sobrepõe width/height no layout. */
  aspectRatio?: string
  fit?: ImageFit
  /** border-radius (px ou token CSS). */
  radius?: number | string
  /** Default 'lazy'. Ignorado quando `priority` é true. */
  loading?: 'lazy' | 'eager'
  /**
   * Alternativa em falha de carregamento:  
   * - string: src de imagem substituta (tentada uma única vez, sem loop);  
   * - ReactNode: conteúdo renderizado no lugar da imagem;  
   * - ausente: o componente não renderiza nada após a falha.  
   */
  fallback?: string | ReactNode
  /** Componente de imagem (ex.: next/image). Precedência: prop > provider > <img>. */
  imageComponent?: ElementType

  /* ---- repassadas ao imageComponent injetado (compatível com next/image) ---- */
  fill?: boolean
  sizes?: string
  priority?: boolean
  quality?: number
  placeholder?: 'blur' | 'empty'
  blurDataURL?: string
  unoptimized?: boolean

  className?: string
  style?: CSSProperties
  onError?: () => void
}

/** Props transient internas (styled-components) — nunca API pública. */
export type MaskedImageInternalProps = {
  $fit: ImageFit
  $aspectRatio?: string
  $radius?: number | string
}

export type MaskedImageProps = MaskedImageBaseProps &
  Omit<ImgHTMLAttributes<HTMLImageElement>, keyof MaskedImageBaseProps | 'style' | 'src' | 'alt'>
