import { Link } from 'react-router-dom'
import { site } from '../data/site'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="serif text-2xl">{site.name}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            Senior software engineering, full-stack product development, AI-assisted systems, and WordPress digital
            platforms.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          <Link to="/work/kynoflow-autonomous-crm" className="hover:text-ivory">
            KynoFlow
          </Link>
          <Link to="/work/kyno-flowpilot-ai" className="hover:text-ivory">
            FlowPilot AI
          </Link>
          <Link to="/work/britqual" className="hover:text-ivory">
            BritQual
          </Link>
          <Link to="/work/ai-engineering-lab" className="hover:text-ivory">
            AI Lab
          </Link>
          <Link to="/wordpress" className="hover:text-ivory">
            WordPress
          </Link>
          <a href={`mailto:${site.email}`} className="hover:text-ivory">
            Email
          </a>
          <a href={site.fiverr} target="_blank" rel="noreferrer" className="hover:text-ivory">
            Fiverr
          </a>
          <a href={site.upwork} target="_blank" rel="noreferrer" className="hover:text-ivory">
            Upwork
          </a>
        </div>
      </div>
    </footer>
  )
}
