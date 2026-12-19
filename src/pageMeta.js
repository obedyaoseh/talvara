export const SITE_URL = 'https://talvara.io'
export const SHARE_IMAGE = `${SITE_URL}/og-image.png`

export const pageMeta = {
  '/': {
    title: 'Talvara | Outbound for UK security, facilities and building services companies',
    description: 'Talvara | Outbound for UK security, facilities and building services companies',
  },
  '/how-it-works': {
    title: 'How Talvara works | From revenue plan to booked meetings',
    description:
      'Revenue plan, playbook, crew, launch and weekly reports: the five steps behind every Talvara SDR.',
  },
  '/revenue-plan': {
    title: 'Get my revenue plan | Talvara',
    description:
      'Three short steps to a tailored outbound plan for your security, facilities or building services company.',
  },
  '/pricing': {
    title: 'Get my revenue plan | Talvara',
    description:
      'Three short steps to a tailored outbound plan for your security, facilities or building services company.',
  },
  '/about': {
    title: 'About Talvara | The team behind the platform',
    description: 'Meet the founders, the advisor and the assessed SDRs.',
  },
  '/contact': {
    title: 'Contact Talvara | Book a discovery call',
    description: 'Tell us your outbound problem. A person replies within 24 hours.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Talvara',
    description:
      'How Talvara collects, uses, shares and protects personal information from visitors, prospects and clients.',
  },
  '/terms-of-service': {
    title: 'Terms of Service | Talvara',
    description:
      'The terms that govern use of the Talvara website and pre-contract interactions with Talvara.',
  },
}

export const notFoundMeta = {
  title: 'Page not found | Talvara',
  description: 'This page does not exist. Head back to the Talvara homepage.',
}

export const routes = Object.keys(pageMeta)

export function normalisePath(pathname) {
  if (!pathname || pathname === '/') return '/'
  return pathname.replace(/\/+$/, '') || '/'
}

export function getPageMeta(pathname) {
  return pageMeta[normalisePath(pathname)] ?? notFoundMeta
}
