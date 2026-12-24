import { useEffect } from 'react'
import { fullTitle, type PageMeta } from '@/data/pageMeta'

export function useDocumentMeta(meta: Pick<PageMeta, 'title' | 'description'>): void {
  const { title, description } = meta
  useEffect(() => {
    document.title = fullTitle(title)
    const tag = document.querySelector('meta[name="description"]')
    if (!tag) throw new Error('meta description tag missing from index.html')
    tag.setAttribute('content', description)
  }, [title, description])
}
