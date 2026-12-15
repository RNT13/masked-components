import type { Framework, NpmDep, PathRoot } from './types'

/**
 * Registro único de tudo que a CLI instala.
 * Fonte da verdade: pastas de templates/, dependências entre componentes,
 * pacotes npm e avisos. Conferido por templates-integrity.test.ts.
 */

export interface TemplateMapping {
  dir: string
  to: PathRoot
  subdir?: string
  include?: string[]
  exclude?: string[]
}

export interface ComponentWarning {
  unlessFramework?: Framework[]
  message: string
}

export interface ComponentEntry {
  id: string
  label: string
  description: string
  templates: TemplateMapping[]
  requires?: string[]
  dependencies?: NpmDep[]
  externals?: string[]
  frameworks?: Framework[]
  warnings?: ComponentWarning[]
  notes?: string[]
  /**
   * Preset: não copia arquivos — apenas agrupa ids em `requires` e instala
   * o conjunto de uma vez. Exibido em seção separada no --list.
   */
  preset?: true
}

const STYLED: NpmDep = { name: 'styled-components', range: '^6.1.0' }
const FORMIK: NpmDep = { name: 'formik', range: '^2.4.0' }

const THEME_PROVIDER_NOTE =
  'Envolva a aplicação com <ThemeProvider theme={maskedTheme}> (styled-components), ' +
  'importando de styles/MaskedThemes/MaskedThemes.'

const CONFIG_PROVIDER_NOTE =
  'Opcional: <MaskedConfigProvider> configura linkComponent, imageComponent, ' +
  'toasts e locale padrão uma única vez para toda a lib.'

