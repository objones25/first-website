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

const routes: RouteObject[] = [
  {
    element: <Shell />,
    errorElement: notFound,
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
