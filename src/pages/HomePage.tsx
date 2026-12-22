import { lazy, Suspense } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
const AiWorkspace = lazy(() => import('../ai/AiWorkspace').then((module) => ({ default: module.AiWorkspace })))
import { Button } from '../components/Button'
import { ProductCover } from '../components/ProductCover'
import { Reveal } from '../components/Reveal'
import { Seo } from '../components/Seo'
import { StatusBadge } from '../components/StatusBadge'
import { useExperience } from '../context/ExperienceContext'
import { approach, expertiseGroups } from '../data/expertise'
import { experience, independentWork } from '../data/experience'
import { products } from '../data/products'
import { site } from '../data/site'

export function HomePage() {
  const { audience } = useExperience()
  const recruiter = audience === 'recruiter'

  return (
    <>
      <Seo
        title="Abdul Basit — Senior Full-Stack Engineer & AI Product Engineering"
        description={site.summary}
        path="/"
      />

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1.15fr_0.85fr] md:px-8 md:py-28">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.28em] text-brass">{site.role}</p>
            <h1 className="serif mt-6 max-w-3xl text-5xl leading-[1.05] tracking-tight md:text-7xl">
              {site.headline}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{site.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="#workspace">{recruiter ? 'Evaluate My Fit' : 'Ask Basit AI'}</Button>
              <Button href="#work" variant="secondary">
                View My Work
              </Button>
              <Button href="#contact" variant="secondary">
                Contact Me
              </Button>
              <Button href={site.cvPath} download variant="ghost">
                Download CV
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="hairline rounded-[28px] bg-panel p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.22em] text-muted">{recruiter ? 'Recruiter mode' : 'Client mode'}</p>
            <div className="mt-6 space-y-5">
              {(recruiter
                ? [
                    ['Experience', 'Nearly 10 years of professional delivery, with CV employment listed separately from independent products.'],
                    ['Job-fit analysis', 'Paste a job description and compare it with documented skills and case studies.'],
                    ['Interview preparation', 'Use Basit AI for evidence-based questions. Unknown personal facts are marked as not provided.'],
                  ]
                : [
                    ['Enterprise delivery', 'Full-stack applications, portals, and maintainable product systems.'],
                    ['Independent products', 'KynoFlow, FlowPilot AI, BritQual International, and the AI Engineering Lab.'],
                    ['WordPress platforms', 'Custom CMS, WooCommerce, LMS, and integration-heavy business sites.'],
                  ]
              ).map(([title, detail]) => (
                <div key={title} className="border-t border-line pt-5 first:border-t-0 first:pt-0">
                  <p className="font-medium">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{detail}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-muted">{site.location} · Available for senior engineering and product work</p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
          <Suspense fallback={<div className="hairline rounded-[28px] bg-panel p-6 text-sm text-muted">Loading Basit AI workspace…</div>}>
            <AiWorkspace initialMode={recruiter ? 'fit' : 'ask'} />
          </Suspense>
        </div>
      </section>

      <section id="about" className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-8">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Professional introduction</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">Engineering with product judgment.</h2>
          </Reveal>
          <Reveal delay={0.08} className="space-y-5 text-base leading-8 text-muted">
            <p>
              I do not approach software development as simply implementing requirements. I look at the problem,
              understand the business opportunity, design the architecture, evaluate the trade-offs, and build systems
              that can evolve.
            </p>
            <p>
              That means product-oriented engineering, long-term maintainability, scalable architecture, and a clear
              view of how software supports operations. I care about technical problem-solving and continuous
              experimentation, and I keep unverified claims out of the product story.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                'Product-oriented engineering',
                'Long-term maintainability',
                'Scalable architecture',
                'Business understanding',
                'Technical problem-solving',
                'Continuous experimentation',
              ].map((item) => (
                <div key={item} className="hairline rounded-2xl px-4 py-3 text-sm text-ivory">
                  {item}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="products" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Featured products</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">Four products. Four engineering challenges.</h2>
            <p className="mt-4 text-muted leading-7">
              Each case study separates implemented work from pending capability. No customer or revenue claims are made
              without evidence. BritQual International has a live public website and is not presented as an accredited
              awarding organisation.
            </p>
          </Reveal>

          <div id="work" className="mt-12 space-y-8">
            {products.map((product, index) => (
              <Reveal key={product.slug} delay={index * 0.05}>
                <article className="hairline overflow-hidden rounded-[28px] bg-panel">
                  <div className={`grid lg:grid-cols-2 ${index % 2 === 1 ? 'lg:[&>div:first-child]:order-2' : ''}`}>
                    <div className={`relative min-h-[260px] bg-panel-2 ${product.slug === 'ai-engineering-lab' ? 'max-lg:aspect-[5/3]' : ''}`}>
                      <ProductCover
                        src={product.cover}
                        alt={product.coverAlt}
                        className={`h-full w-full ${product.slug === 'ai-engineering-lab' ? 'object-contain object-center' : 'object-cover object-top'}`}
                        loading={index === 0 ? 'eager' : 'lazy'}
                      />
                    </div>
                    <div className="flex flex-col justify-between p-6 md:p-8">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <StatusBadge tone={product.statusTone}>{product.status}</StatusBadge>
                          <span className="text-xs uppercase tracking-[0.18em] text-muted">{product.category}</span>
                        </div>
                        <h3 className="serif mt-5 text-3xl md:text-4xl">{product.name}</h3>
                        <p className="mt-4 leading-7 text-muted">{product.summary}</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {product.stack.map((item) => (
                            <span key={item} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link
                        to={`/work/${product.slug}`}
                        className="mt-8 inline-flex items-center gap-2 text-sm text-ivory hover:text-accent"
                      >
                        Explore case study <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Engineering experience</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">A decade of delivery, then product ownership.</h2>
            <p className="mt-4 leading-7 text-muted">
              Employment history below is taken from the available CV. Independent product work is listed separately
              and is not presented as employer delivery.
            </p>
          </Reveal>

          <div className="mt-12 space-y-6">
            {experience.map((item) => (
              <Reveal key={`${item.org}-${item.period}`}>
                <article className="grid gap-4 border-t border-line py-6 md:grid-cols-[220px_1fr]">
                  <p className="text-sm text-brass">{item.period}</p>
                  <div>
                    <h3 className="text-xl font-medium">
                      {item.title} · {item.org}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{item.location}</p>
                    <p className="mt-3 leading-7 text-muted">{item.summary}</p>
                    <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
                      {item.points.map((point) => (
                        <li key={point}>• {point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {independentWork.map((item) => (
              <article key={item.org} className="hairline rounded-3xl bg-panel p-5">
                <p className="text-xs uppercase tracking-[0.16em] text-brass">{item.period}</p>
                <h3 className="mt-3 text-lg font-medium">{item.org}</h3>
                <p className="mt-1 text-sm text-muted">{item.title}</p>
                <p className="mt-3 text-sm leading-6 text-muted">{item.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="expertise" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Technical expertise</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">Strongest capabilities first.</h2>
            <p className="mt-4 leading-7 text-muted">
              The hierarchy is enterprise software engineering, AI and product development, full-stack development,
              then WordPress and digital platforms. WordPress remains a major technical and commercial specialization.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {expertiseGroups.map((group) => (
              <article
                key={group.title}
                className={`rounded-[28px] p-6 ${group.emphasis ? 'hairline bg-panel' : 'border border-line/70 bg-transparent'}`}
              >
                <h3 className="text-xl font-medium">{group.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{group.detail}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span key={item} className="rounded-full bg-white/5 px-3 py-1 text-xs text-ivory">
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="approach" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Engineering approach</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">From problem discovery to continuous improvement.</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {approach.map((item) => (
              <article key={item.step} className="hairline rounded-3xl p-6">
                <p className="text-sm text-brass">{item.step}</p>
                <h3 className="mt-3 text-xl font-medium">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="wordpress" className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1fr] md:px-8">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.24em] text-muted">WordPress engineering</p>
            <h2 className="serif mt-4 text-4xl md:text-5xl">WordPress Engineering & Digital Platforms</h2>
            <p className="mt-5 leading-8 text-muted">
              I build more than WordPress websites. I engineer digital platforms that combine custom functionality,
              intelligent integrations, scalable business workflows and exceptional user experiences.
            </p>
            <p className="mt-4 leading-7 text-muted">
              WordPress is presented here as an established engineering capability alongside enterprise systems,
              full-stack development, and AI product work.
            </p>
            <Button to="/wordpress" className="mt-8">
              Explore WordPress engineering <ArrowUpRight size={16} />
            </Button>
          </Reveal>
          <Reveal delay={0.08} className="grid gap-4">
            <img
              src="/images/wordpress/lms-concept.jpg"
              alt="Illustrative LMS platform concept for WordPress education work"
              className="hairline h-56 w-full rounded-3xl object-cover"
              loading="lazy"
            />
            <div className="grid grid-cols-2 gap-4">
              <img
                src="/images/wordpress/woocommerce-concept.jpg"
                alt="Illustrative WooCommerce store concept"
                className="hairline h-36 w-full rounded-3xl object-cover"
                loading="lazy"
              />
              <img
                src="/images/wordpress/business-showcase.jpg"
                alt="Illustrative WordPress business website concept"
                className="hairline h-36 w-full rounded-3xl object-cover"
                loading="lazy"
              />
            </div>
            <p className="text-xs leading-5 text-muted">
              Gallery images are capability concepts, not named client case studies or published results.
            </p>
          </Reveal>
        </div>
      </section>

      <section id="contact" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
          <Reveal className="hairline rounded-[32px] bg-panel p-8 md:p-12">
            <p className="text-xs uppercase tracking-[0.24em] text-muted">Contact</p>
            <h2 className="serif mt-4 max-w-3xl text-4xl md:text-5xl">
              Senior engineering, product builds, and consulting conversations.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-muted">
              A contact form is omitted because no backend or form service is configured. Use email, LinkedIn, Fiverr,
              or Upwork.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <a href={`mailto:${site.email}`} className="hairline rounded-2xl p-5 hover:bg-white/5">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Email</p>
                <p className="mt-2">{site.email}</p>
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" className="hairline rounded-2xl p-5 hover:bg-white/5">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">LinkedIn</p>
                <p className="mt-2">linkedin.com/in/abdul-basit-72ab4ab1</p>
              </a>
              <a href={site.github} target="_blank" rel="noreferrer" className="hairline rounded-2xl p-5 hover:bg-white/5">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">GitHub</p>
                <p className="mt-2">github.com/AbdulBasit85</p>
              </a>
              <a href={site.fiverr} target="_blank" rel="noreferrer" className="hairline rounded-2xl p-5 hover:bg-white/5">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Fiverr</p>
                <p className="mt-2">fiverr.com/abdulbasit612</p>
              </a>
              <a href={site.upwork} target="_blank" rel="noreferrer" className="hairline rounded-2xl p-5 hover:bg-white/5">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Upwork</p>
                <p className="mt-2">upwork.com/freelancers/~019b8db1325bcdd001</p>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
