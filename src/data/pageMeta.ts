import { profile } from './profile.ts'

// Titles and descriptions for every page, in one place: the pages set them at run time
// (useDocumentMeta) and the build writes them into a static HTML file per route (prerender/).
// Imports carry a .ts extension because build scripts load this file with plain Node.

export const SITE_URL = 'https://owenbeckettjones.com'
export const SITE_TITLE = 'Owen Jones · Reinforcement learning and robot learning'
export const SITE_DESCRIPTION = `${profile.lead} ${profile.seeking}.`

export interface PageMeta {
  // Route path with no trailing slash; home is '/'.
  path: string
  title: string
  description: string
}

// The text of the <title> tag. The site title is used as is.
export function fullTitle(title: string): string {
  return title === SITE_TITLE ? SITE_TITLE : `${title} · ${profile.name}`
}

export const pageMeta = {
  home: { path: '/', title: SITE_TITLE, description: SITE_DESCRIPTION },
  about: { path: '/about', title: 'About', description: profile.lead },
} satisfies Record<string, PageMeta>

export const notFoundMeta = { title: 'Not found', description: SITE_DESCRIPTION }
