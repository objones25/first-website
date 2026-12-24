import { Suspense } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router-dom'
import { profile } from '@/data/profile'

export function Shell() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="bar">
        <Link to="/" className="name">{profile.name}</Link>
        <nav aria-label="Main">
          <NavLink to="/about">About</NavLink>
          {profile.cvHref && <a href={profile.cvHref}>CV</a>}
          <a href={`mailto:${profile.email}`}>Email</a>
        </nav>
      </header>
      <main id="main">
        <Suspense fallback={<p className="wrap note">Loading</p>}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </>
  )
}