export const registry: ComponentEntry[] = [
  {
    id: 'masked-utils',
    label: 'Masked Utils',
    description:
      'Funções puras: moeda, número, data, hora, duração, nomes, cores, erros e espaçamento',
    templates: [{ dir: 'masked-utils', to: 'utils', subdir: 'masked-utils' }]
  },
  {
    id: 'masked-themes',
    label: 'Masked Themes',
    description: 'Tema base, temas prontos (light/dark/paleta) e registro de colorTheme',
    templates: [{ dir: 'masked-themes', to: 'styles', subdir: 'MaskedThemes' }],
    requires: ['masked-utils'],
    dependencies: [STYLED],
    notes: [THEME_PROVIDER_NOTE]
  },
  {
    id: 'masked-animations',
    label: 'Masked Animations',
    description: 'Animações reveal, contínuas e controladas',
    templates: [{ dir: 'masked-animations', to: 'styles', subdir: 'MaskedAnimations' }],
    requires: ['masked-primitives', 'masked-hooks'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-config',
    label: 'Masked Config Provider',
    description: 'Provider global opcional: linkComponent, imageComponent, toasts, locale',
    templates: [{ dir: 'masked-config', to: 'components' }]
  },
  {
    id: 'masked-primitives',
    label: 'Masked Primitives',
    description: 'Portal, focus-trap, scroll-lock, click-outside, escape, mounted, composeRefs',
    templates: [{ dir: 'masked-primitives', to: 'hooks', subdir: 'masked-primitives' }]
  },
  {
    id: 'masked-skeleton',
    label: 'Masked Skeleton',
    description: 'Placeholder de carregamento (autossuficiente, tokens --mc-skeleton-*)',
    templates: [{ dir: 'masked-skeleton', to: 'components' }],
    dependencies: [STYLED]
  },
  {
    id: 'masked-div',
    label: 'Masked Div',
    description:
      'Container base polimórfico (as): plain, card, outlined, glass — tokens --mc-div-*',
    templates: [{ dir: 'masked-layout/MaskedDiv', to: 'components', subdir: 'MaskedDiv' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-stack',
    label: 'Masked Stack',
    description:
      'Flex com gap semântico e divisor: column, row, inline, spread — tokens --mc-stack-*',
    templates: [{ dir: 'masked-layout/MaskedStack', to: 'components', subdir: 'MaskedStack' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-grid',
    label: 'Masked Grid',
    description:
      'Grid responsivo: equal, auto, feature, sidebar — colunas por breakpoint, tokens --mc-grid-*',
    templates: [{ dir: 'masked-layout/MaskedGrid', to: 'components', subdir: 'MaskedGrid' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-container',
    label: 'Masked Container',
    description:
      'Largura de página + gutters responsivos: narrow, default, wide, full — tokens --mc-container-*',
    templates: [
      { dir: 'masked-layout/MaskedContainer', to: 'components', subdir: 'MaskedContainer' }
    ],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-section',
    label: 'Masked Section',
    description:
      'Seção semântica com cabeçalho slotável: plain, tinted, bordered, gradient — tokens --mc-section-*',
    templates: [{ dir: 'masked-layout/MaskedSection', to: 'components', subdir: 'MaskedSection' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-divider',
    label: 'Masked Divider',
    description:
      'Divisor horizontal, vertical ou com texto (decorativo ou semântico) — tokens --mc-divider-*',
    templates: [{ dir: 'masked-layout/MaskedDivider', to: 'components', subdir: 'MaskedDivider' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-layout',
    label: 'Masked Layout (preset)',
    description: 'Preset de fundações de layout: instala o conjunto de uma vez',
    // preset não copia arquivos próprios: só agrega os ids em `requires`
    templates: [],
    preset: true,
    requires: [
      'masked-div',
      'masked-stack',
      'masked-grid',
      'masked-container',
      'masked-section',
      'masked-divider',
      'masked-form'
    ]
  },
  {
    id: 'masked-form',
    label: 'Masked Form',
    description:
      'Formulário não-controlado: FormData + validação nativa + validators, injeta error/touched nos campos',
    templates: [{ dir: 'masked-forms/MaskedForm', to: 'components', subdir: 'MaskedForm' }],
    requires: ['masked-input', 'masked-buttons'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-footer',
    label: 'Masked Footer',
    description:
      'Rodapé com marca, colunas de links, redes e copyright: simple, columns, centered — tokens --mc-footer-*',
    templates: [{ dir: 'masked-page/MaskedFooter', to: 'components', subdir: 'MaskedFooter' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-page-header',
    label: 'Masked Page Header',
    description:
      'Cabeçalho de página interna (breadcrumbs, título, ações): simple, banner, gradient — tokens --mc-page-header-*',
    templates: [
      { dir: 'masked-page/MaskedPageHeader', to: 'components', subdir: 'MaskedPageHeader' }
    ],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-header',
    label: 'Masked Header',
    description:
      'Navbar com links, ações e menu mobile em Drawer: static, sticky, transparent, blur — tokens --mc-header-*',
    templates: [{ dir: 'masked-page/MaskedHeader', to: 'components', subdir: 'MaskedHeader' }],
    requires: ['masked-themes', 'masked-config', 'masked-drawer'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-sidebar',
    label: 'Masked Sidebar',
    description:
      'Navegação lateral com colapso e modo mobile em Drawer: fixed, inline, floating, minimal, solid, glass, rail — tokens --mc-sidebar-*',
    templates: [{ dir: 'masked-page/MaskedSidebar', to: 'components', subdir: 'MaskedSidebar' }],
    requires: ['masked-themes', 'masked-config', 'masked-drawer'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-shell',
    label: 'Masked Shell',
    description:
      'Estrutura de página (header, sidebar, conteúdo, footer): app, site, split, centered — tokens --mc-shell-*',
    templates: [{ dir: 'masked-page/MaskedShell', to: 'components', subdir: 'MaskedShell' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-page',
    label: 'Masked Page (preset)',
    description: 'Preset de estrutura de página: instala o conjunto de uma vez',
    // preset não copia arquivos próprios: só agrega os ids em `requires`
    templates: [],
    preset: true,
    requires: [
      'masked-shell',
      'masked-header',
      'masked-sidebar',
      'masked-footer',
      'masked-page-header'
    ]
  },
  {
    id: 'masked-hero',
    label: 'Masked Hero',
    description:
      'Hero de página (eyebrow, título, descrição, botões, mídia): centered, split, gradient, minimal — tokens --mc-hero-*',
    templates: [{ dir: 'masked-marketing/MaskedHero', to: 'components', subdir: 'MaskedHero' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-features',
    label: 'Masked Features',
    description:
      'Lista de recursos em seção: grid, split, spotlight, timeline — tokens --mc-features-*',
    templates: [
      { dir: 'masked-marketing/MaskedFeatures', to: 'components', subdir: 'MaskedFeatures' }
    ],
    requires: ['masked-themes', 'masked-section'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-stats',
    label: 'Masked Stats',
    description:
      'Números de destaque em seção (dl acessível, tendência com texto): row, grid, highlight — tokens --mc-stats-*',
    templates: [{ dir: 'masked-marketing/MaskedStats', to: 'components', subdir: 'MaskedStats' }],
    requires: ['masked-themes', 'masked-config', 'masked-section'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-cta',
    label: 'Masked CTA',
    description: 'Chamada para ação: banner, gradient, split — tokens --mc-cta-*',
    templates: [{ dir: 'masked-marketing/MaskedCTA', to: 'components', subdir: 'MaskedCTA' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-logo-cloud',
    label: 'Masked Logo Cloud',
    description:
      'Nuvem de logos em seção: row, grid, marquee (respeita reduced-motion) — tokens --mc-logo-cloud-*',
    templates: [
      { dir: 'masked-marketing/MaskedLogoCloud', to: 'components', subdir: 'MaskedLogoCloud' }
    ],
    requires: ['masked-themes', 'masked-section'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-testimonials',
    label: 'Masked Testimonials',
    description:
      'Depoimentos em seção (figure/blockquote): grid, carousel (CSS puro), spotlight — tokens --mc-testimonials-*',
    templates: [
      { dir: 'masked-marketing/MaskedTestimonials', to: 'components', subdir: 'MaskedTestimonials' }
    ],
    requires: ['masked-themes', 'masked-config', 'masked-section'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-faq',
    label: 'Masked FAQ',
    description:
      'Perguntas frequentes com details nativo: list, two-columns, boxed — tokens --mc-faq-*',
    templates: [{ dir: 'masked-marketing/MaskedFAQ', to: 'components', subdir: 'MaskedFAQ' }],
    requires: ['masked-themes', 'masked-section'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-pricing',
    label: 'Masked Pricing',
    description:
      'Planos e preços com alternador mensal/anual: cards, table (tabela acessível) — tokens --mc-pricing-*',
    templates: [
      { dir: 'masked-marketing/MaskedPricing', to: 'components', subdir: 'MaskedPricing' }
    ],
    requires: ['masked-themes', 'masked-config', 'masked-section'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-newsletter',
    label: 'Masked Newsletter',
    description:
      'Inscrição de e-mail com estados e região viva: inline, card, band — tokens --mc-newsletter-*',
    templates: [
      { dir: 'masked-marketing/MaskedNewsletter', to: 'components', subdir: 'MaskedNewsletter' }
    ],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-team',
    label: 'Masked Team',
    description:
      'Equipe em seção (avatar com fallback, cargo, links acessíveis): grid, list, cards — tokens --mc-team-*',
    templates: [{ dir: 'masked-marketing/MaskedTeam', to: 'components', subdir: 'MaskedTeam' }],
    requires: ['masked-themes', 'masked-config', 'masked-section', 'masked-avatar'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-contact',
    label: 'Masked Contact',
    description:
      'Contato em seção (labels reais, estados de envio, região viva): split, card, minimal — tokens --mc-contact-*',
    templates: [
      { dir: 'masked-marketing/MaskedContact', to: 'components', subdir: 'MaskedContact' }
    ],
    requires: ['masked-themes', 'masked-config', 'masked-section'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-marketing',
    label: 'Masked Marketing (preset)',
    description: 'Preset de seções de marketing: instala o conjunto de uma vez',
    // preset não copia arquivos próprios: só agrega os ids em `requires`
    templates: [],
    preset: true,
    requires: [
      'masked-hero',
      'masked-features',
      'masked-stats',
      'masked-cta',
      'masked-logo-cloud',
      'masked-testimonials',
      'masked-faq',
      'masked-pricing',
      'masked-newsletter',
      'masked-team',
      'masked-contact'
    ]
  },
  {
    id: 'masked-badge',
    label: 'Masked Badge',
    description: 'Selo curto de status/contador: solid, soft, outline, dot — tokens --mc-badge-*',
    templates: [{ dir: 'masked-app/MaskedBadge', to: 'components', subdir: 'MaskedBadge' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-avatar',
    label: 'Masked Avatar',
    description:
      'Avatar com imagem, iniciais e presença acessível: circle, rounded, square — tokens --mc-avatar-*',
    templates: [{ dir: 'masked-app/MaskedAvatar', to: 'components', subdir: 'MaskedAvatar' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-link',
    label: 'Masked Link',
    description:
      'Link textual standalone: inline, standalone, muted — externo seguro, disabled acessível, tokens --mc-link-*',
    templates: [{ dir: 'masked-link/MaskedLink', to: 'components', subdir: 'MaskedLink' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-image',
    label: 'Masked Image',
    description:
      'Imagem standalone com fallback e injeção de imageComponent (next/image) — lazy por padrão, tokens --mc-image-*',
    templates: [{ dir: 'masked-image/MaskedImage', to: 'components', subdir: 'MaskedImage' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-tooltip',
    label: 'Masked Tooltip',
    description: 'Tooltip por hover e teclado (WCAG 1.4.13): dark, light — tokens --mc-tooltip-*',
    templates: [{ dir: 'masked-app/MaskedTooltip', to: 'components', subdir: 'MaskedTooltip' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-popover',
    label: 'Masked Popover',
    description:
      'Conteúdo interativo ancorado ao gatilho (click ou hover/hover-card): top/bottom/left/right — tokens --mc-popover-*',
    templates: [{ dir: 'masked-app/MaskedPopover', to: 'components', subdir: 'MaskedPopover' }],
    requires: ['masked-themes', 'masked-primitives', 'masked-hooks'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-breadcrumb',
    label: 'Masked Breadcrumb',
    description: 'Trilha de navegação com colapso: default, compact — tokens --mc-breadcrumb-*',
    templates: [
      { dir: 'masked-app/MaskedBreadcrumb', to: 'components', subdir: 'MaskedBreadcrumb' }
    ],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-dropdown-menu',
    label: 'Masked Dropdown Menu',
    description:
      'Menu de ações WAI-ARIA (role menu): teclado completo, separadores, atalhos — tokens --mc-menu-*',
    templates: [
      { dir: 'masked-app/MaskedDropdownMenu', to: 'components', subdir: 'MaskedDropdownMenu' }
    ],
    requires: ['masked-themes', 'masked-config', 'masked-primitives', 'masked-hooks'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-user-menu',
    label: 'Masked User Menu',
    description:
      'Menu de usuário: avatar como gatilho + cabeçalho com nome/e-mail — composição sobre DropdownMenu e Avatar',
    templates: [{ dir: 'masked-app/MaskedUserMenu', to: 'components', subdir: 'MaskedUserMenu' }],
    requires: ['masked-dropdown-menu', 'masked-avatar'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-notification-center',
    label: 'Masked NotificationCenter',
    description: 'Sino com badge + painel de notificações — composição sobre MaskedPopover',
    templates: [
      {
        dir: 'masked-app/MaskedNotificationCenter',
        to: 'components',
        subdir: 'MaskedNotificationCenter'
      }
    ],
    requires: ['masked-popover'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-description-list',
    label: 'Masked Description List',
    description: 'dl/dt/dd tipado para detalhes de entidade e metadados',
    templates: [
      { dir: 'masked-app/MaskedDescriptionList', to: 'components', subdir: 'MaskedDescriptionList' }
    ],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-modal',
    label: 'Masked Modal',
    description:
      'Diálogo modal WAI-ARIA (focus trap, scroll lock, Escape/overlay): sm, md, lg, full — tokens --mc-modal-*',
    templates: [{ dir: 'masked-app/MaskedModal', to: 'components', subdir: 'MaskedModal' }],
    requires: ['masked-themes', 'masked-config', 'masked-primitives'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-select',
    label: 'Masked Select',
    description:
      'Select WAI-ARIA (combobox + listbox): teclado completo, typeahead, placeholder — tokens --mc-select-*',
    templates: [{ dir: 'masked-app/MaskedSelect', to: 'components', subdir: 'MaskedSelect' }],
    requires: ['masked-themes', 'masked-config', 'masked-utils', 'masked-primitives'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-empty-state',
    label: 'Masked Empty State',
    description:
      'Estado vazio (ícone, título, ação): default, compact, error, search — tokens --mc-empty-state-*',
    templates: [
      { dir: 'masked-app/MaskedEmptyState', to: 'components', subdir: 'MaskedEmptyState' }
    ],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-alert',
    label: 'Masked Alert',
    description:
      'Alerta inline acessível (role alert/status): info, success, warning, error — tokens --mc-alert-*',
    templates: [{ dir: 'masked-app/MaskedAlert', to: 'components', subdir: 'MaskedAlert' }],
    requires: ['masked-themes', 'masked-config', 'masked-utils'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-tabs',
    label: 'Masked Tabs',
    description:
      'Abas WAI-ARIA com roving tabindex: line, pills, enclosed, vertical — tokens --mc-tabs-*',
    templates: [{ dir: 'masked-app/MaskedTabs', to: 'components', subdir: 'MaskedTabs' }],
    requires: ['masked-themes', 'masked-config', 'masked-primitives'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-accordion',
    label: 'Masked Accordion',
    description:
      'Accordion WAI-ARIA controlado ou não: default, boxed, separated — tokens --mc-accordion-*',
    templates: [{ dir: 'masked-app/MaskedAccordion', to: 'components', subdir: 'MaskedAccordion' }],
    requires: ['masked-themes'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-pagination',
    label: 'Masked Pagination',
    description:
      'Paginação acessível com links reais opcionais: default, compact, edges — tokens --mc-pagination-*',
    templates: [
      { dir: 'masked-app/MaskedPagination', to: 'components', subdir: 'MaskedPagination' }
    ],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-stepper',
    label: 'Masked Stepper',
    description:
      'Etapas com status em texto: horizontal, vertical, dots, progress — tokens --mc-stepper-*',
    templates: [{ dir: 'masked-app/MaskedStepper', to: 'components', subdir: 'MaskedStepper' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-progress',
    label: 'Masked Progress',
    description:
      'Progresso acessível (role progressbar): linear e circle, determinado/indeterminado — tokens --mc-progress-*',
    templates: [{ dir: 'masked-app/MaskedProgress', to: 'components', subdir: 'MaskedProgress' }],
    requires: ['masked-themes', 'masked-config'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-table',
    label: 'Masked Table',
    description:
      'Tabela com ordenação, loading e estado vazio: simple, striped, bordered, card — tokens --mc-table-*',
    templates: [{ dir: 'masked-app/MaskedTable', to: 'components', subdir: 'MaskedTable' }],
    requires: [
      'masked-themes',
      'masked-config',
      'masked-utils',
      'masked-pagination',
      'masked-empty-state',
      'masked-skeleton'
    ],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-dashboard',
    label: 'Masked Dashboard',
    description:
      'Painel pronto (topbar, sidebar com Drawer mobile, cabeçalho de página): analytics, saas, minimal — tokens --mc-dashboard-*',
    templates: [{ dir: 'masked-app/MaskedDashboard', to: 'components', subdir: 'MaskedDashboard' }],
    requires: [
      'masked-themes',
      'masked-config',
      'masked-shell',
      'masked-sidebar',
      'masked-page-header'
    ],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-app',
    label: 'Masked App (preset)',
    description: 'Preset de componentes de aplicação/dashboard: instala o conjunto de uma vez',
    // preset não copia arquivos próprios: só agrega os ids em `requires`
    templates: [],
    preset: true,
    requires: [
      'masked-dashboard',
      'masked-tabs',
      'masked-breadcrumb',
      'masked-table',
      'masked-pagination',
      'masked-stepper',
      'masked-empty-state',
      'masked-avatar',
      'masked-badge',
      'masked-tooltip',
      'masked-popover',
      'masked-accordion',
      'masked-user-menu',
      'masked-notification-center',
      'masked-description-list'
    ]
  },
  {
    id: 'masked-slider',
    label: 'Masked Slider',
    description: 'Slider acessível (role slider) com variantes — tokens --mc-slider-*',
    templates: [{ dir: 'masked-forms/MaskedSlider', to: 'components', subdir: 'MaskedSlider' }],
    requires: ['masked-utils', 'masked-themes', 'masked-hooks'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-rating',
    label: 'Masked Rating',
    description: 'Avaliação por estrelas/corações/números — tokens --mc-rating-*',
    templates: [{ dir: 'masked-forms/MaskedRating', to: 'components', subdir: 'MaskedRating' }],
    requires: ['masked-themes', 'masked-config', 'masked-hooks'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-otp-input',
    label: 'Masked OTP Input',
    description:
      'Código OTP/PIN em células: auto-avanço, paste distribuído, modo numérico/masked — tokens --mc-otp-*',
    templates: [{ dir: 'masked-forms/MaskedOtpInput', to: 'components', subdir: 'MaskedOtpInput' }],
    requires: ['masked-themes', 'masked-config', 'masked-hooks'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-combobox',
    label: 'Masked Combobox',
    description:
      'Select pesquisável (combobox + listbox): busca por relevância, teclado, clearable — tokens --mc-combobox-*',
    templates: [{ dir: 'masked-forms/MaskedCombobox', to: 'components', subdir: 'MaskedCombobox' }],
    requires: ['masked-themes', 'masked-config', 'masked-hooks', 'masked-primitives'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-date-picker',
    label: 'Masked DatePicker',
    description: 'Seleção de data com calendário acessível — tokens --mc-datepicker-*',
    templates: [
      { dir: 'masked-forms/MaskedDatePicker', to: 'components', subdir: 'MaskedDatePicker' }
    ],
    requires: [
      'masked-themes',
      'masked-config',
      'masked-utils',
      'masked-primitives',
      'masked-hooks'
    ],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-command-palette',
    label: 'Masked CommandPalette',
    description: 'Paleta de comandos (⌘K) com busca e hotkey — tokens --mc-palette-*',
    templates: [
      { dir: 'masked-forms/MaskedCommandPalette', to: 'components', subdir: 'MaskedCommandPalette' }
    ],
    requires: ['masked-themes', 'masked-config', 'masked-utils', 'masked-popup', 'masked-hooks'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-forms',
    label: 'Masked Forms (preset)',
    description:
      'Preset de campos e atalhos (slider, rating, data, paleta): instala o conjunto de uma vez',
    // preset não copia arquivos próprios: só agrega os ids em `requires`
    templates: [],
    preset: true,
    requires: [
      'masked-slider',
      'masked-rating',
      'masked-otp-input',
      'masked-combobox',
      'masked-date-picker',
      'masked-command-palette',
      'masked-utils',
      'masked-hooks'
    ]
  },
  {
    id: 'masked-toaster',
    label: 'Masked Toaster',
    description:
      'Notificações (toast) sem dependências: success/error/info/warning/loading/promise, acessível e SSR-safe',
    templates: [{ dir: 'masked-toaster', to: 'components' }],
    notes: [
      'Renderize <MaskedToaster /> uma vez na raiz do app e dispare com toast.success("...").',
      'Opcional: <MaskedConfigProvider config={maskedToastHandlers}> liga os callbacks onSuccess/onError da lib ao toaster.'
    ]
  },
  {
    id: 'masked-buttons',
    label: 'Masked Buttons',
    description:
      'default, outline, ghost, soft, link, gradient, neon, split, toggle, switch, checkbox, radio, group',
    templates: [{ dir: 'masked-buttons', to: 'components' }],
    requires: [
      'masked-animations',
      'masked-themes',
      'masked-config',
      'masked-hooks',
      'masked-primitives'
    ],
    dependencies: [STYLED],
    notes: [THEME_PROVIDER_NOTE, CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-cards',
    label: 'Masked Cards',
    description: 'Cards métricas/stats/compare/product/feature/plan com tokens --mc-card-*',
    templates: [{ dir: 'masked-cards', to: 'components' }],
    requires: ['masked-utils', 'masked-themes', 'masked-config'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-drawer',
    label: 'Masked Drawer',
    description: 'Painel lateral/superior/inferior com overlay, portal SSR-safe e focus-trap',
    templates: [{ dir: 'masked-drawer', to: 'components' }],
    requires: ['masked-themes', 'masked-primitives'],
    dependencies: [STYLED]
  },
  {
    id: 'masked-popup',
    label: 'Masked Popup',
    description: 'Popup/diálogo acessível (role dialog, portal, overlay) — tokens --mc-popup-*',
    templates: [{ dir: 'masked-popup/MaskedPopup', to: 'components', subdir: 'MaskedPopup' }],
    requires: ['masked-themes', 'masked-config', 'masked-primitives'],
    dependencies: [STYLED],
    notes: [CONFIG_PROVIDER_NOTE]
  },
  {
    id: 'masked-input',
    label: 'Masked Input',
    description: 'texto, textarea, senha, máscara, moeda, select, hora, arquivo, busca',
    templates: [
      { dir: 'masked-input', to: 'components' },
      { dir: 'masked-input/MaskedInput/hooks', to: 'hooks', subdir: 'masked-hooks' }
    ],
    requires: [
      'masked-animations',
      'masked-themes',
      'masked-config',
      'masked-utils',
      'masked-hooks'
    ],
    dependencies: [STYLED]
    // sem next/image e sem react-hot-toast: upload/imagem/erros são injetáveis
  },
  {
    id: 'masked-input-formik',
    label: 'Masked Input — camada Formik',
    description: 'Versões ligadas ao Formik (useField) de cada variante do Masked Input',
    templates: [{ dir: 'masked-input-formik', to: 'components' }],
    requires: ['masked-input', 'masked-config'],
    dependencies: [FORMIK]
  },
  {
    id: 'masked-hooks',
    label: 'Masked Hooks',
    description:
      'useDebounce, useLocalStorage, useMediaQuery, useScrollToTop, useControllable, useClipboard, useToggle, useDisclosure, usePrevious, usePagination, useInView, useIntersectionObserver, useInterval, usePrefersColorScheme, usePrefersReducedMotion, useResizeObserver, useTimeout',
    templates: [{ dir: 'masked-hooks', to: 'hooks', subdir: 'masked-hooks' }]
    // useInView sai com masked-hooks; useSmartSearch sai com masked-input
  },
  {
    id: 'masked-hooks-next',
    label: 'Masked Hooks (Next.js)',
    description: 'useSafeReturn: voltar para a rota de origem com segurança (só Next.js)',
    templates: [{ dir: 'masked-hooks-next', to: 'hooks', subdir: 'masked-hooks' }],
    frameworks: ['next'],
    externals: ['next']
  }
]

export class RegistryError extends Error {}

export interface ResolvedComponents {
  ordered: ComponentEntry[]
  addedByDependency: string[]
}

export function getEntry(
  id: string,
  entries: ComponentEntry[] = registry
): ComponentEntry | undefined {
  return entries.find((entry) => entry.id === id)
}

export function resolveComponents(
  ids: string[],
  framework: Framework,
  entries: ComponentEntry[] = registry
): ResolvedComponents {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const ordered: ComponentEntry[] = []
  const done = new Set<string>()
  const visiting: string[] = []

  const visit = (id: string): void => {
    if (done.has(id)) return
    const entry = byId.get(id)
    if (!entry) {
      throw new RegistryError(
        `Componente desconhecido: "${id}". Disponíveis: ${[...byId.keys()].join(', ')}`
      )
    }
    if (visiting.includes(id)) {
      throw new RegistryError(`Dependência circular: ${[...visiting, id].join(' → ')}`)
    }
    if (entry.frameworks && !entry.frameworks.includes(framework)) {
      throw new RegistryError(
        `"${id}" só está disponível para: ${entry.frameworks.join(', ')} (detectado: ${framework}).`
      )
    }
    visiting.push(id)
    for (const dep of entry.requires ?? []) visit(dep)
    visiting.pop()
    done.add(id)
    ordered.push(entry)
  }

  const requested = [...new Set(ids)]
  for (const id of requested) visit(id)

  const requestedSet = new Set(requested)
  return {
    ordered,
    addedByDependency: ordered
      .filter((entry) => !requestedSet.has(entry.id))
      .map((entry) => entry.id)
  }
}
