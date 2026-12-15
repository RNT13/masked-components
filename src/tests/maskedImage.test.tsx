// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import { MaskedImage } from '../../templates/masked-image/MaskedImage/MaskedImage'
import { MaskedConfigProvider } from '../../templates/masked-config/MaskedConfigProvider'

const origComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete')
const origNaturalWidth = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'naturalWidth')

afterEach(() => {
  cleanup()
  if (origComplete) Object.defineProperty(HTMLImageElement.prototype, 'complete', origComplete)
  if (origNaturalWidth)
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', origNaturalWidth)
})

// Simula next/image: recebe props estendidas e renderiza <img>
const FakeNextImage = (props: Record<string, unknown>) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    data-next-image="true"
    src={props.src as string}
    alt={props.alt as string}
    data-fill={String(props.fill ?? false)}
    data-priority={String(props.priority ?? false)}
    data-sizes={(props.sizes as string) ?? ''}
    onError={props.onError as () => void}
  />
)

describe('MaskedImage', () => {
  it('sem provider: <img> nativo com lazy por padrão', () => {
    const html = renderToStaticMarkup(<MaskedImage src="/a.jpg" alt="A" width={100} height={50} />)
    expect(html).toContain('<img')
    expect(html).toContain('src="/a.jpg"')
    expect(html).toContain('alt="A"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('width="100"')
  })

  it('loading="eager" e priority => eager', () => {
    expect(renderToStaticMarkup(<MaskedImage src="/a.jpg" alt="A" loading="eager" />)).toContain(
      'loading="eager"'
    )
    expect(renderToStaticMarkup(<MaskedImage src="/a.jpg" alt="A" priority />)).toContain(
      'loading="eager"'
    )
  })

  it('com provider: usa imageComponent e repassa props next/image', () => {
    render(
      <MaskedConfigProvider config={{ imageComponent: FakeNextImage }}>
        <MaskedImage src="/a.jpg" alt="A" fill sizes="100vw" priority quality={80} />
      </MaskedConfigProvider>
    )
    const img = document.querySelector('[data-next-image="true"]')!
    expect(img.getAttribute('data-fill')).toBe('true')
    expect(img.getAttribute('data-priority')).toBe('true')
    expect(img.getAttribute('data-sizes')).toBe('100vw')
  })

  it('config parcial (só linkComponent): imagem continua nativa', () => {
    const FakeLink = (p: Record<string, unknown>) => <a href={p.href as string} />
    const html = renderToStaticMarkup(
      <MaskedConfigProvider config={{ linkComponent: FakeLink }}>
        <MaskedImage src="/a.jpg" alt="A" />
      </MaskedConfigProvider>
    )
    expect(html).toContain('<img')
    expect(html).not.toContain('data-next-image')
  })

  it('prop imageComponent tem precedência sobre o provider', () => {
    const Other = (p: Record<string, unknown>) => (
      <img data-other="true" src={p.src as string} alt={p.alt as string} />
    )
    render(
      <MaskedConfigProvider config={{ imageComponent: FakeNextImage }}>
        <MaskedImage src="/a.jpg" alt="A" imageComponent={Other} />
      </MaskedConfigProvider>
    )
    expect(document.querySelector('[data-other="true"]')).not.toBeNull()
  })

  it('falha sem fallback: renderiza null', () => {
    const { container } = render(<MaskedImage src="/x.jpg" alt="X" />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
  })

  it('falha com fallback string: troca o src uma vez, sem loop', () => {
    const { container } = render(<MaskedImage src="/x.jpg" alt="X" fallback="/ph.jpg" />)
    fireEvent.error(container.querySelector('img')!)
    const img = container.querySelector('img')!
    expect(img.getAttribute('src')).toBe('/ph.jpg')
    fireEvent.error(img) // fallback também falha -> null, sem loop
    expect(container.querySelector('img')).toBeNull()
  })

  it('falha com fallback ReactNode: renderiza o conteúdo', () => {
    render(<MaskedImage src="/x.jpg" alt="X" fallback={<span data-fb>sem imagem</span>} />)
    fireEvent.error(document.querySelector('img')!)
    expect(document.querySelector('[data-fb]')).not.toBeNull()
  })

  it('onError do consumidor é chamado', () => {
    const onError = vi.fn()
    const { container } = render(<MaskedImage src="/x.jpg" alt="X" onError={onError} />)
    fireEvent.error(container.querySelector('img')!)
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('imagem injetada também aciona fallback em erro', () => {
    render(
      <MaskedConfigProvider config={{ imageComponent: FakeNextImage }}>
        <MaskedImage src="/x.jpg" alt="X" fallback={<span data-fb>fb</span>} />
      </MaskedConfigProvider>
    )
    fireEvent.error(document.querySelector('[data-next-image="true"]')!)
    expect(document.querySelector('[data-fb]')).not.toBeNull()
  })

  it('imagem já quebrada na montagem: ref detecta e ativa fallback', () => {
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      get: () => true,
      configurable: true
    })
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      get: () => 0,
      configurable: true
    })
    render(
      <MaskedImage src="/broken.png" alt="x" width={10} height={10} fallback={<span>FB</span>} />
    )
    expect(screen.getByText('FB')).toBeTruthy()
  })

  it('fallback string já quebrado na montagem: renderiza null', () => {
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      get: () => true,
      configurable: true
    })
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      get: () => 0,
      configurable: true
    })
    const { container } = render(
      <MaskedImage src="/broken.png" alt="x" width={10} height={10} fallback="/also-broken.png" />
    )
    expect(container.querySelector('img')).toBeNull()
  })
})
