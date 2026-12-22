import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { ProductCover } from '../components/ProductCover'
import { Seo } from '../components/Seo'
import { StatusBadge } from '../components/StatusBadge'
import { getProduct } from '../data/products'
import { NotFoundPage } from './NotFoundPage'

const statusLabel = {
  implemented: 'Implemented',
  'in-progress': 'In progress',
  pending: 'Pending',
}

export function CaseStudyPage() {
  const { slug } = useParams()
  const product = slug ? getProduct(slug) : undefined

  if (!product) {
    return <NotFoundPage />
  }

  return (
    <>
      <Seo title={product.name} description={product.summary} path={`/work/${product.slug}`} />
      <article className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <Link to="/#products" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ivory">
          <ArrowLeft size={16} /> Back to products
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <StatusBadge tone={product.statusTone}>{product.status}</StatusBadge>
          <span className="text-xs uppercase tracking-[0.18em] text-muted">{product.category}</span>
        </div>
        <h1 className="serif mt-5 max-w-4xl text-5xl md:text-6xl">{product.name}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">{product.summary}</p>
        {product.liveUrl ? (
          <a
            href={product.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-accent"
          >
            Public website <ArrowUpRight size={16} />
          </a>
        ) : null}

        <ProductCover
          src={product.cover}
          alt={product.coverAlt}
          className={`hairline mt-10 w-full rounded-[28px] ${product.slug === 'ai-engineering-lab' ? 'bg-panel-2 object-contain object-center' : 'object-cover object-top'}`}
        />

        <section className="mt-16 grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-sm uppercase tracking-[0.18em] text-brass">Vision</h2>
            <p className="mt-3 leading-7 text-muted">{product.vision}</p>
          </div>
          <div>
            <h2 className="text-sm uppercase tracking-[0.18em] text-brass">Business problem</h2>
            <p className="mt-3 leading-7 text-muted">{product.problem}</p>
          </div>
          <div>
            <h2 className="text-sm uppercase tracking-[0.18em] text-brass">Proposed solution</h2>
            <p className="mt-3 leading-7 text-muted">{product.solution}</p>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">System architecture</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {product.architecture.map((item) => (
              <div key={item.title} className="hairline rounded-3xl bg-panel p-6">
                <h3 className="text-lg font-medium">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">Capabilities and maturity</h2>
          <div className="mt-8 space-y-4">
            {product.capabilities.map((item) => (
              <div key={item.name} className="grid gap-3 border-t border-line py-5 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-brass">{statusLabel[item.status]}</p>
                </div>
                <p className="text-sm leading-6 text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">Technology decisions</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {product.decisions.map((item) => (
              <div key={item.title} className="hairline rounded-3xl p-6">
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="serif text-4xl">AI and automation approach</h2>
            <p className="mt-4 leading-7 text-muted">{product.automation}</p>
          </div>
          <div>
            <h2 className="serif text-4xl">Development roadmap</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-muted">
              {product.roadmap.map((item, index) => (
                <li key={item}>
                  {index + 1}. {item}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">Interface previews</h2>
          <div className="mt-8 grid gap-6">
            {product.gallery.map((image) => (
              <figure key={image.src} className="hairline overflow-hidden rounded-[28px] bg-panel">
                <ProductCover
                  src={image.src}
                  alt={image.alt}
                  className={`w-full ${product.slug === 'ai-engineering-lab' ? 'bg-panel-2 object-contain object-center' : 'object-cover object-top'}`}
                  loading="lazy"
                />
                <figcaption className="px-5 py-4 text-sm text-muted">{image.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-16 hairline rounded-[28px] bg-panel p-6 md:p-8">
          <h2 className="text-xl font-medium">Scope notes</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
            {product.caveats.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </section>
      </article>
    </>
  )
}
