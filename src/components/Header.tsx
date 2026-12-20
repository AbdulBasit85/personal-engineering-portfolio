import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { navItems, site } from '../data/site'
import { useExperience } from '../context/ExperienceContext'
import { Button } from './Button'

export function Header() {
  const [open, setOpen] = useState(false)
  const { audience, setAudience, engineering, setEngineering } = useExperience()

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Link to="/" className="flex items-baseline gap-2" onClick={() => setOpen(false)}>
          <span className="serif text-2xl tracking-tight">{site.name}</span>
          <span className="hidden text-xs uppercase tracking-[0.22em] text-muted sm:inline">Engineer</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {navItems.map((item) =>
            item.href.startsWith('/#') ? (
              <a key={item.href} href={item.href} className="text-sm text-muted transition hover:text-ivory">
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `text-sm transition ${isActive ? 'text-ivory' : 'text-muted hover:text-ivory'}`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs ${audience === 'recruiter' ? 'bg-ivory text-ink' : 'border border-line text-muted'}`}
              onClick={() => setAudience('recruiter')}
            >
              Recruiter
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs ${audience === 'client' ? 'bg-ivory text-ink' : 'border border-line text-muted'}`}
              onClick={() => setAudience('client')}
            >
              Client
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs ${engineering ? 'bg-accent text-ink' : 'border border-line text-muted'}`}
              onClick={() => setEngineering(!engineering)}
              aria-pressed={engineering}
            >
              X-Ray
            </button>
          </div>
          <Button href={site.cvPath} download variant="secondary" className="px-4 py-2">
            Download CV
          </Button>
        </nav>

        <button
          type="button"
          className="rounded-full border border-line p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {navItems.map((item) =>
              item.href.startsWith('/#') ? (
                <a
                  key={item.href}
                  href={item.href}
                  className="py-1 text-ivory"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link key={item.href} to={item.href} className="py-1 text-ivory" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ),
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="button" className="rounded-full border border-line px-3 py-1.5 text-xs" onClick={() => setAudience('recruiter')}>
                Recruiter
              </button>
              <button type="button" className="rounded-full border border-line px-3 py-1.5 text-xs" onClick={() => setAudience('client')}>
                Client
              </button>
              <button type="button" className="rounded-full border border-line px-3 py-1.5 text-xs" onClick={() => setEngineering(!engineering)}>
                X-Ray
              </button>
            </div>
            <Button href={site.cvPath} download variant="secondary" className="mt-2 w-full">
              Download CV
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
