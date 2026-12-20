import { Outlet, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { useExperience } from '../context/ExperienceContext'

const EngineeringXray = lazy(() => import('./EngineeringXray').then((module) => ({ default: module.EngineeringXray })))

export function Layout() {
  const location = useLocation()
  const { engineering } = useExperience()

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '')
      const element = document.getElementById(id)
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      {engineering ? (
        <Suspense fallback={null}>
          <EngineeringXray />
        </Suspense>
      ) : null}
    </>
  )
}
