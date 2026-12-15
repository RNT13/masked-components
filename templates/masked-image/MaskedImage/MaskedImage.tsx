'use client'

import { useState } from 'react'

import { useMaskedConfig } from '@/components/ui/MaskedConfigProvider'

import { MaskedImg } from './MaskedImage.styles'
import type { MaskedImageProps } from './MaskedImage.types'

/**
 * Imagem standalone — abstrai o renderizador de imagem do framework.  
 *
 * Usa o `imageComponent` do MaskedConfigProvider (ex.: next/image) quando  
 * definido; sem provider, renderiza <img> nativo. As props fill, sizes,  
 * priority, quality, placeholder, blurDataURL e unoptimized só são  
 * repassadas ao componente injetado — o <img> nativo as ignora.  
 *
 * Fallback: `fallback` como string troca o src uma única vez (sem loop);  
 * como ReactNode, renderiza o conteúdo; sem fallback, renderiza null.  
 *
 * Detecção pré-hidratação: o ref callback verifica `complete` +  
 * `naturalWidth === 0` na montagem — o evento onError não dispara  
 * retroativamente para <img> que já falhou no HTML do SSR.  
 *
 * Acessibilidade: `alt` é obrigatório na tipagem. Para imagem decorativa,  
 * passe alt="" explicitamente — decisão do consumidor, não do componente.  
 *
 * @example  
 * <MaskedImage src="/capa.jpg" alt="Capa do artigo" width={800} height={450} />  
 * <MaskedImage src="/foto.jpg" alt="" aspectRatio="1/1" radius="full" fallback="/placeholder.jpg" />  
 */
export function MaskedImage(props: MaskedImageProps) {
  const config = useMaskedConfig()
  const {
    src,
    alt,
    width,
    height,
    aspectRatio,
    fit = 'cover',
    radius,
    loading = 'lazy',
    fallback,
    imageComponent,
    fill,
    sizes,
    priority,
    quality,
    placeholder,
    blurDataURL,
    unoptimized,
    className,
    style,
    onError,
    ...rest
  } = props

  const [failed, setFailed] = useState(false)
  const [fallbackFailed, setFallbackFailed] = useState(false)

  // Renderizador de imagem: prop > provider > <img> nativo
  const ImageTag = imageComponent ?? config.imageComponent

  const handleError = (isFallback: boolean) => {
    if (isFallback) {
      setFallbackFailed(true)
    } else {
      setFailed(true)
    }
    onError?.()
  }

  // Detecta imagem que já falhou antes da hidratação — o evento
  // onError não dispara retroativamente para <img> quebrado no SSR.
  const checkBroken = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth === 0) {
      setFailed(true)
    }
  }

  // Mesma verificação para a imagem de fallback (string): se o fallback
  // também já veio quebrado, marca fallbackFailed para renderizar null.
  const checkFallbackBroken = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth === 0) {
      setFallbackFailed(true)
    }
  }

  // Falhou: fallback string (uma tentativa), fallback node, ou nada
  if (failed) {
    if (typeof fallback === 'string') {
      if (fallbackFailed) return null
      return (
        <MaskedImg
          ref={checkFallbackBroken}
          src={fallback}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          $fit={fit}
          $aspectRatio={aspectRatio}
          $radius={radius}
          className={className}
          style={style}
          onError={() => handleError(true)}
        />
      )
    }
    return fallback ? <>{fallback}</> : null
  }

  if (ImageTag) {
    return (
      <ImageTag
        ref={checkBroken}
        src={src}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        fill={fill}
        sizes={sizes}
        priority={priority}
        quality={quality}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        unoptimized={unoptimized}
        loading={priority ? undefined : loading}
        className={className}
        style={{
          objectFit: fit,
          aspectRatio,
          borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
          ...style
        }}
        onError={() => handleError(false)}
        {...rest}
      />
    )
  }

  return (
    <MaskedImg
      ref={checkBroken}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : loading}
      $fit={fit}
      $aspectRatio={aspectRatio}
      $radius={radius}
      className={className}
      style={style}
      onError={() => handleError(false)}
      {...rest}
    />
  )
}
