import { lazy, Suspense } from 'react'
import { Seo } from '../components/Seo'
import { Reveal } from '../components/Reveal'
const AiWorkspace = lazy(() => import('../ai/AiWorkspace').then((module) => ({ default: module.AiWorkspace })))

const capabilities = [
  {
    title: 'Custom WooCommerce stores',
    detail:
      'Commerce platforms with catalogue structure, checkout flows, payment integrations, and operational requirements beyond a default storefront.',
  },
  {
    title: 'LMS and online education',
    detail:
      'Learning platforms using LearnDash or Tutor LMS, course structure, learner experience, and education workflows.',
  },
  {
    title: 'Custom plugins and extensions',
    detail: 'Purpose-built WordPress functionality when themes and off-the-shelf plugins cannot express the business process.',
  },
  {
    title: 'Multilingual business websites',
    detail: 'WPML-based multilingual delivery for organisations that need consistent content across languages.',
  },
  {
    title: 'Dynamic pricing and integrations',
    detail:
      'Business workflows that connect WordPress to external data sources, including Google Sheets-style operational inputs where the project requires it.',
  },
  {
    title: 'AI-powered WordPress solutions',
    detail: 'Practical AI features and automation layered onto content, support, or operational workflows.',
  },
  {
    title: 'Dashboards and business automation',
    detail: 'Custom admin experiences, REST integrations, forms, and workflow automation for day-to-day operations.',
  },
]

const stack = [
  'WordPress architecture',
  'Custom plugin development',
  'Custom themes',
  'WooCommerce',
  'Elementor',
  'LearnDash',
  'Tutor LMS',
  'WPML',
  'REST API integrations',
  'Payment gateways',
  'PHP',
  'MySQL',
  'JavaScript',
  'Performance and security',
]

export function WordPressPage() {
  return (
    <>
      <Seo
        title="WordPress Engineering & Digital Platforms"
        description="WordPress engineering, custom CMS architecture, WooCommerce, LMS platforms, and integration-heavy digital products."
        path="/wordpress"
      />
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.24em] text-muted">WordPress Engineer · Custom CMS Architect · WooCommerce & LMS Specialist</p>
          <h1 className="serif mt-5 max-w-4xl text-5xl md:text-6xl">WordPress Engineering & Digital Platforms</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">
            I build more than WordPress websites. I engineer digital platforms that combine custom functionality,
            intelligent integrations, scalable business workflows and exceptional user experiences.
          </p>
        </Reveal>

        <section className="mt-14 grid gap-4 md:grid-cols-2">
          {capabilities.map((item) => (
            <article key={item.title} className="hairline rounded-3xl bg-panel p-6">
              <h2 className="text-xl font-medium">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
            </article>
          ))}
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">Technical expertise</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {stack.map((item) => (
              <span key={item} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">Capability showcases</h2>
          <p className="mt-4 max-w-3xl leading-7 text-muted">
            The images below are illustrative design concepts prepared for service presentation. They are not named
            client projects, and they do not claim sales figures, testimonials, or delivered-customer results.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[
              ['/images/wordpress/woocommerce-concept.jpg', 'WooCommerce and Elementor store concept'],
              ['/images/wordpress/lms-concept.jpg', 'LMS learning experience concept'],
              ['/images/wordpress/lms-ai-concept.jpg', 'AI-assisted LMS dashboard concept'],
              ['/images/wordpress/redesign-cover.jpg', 'WordPress business website redesign concept'],
            ].map(([src, alt]) => (
              <figure key={src} className="hairline overflow-hidden rounded-[28px] bg-panel">
                <img src={src} alt={alt} className="h-64 w-full object-cover" loading="lazy" />
                <figcaption className="px-5 py-4 text-sm text-muted">{alt}. Design concept, not a client case study.</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="serif text-4xl">AI WordPress consultant</h2>
          <p className="mt-4 max-w-3xl leading-7 text-muted">
            Ask Basit AI about WordPress architecture, WooCommerce, LMS automation, multilingual delivery, or custom
            development. Recommendations are generated from the conversation. No live website is inspected unless an
            authorized inspection actually occurs.
          </p>
          <div className="mt-8">
            <Suspense fallback={<div className="hairline rounded-[28px] bg-panel p-6 text-sm text-muted">Loading WordPress consultant…</div>}>
              <AiWorkspace initialMode="wordpress" compact />
            </Suspense>
          </div>
        </section>

        <section className="mt-16 hairline rounded-[28px] bg-panel p-6 md:p-8">
          <h2 className="text-xl font-medium">How WordPress work is approached</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-medium">Architecture</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Choose theme, plugin, and data boundaries so custom functionality remains maintainable after launch.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Integrations</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Connect payments, CRMs, forms, and third-party APIs through explicit WordPress and REST integration points.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Operations</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Treat performance, security, troubleshooting, and editor experience as engineering requirements.
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
