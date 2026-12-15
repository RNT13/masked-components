// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import { MaskedLink } from '../../templates/masked-link/MaskedLink/MaskedLink'
import { MaskedConfigProvider } from '../../templates/masked-config/MaskedConfigProvider'

afterEach(cleanup)

const FakeLink = (props: Record<string, unknown>) => (
  <a data-fake-link="true" href={props.href as string}>
    {props.children as React.ReactNode}
  </a>
)

describe('MaskedLink', () => {
  it('sem provider: renderiza <a> nativo com href', () => {
    const html = renderToStaticMarkup(<MaskedLink href="/docs">Docs</MaskedLink>)
    expect(html).toContain('<a')
    expect(html).toContain('href="/docs"')
    expect(html).toContain('Docs')
  })

  it('com provider: usa o linkComponent injetado', () => {
    render(
      <MaskedConfigProvider config={{ linkComponent: FakeLink }}>
        <MaskedLink href="/docs">Docs</MaskedLink>
      </MaskedConfigProvider>
    )
    expect(document.querySelector('[data-fake-link="true"]')).not.toBeNull()
  })

  it('prop linkComponent tem precedência sobre o provider', () => {
    const Other = (p: Record<string, unknown>) => <a data-other="true" href={p.href as string} />
    render(
      <MaskedConfigProvider config={{ linkComponent: FakeLink }}>
        <MaskedLink href="/x" linkComponent={Other}>
          x
        </MaskedLink>
      </MaskedConfigProvider>
    )
    expect(document.querySelector('[data-other="true"]')).not.toBeNull()
    expect(document.querySelector('[data-fake-link="true"]')).toBeNull()
  })

  it('detecta externo automaticamente: target _blank + rel seguro', () => {
    const html = renderToStaticMarkup(<MaskedLink href="https://exemplo.com">ext</MaskedLink>)
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('links internos, âncoras e relativos não são externos', () => {
    for (const href of ['/docs', '#secao', './pagina', 'mailto:a@b.c']) {
      const html = renderToStaticMarkup(<MaskedLink href={href}>x</MaskedLink>)
      expect(html).not.toContain('target=')
      expect(html).not.toContain('noopener')
    }
  })

  it('target e rel explícitos prevalecem', () => {
    const html = renderToStaticMarkup(
      <MaskedLink href="https://exemplo.com" target="_self" rel="nofollow">
        x
      </MaskedLink>
    )
    expect(html).toContain('target="_self"')
    expect(html).toContain('rel="nofollow"')
  })

  it('external=true força _blank mesmo em URL relativa', () => {
    const html = renderToStaticMarkup(
      <MaskedLink href="/sair" external>
        x
      </MaskedLink>
    )
    expect(html).toContain('target="_blank"')
  })

  it('inline: renderiza <a> dentro de parágrafo sem wrapper de bloco', () => {
    const { container } = render(
      <p>
        Texto com <MaskedLink href="/docs">link</MaskedLink> no meio.
      </p>
    )
    const link = container.querySelector('p > a')
    expect(link).not.toBeNull()
    expect(link?.textContent).toBe('link')
  })

  it('variantes standalone e muted renderizam como link', () => {
    render(
      <>
        <MaskedLink href="/a" variant="standalone">
          S
        </MaskedLink>
        <MaskedLink href="/b" variant="muted">
          M
        </MaskedLink>
      </>
    )
    expect(screen.getByText('S').closest('a')).not.toBeNull()
    expect(screen.getByText('M').closest('a')).not.toBeNull()
  })

  it('disabled: vira <span> sem href, aria-disabled, fora do tab order', () => {
    render(
      <MaskedLink href="/docs" disabled>
        Docs
      </MaskedLink>
    )
    const el = screen.getByText('Docs')
    expect(el.tagName).toBe('SPAN')
    expect(el.getAttribute('href')).toBeNull()
    expect(el.getAttribute('aria-disabled')).toBe('true')
    expect(el.getAttribute('tabindex')).toBe('-1')
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('disabled: clique e teclado não navegam nem disparam onClick', () => {
    const onClick = vi.fn()
    render(
      <MaskedLink href="/docs" disabled onClick={onClick}>
        Docs
      </MaskedLink>
    )
    const el = screen.getByText('Docs')
    fireEvent.click(el)
    fireEvent.keyDown(el, { key: 'Enter' })
    expect(onClick).not.toHaveBeenCalled()
  })

  it('habilitado: onClick é chamado', () => {
    const onClick = vi.fn()
    render(
      <MaskedLink href="/docs" onClick={onClick}>
        Docs
      </MaskedLink>
    )
    fireEvent.click(screen.getByText('Docs'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
