import { Link } from 'react-router-dom'
import { notFoundMeta } from '@/data/pageMeta'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export default function NotFound() {
  useDocumentMeta(notFoundMeta)
  return (
    <div className="wrap page">
      <h1>Not found</h1>
      <p className="gap-top"><Link to="/">Go to the home page</Link></p>
    </div>
  )
}
