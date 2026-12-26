import { StrictMode, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigate, RouterProvider, createBrowserRouter, type RouteObject } from 'react-router-dom'
import '@fontsource-variable/geist/wght.css'
import './index.css'
import { Shell } from '@/components/Shell'
import { redirects } from '@/data/projects'

const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  const Page = lazy(load)
  return <Page />
}

const notFound = page(() => import('@/pages/NotFound'))

// Shown when a page crashes or its files can't load. Not lazy, because loading may be what failed.
const crashed = (
  <div className="wrap page">
    <h1>This page didn't load</h1>
    <p className="gap-top"><button type="button" onClick={() => location.reload()}>Reload</button></p>
  </div>
)

const routes: RouteObject[] = [
  {
    element: <Shell />,
    errorElement: crashed,
    children: [
      { path: '/', element: page(() => import('@/pages/Home')) },
      { path: '/about', element: page(() => import('@/pages/About')) },
      ...Object.entries(redirects).map(([from, to]) => ({ path: from, element: <Navigate to={to} replace /> })),
      { path: '*', element: notFound },
    ],
  },
]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={createBrowserRouter(routes)} />
  </StrictMode>,
)
