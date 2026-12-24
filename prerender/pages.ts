import { SITE_TITLE, fullTitle, notFoundMeta, pageMeta, type PageMeta } from '../src/data/pageMeta.ts'
import { profile } from '../src/data/profile.ts'
import { redirects } from '../src/data/projects.ts'
import type { PageHead } from './pageHtml.ts'

// The one list of routes that get their own HTML file, sitemap entry and share image. Used by the
// build (plugin.ts) and by scripts/og-images.ts.

export interface SitePage extends PageMeta {
  heading: string
}

export function sitePages(): SitePage[] {
  return Object.values(pageMeta).map(meta => ({ ...meta, heading: meta.title === SITE_TITLE ? profile.name : meta.title }))
}

// '/' -> '/og/home.png', '/about' -> '/og/about.png'
export function shareImageFor(path: string): string {
  const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')
  return `/og/${name}.png`
}

export function indexedHeads(): PageHead[] {
  return sitePages().map(page => ({
    path: page.path,
    title: fullTitle(page.title),
    description: page.description,
    image: shareImageFor(page.path),
  }))
}

// Addresses the old site had. Each gets a file so it answers with a 200 and the app sends the
// visitor on; search engines are told to skip them.
export function shellHeads(): PageHead[] {
  return Object.keys(redirects).map(path => ({
    path,
    title: fullTitle(notFoundMeta.title),
    description: pageMeta.home.description,
    image: shareImageFor('/'),
    noindex: true,
  }))
}
