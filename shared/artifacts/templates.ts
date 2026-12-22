import { contentTypeForPath } from './paths'
import type { ArtifactFile, ArtifactKind } from './types'
import { detectTheme } from './intent'

function file(path: string, content: string): ArtifactFile {
  return { path, content, contentType: contentTypeForPath(path) }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function landingCopy(theme: string) {
  if (theme === 'doctor') {
    return {
      title: 'Harbor Clinic — Sample Medical Landing Page',
      brand: 'Harbor Clinic',
      eyebrow: 'Sample demonstration site',
      headline: 'Calm, modern care for everyday health.',
      intro:
        'This page is generated sample content for a fictional clinic. It does not represent a real doctor, licence, patient, or medical outcome.',
      personName: 'Dr. Avery Chen',
      personRole: 'Sample physician profile',
      personBio:
        'Dr. Avery Chen is a fictional demonstration profile used to show layout, typography, and appointment flow. No real credentials, board certifications, or clinical results are claimed.',
      specialties: [
        ['Preventive visits', 'Sample content describing routine check-in conversations.'],
        ['Family medicine', 'Sample content for general adult and family appointment layouts.'],
        ['Care coordination', 'Sample content showing how a clinic might explain next steps.'],
      ],
      services: [
        ['New patient visits', 'A sample service card for first appointments.'],
        ['Follow-up consultations', 'A sample service card for return visits.'],
        ['Telehealth overview', 'A sample service card. No live telehealth service is offered here.'],
      ],
      testimonials: [
        ['Sample patient A', 'The sample layout made it easy to find appointment information.'],
        ['Sample patient B', 'This is fictional feedback used only to demonstrate a testimonials section.'],
      ],
      contact: 'Sample contact: appointments@example.com · +1 555 0100 · 100 Sample Street',
      cta: 'Request a sample appointment',
    }
  }

  return {
    title: 'Northline Studio — Sample Landing Page',
    brand: 'Northline Studio',
    eyebrow: 'Sample demonstration site',
    headline: 'A clear, modern landing page for a professional studio.',
    intro: 'This page uses sample content to demonstrate structure, responsive layout, and accessible markup.',
    personName: 'Jordan Hale',
    personRole: 'Sample studio profile',
    personBio: 'Jordan Hale is a fictional profile used only for this generated demonstration page.',
    specialties: [
      ['Strategy', 'Sample content for a specialties section.'],
      ['Design systems', 'Sample content for a specialties section.'],
      ['Delivery', 'Sample content for a specialties section.'],
    ],
    services: [
      ['Discovery', 'Sample service description.'],
      ['Interface design', 'Sample service description.'],
      ['Launch support', 'Sample service description.'],
    ],
    testimonials: [
      ['Sample client A', 'This is fictional feedback for layout demonstration.'],
      ['Sample client B', 'This is fictional feedback for layout demonstration.'],
    ],
    contact: 'Sample contact: hello@example.com · +1 555 0148 · 20 Example Avenue',
    cta: 'Start a sample enquiry',
  }
}

export function buildLandingCss() {
  return `:root {
  --ink: #102033;
  --muted: #5b6b7c;
  --paper: #f6f3ee;
  --card: #ffffff;
  --line: #d9e0e7;
  --accent: #0f6e6b;
  --accent-2: #c9842a;
  --shadow: 0 18px 40px rgb(16 32 51 / 0.08);
  font-family: "Segoe UI", "Helvetica Neue", sans-serif;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; color: var(--ink); background: var(--paper); line-height: 1.6; }
img { max-width: 100%; }
a { color: inherit; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: #fff; padding: 0.5rem 0.75rem; }
.wrap { width: min(1120px, calc(100% - 2rem)); margin: 0 auto; }
.banner { background: #123; color: #f6f3ee; text-align: center; padding: 0.6rem 1rem; font-size: 0.92rem; }
.site-header { position: sticky; top: 0; background: rgb(246 243 238 / 0.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); z-index: 10; }
.nav { display: flex; align-items: center; justify-content: space-between; min-height: 4.25rem; gap: 1rem; }
.brand { font-weight: 700; letter-spacing: 0.02em; text-decoration: none; }
.nav-toggle { display: none; border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 0.45rem 0.8rem; }
.nav-links { display: flex; gap: 1rem; align-items: center; }
.nav-links a { text-decoration: none; color: var(--muted); }
.hero, .section { padding: 4.5rem 0; }
.hero-grid, .split, .cards, .quotes { display: grid; gap: 1.25rem; }
.hero-grid { grid-template-columns: 1.2fr 0.8fr; align-items: center; }
.eyebrow { color: var(--accent); font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.78rem; }
h1, h2, h3 { line-height: 1.15; margin: 0 0 0.8rem; }
h1 { font-size: clamp(2.2rem, 5vw, 4rem); }
.lede, .muted { color: var(--muted); }
.button { display: inline-flex; align-items: center; justify-content: center; background: var(--accent); color: white; text-decoration: none; border: 0; border-radius: 999px; padding: 0.85rem 1.2rem; font-weight: 700; }
.panel, .card, .quote { background: var(--card); border: 1px solid var(--line); border-radius: 1.25rem; box-shadow: var(--shadow); padding: 1.25rem; }
.cards, .quotes { grid-template-columns: repeat(3, 1fr); }
.quotes { grid-template-columns: repeat(2, 1fr); }
.site-footer { padding: 2rem 0 3rem; color: var(--muted); }
@media (max-width: 800px) {
  .nav-toggle { display: inline-flex; }
  .nav-links { display: none; position: absolute; inset: 4.25rem 1rem auto; background: #fff; border: 1px solid var(--line); border-radius: 1rem; padding: 1rem; flex-direction: column; align-items: stretch; }
  .nav-links.open { display: flex; }
  .hero-grid, .split, .cards, .quotes { grid-template-columns: 1fr; }
  .hero, .section { padding: 3rem 0; }
}`
}

export function buildLandingJs() {
  return `const toggle = document.querySelector('[data-nav-toggle]');
const links = document.querySelector('[data-nav-links]');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}
`
}

export function buildLandingHtml(prompt: string) {
  const copy = landingCopy(detectTheme(prompt))
  const specialtyCards = copy.specialties
    .map(([title, text]) => `<article class="card"><h3>${escapeHtml(title)}</h3><p class="muted">${escapeHtml(text)}</p></article>`)
    .join('')
  const serviceCards = copy.services
    .map(([title, text]) => `<article class="card"><h3>${escapeHtml(title)}</h3><p class="muted">${escapeHtml(text)}</p></article>`)
    .join('')
  const quotes = copy.testimonials
    .map(([name, text]) => `<blockquote class="quote"><p>${escapeHtml(text)}</p><footer class="muted">${escapeHtml(name)} · sample testimonial</footer></blockquote>`)
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(copy.title)}</title>
  <meta name="description" content="${escapeHtml(copy.intro)}" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <p class="banner">Sample content only. This generated page does not describe a real clinician, patient, or medical service.</p>
  <header class="site-header">
    <div class="wrap nav">
      <a class="brand" href="#main">${escapeHtml(copy.brand)}</a>
      <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav">Menu</button>
      <nav id="site-nav" class="nav-links" data-nav-links aria-label="Primary">
        <a href="#about">About</a>
        <a href="#specialties">Specialties</a>
        <a href="#services">Services</a>
        <a href="#contact">Contact</a>
        <a class="button" href="#appointment">${escapeHtml(copy.cta)}</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
          <h1>${escapeHtml(copy.headline)}</h1>
          <p class="lede">${escapeHtml(copy.intro)}</p>
          <p><a class="button" href="#appointment">${escapeHtml(copy.cta)}</a></p>
        </div>
        <aside class="panel">
          <h2>${escapeHtml(copy.personName)}</h2>
          <p class="muted">${escapeHtml(copy.personRole)}</p>
          <p>${escapeHtml(copy.personBio)}</p>
        </aside>
      </div>
    </section>
    <section class="section" id="about">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Introduction</p>
          <h2>A professional introduction built from sample copy.</h2>
        </div>
        <p class="muted">${escapeHtml(copy.personBio)}</p>
      </div>
    </section>
    <section class="section" id="specialties">
      <div class="wrap">
        <p class="eyebrow">Specialties</p>
        <h2>Sample specialty cards</h2>
        <div class="cards">${specialtyCards}</div>
      </div>
    </section>
    <section class="section" id="services">
      <div class="wrap">
        <p class="eyebrow">Services</p>
        <h2>Sample services</h2>
        <div class="cards">${serviceCards}</div>
      </div>
    </section>
    <section class="section" id="appointment">
      <div class="wrap panel">
        <p class="eyebrow">Appointment</p>
        <h2>${escapeHtml(copy.cta)}</h2>
        <p class="muted">This form is a visual sample. It does not send data or book a real appointment.</p>
        <form>
          <p><label>Name <input name="name" autocomplete="name" /></label></p>
          <p><label>Preferred day <input name="day" type="date" /></label></p>
          <p><button class="button" type="button">Submit sample request</button></p>
        </form>
      </div>
    </section>
    <section class="section" id="testimonials">
      <div class="wrap">
        <p class="eyebrow">Testimonials</p>
        <h2>Clearly marked sample testimonials</h2>
        <div class="quotes">${quotes}</div>
      </div>
    </section>
    <section class="section" id="contact">
      <div class="wrap panel">
        <p class="eyebrow">Contact</p>
        <h2>Sample contact information</h2>
        <p>${escapeHtml(copy.contact)}</p>
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="wrap">Generated demonstration page. Replace every sample detail before any real-world use.</div>
  </footer>
  <script src="./script.js"></script>
</body>
</html>
`
}

function standaloneHtml(prompt: string) {
  return buildLandingHtml(prompt)
    .replace('<link rel="stylesheet" href="./styles.css" />', `<style>\n${buildLandingCss()}\n</style>`)
    .replace('<script src="./script.js"></script>', `<script>\n${buildLandingJs()}\n</script>`)
}

function reactComponent(prompt: string) {
  const theme = detectTheme(prompt)
  const copy = landingCopy(theme)
  return `type Specialty = { title: string; text: string }

const specialties: Specialty[] = ${JSON.stringify(copy.specialties.map(([title, text]) => ({ title, text })), null, 2)}

export function GeneratedLanding() {
  return (
    <main>
      <p>Sample content only. This component does not describe a real clinician or service.</p>
      <h1>${copy.headline}</h1>
      <p>${copy.intro}</p>
      <section>
        <h2>${copy.personName}</h2>
        <p>${copy.personBio}</p>
      </section>
      <section>
        <h2>Specialties</h2>
        <ul>
          {specialties.map((item) => (
            <li key={item.title}>
              <strong>{item.title}.</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>
      <p>
        <a href="#appointment">${copy.cta}</a>
      </p>
    </main>
  )
}
`
}

function reactProjectFiles(prompt: string): ArtifactFile[] {
  const html = buildLandingHtml(prompt)
  return [
    file('package.json', `${JSON.stringify({
      name: 'generated-landing-page',
      private: true,
      version: '1.0.0',
      type: 'module',
      scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
      dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      devDependencies: { vite: '^8.0.0', '@vitejs/plugin-react': '^6.0.0' },
    }, null, 2)}\n`),
    file('index.html', `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Generated landing page</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`),
    file('vite.config.ts', `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
`),
    file('src/main.tsx', `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GeneratedLanding } from './GeneratedLanding'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GeneratedLanding />
  </StrictMode>,
)
`),
    file('src/GeneratedLanding.tsx', reactComponent(prompt)),
    file('src/index.css', `body { margin: 0; font-family: Georgia, serif; background: #f6f3ee; color: #102033; }
main { width: min(880px, calc(100% - 2rem)); margin: 0 auto; padding: 3rem 0; }
`),
    file('README.md', `# Generated landing page

This React/Vite project was generated as sample demonstration code.
It uses fictional content and must not be treated as a real clinic, doctor, or production website.

\`\`\`bash
npm install
npm run dev
\`\`\`
`),
    file('preview.html', html),
  ]
}

export function buildArtifactFiles(kind: ArtifactKind, prompt: string, filename?: string): { name: string; description: string; mimeType: string; downloadName: string; previewable: boolean; files: ArtifactFile[] } {
  if (kind === 'landing-page') {
    return {
      name: detectTheme(prompt) === 'doctor' ? 'Doctor landing page' : 'Landing page',
      description: 'Responsive sample landing page with HTML, CSS, and JavaScript.',
      mimeType: 'application/zip',
      downloadName: 'landing-page.zip',
      previewable: true,
      files: [file('index.html', buildLandingHtml(prompt)), file('styles.css', buildLandingCss()), file('script.js', buildLandingJs())],
    }
  }
  if (kind === 'html') {
    const path = filename?.endsWith('.html') ? filename : 'index.html'
    return {
      name: 'Standalone HTML file',
      description: 'Self-contained HTML document with embedded CSS and JavaScript.',
      mimeType: 'text/html; charset=utf-8',
      downloadName: path,
      previewable: true,
      files: [file(path, standaloneHtml(prompt))],
    }
  }
  if (kind === 'css') {
    const path = filename?.endsWith('.css') ? filename : 'styles.css'
    return {
      name: 'CSS file',
      description: 'Maintainable stylesheet for the generated landing page.',
      mimeType: 'text/css; charset=utf-8',
      downloadName: path,
      previewable: false,
      files: [file(path, buildLandingCss())],
    }
  }
  if (kind === 'javascript') {
    const path = filename?.endsWith('.js') ? filename : 'script.js'
    return {
      name: 'JavaScript file',
      description: 'Accessible mobile-navigation script for the generated page.',
      mimeType: 'text/javascript; charset=utf-8',
      downloadName: path,
      previewable: false,
      files: [file(path, buildLandingJs())],
    }
  }
  if (kind === 'react-component') {
    const path = filename?.endsWith('.tsx') ? filename : 'GeneratedLanding.tsx'
    return {
      name: 'React component',
      description: 'Sample React component for the requested landing page.',
      mimeType: 'text/plain; charset=utf-8',
      downloadName: path,
      previewable: false,
      files: [file(path, reactComponent(prompt))],
    }
  }
  if (kind === 'react-project') {
    return {
      name: 'React/Vite project',
      description: 'Complete sample React and Vite project packaged as a ZIP.',
      mimeType: 'application/zip',
      downloadName: 'react-project.zip',
      previewable: false,
      files: reactProjectFiles(prompt),
    }
  }
  if (kind === 'markdown') {
    const path = filename?.endsWith('.md') ? filename : 'document.md'
    return {
      name: 'Markdown document',
      description: 'Markdown summary of the generated sample page.',
      mimeType: 'text/markdown; charset=utf-8',
      downloadName: path,
      previewable: false,
      files: [file(path, `# Generated sample document\n\n${prompt}\n\nThis document uses sample content only.\n`)],
    }
  }
  if (kind === 'json') {
    const path = filename?.endsWith('.json') ? filename : 'data.json'
    const theme = detectTheme(prompt)
    return {
      name: 'JSON file',
      description: 'Structured sample content for the generated page.',
      mimeType: 'application/json; charset=utf-8',
      downloadName: path,
      previewable: false,
      files: [file(path, `${JSON.stringify({ theme, prompt, sample: true, content: landingCopy(theme) }, null, 2)}\n`)],
    }
  }
  const path = filename?.endsWith('.txt') ? filename : 'notes.txt'
  return {
    name: 'Text file',
    description: 'Plain-text notes for the generated request.',
    mimeType: 'text/plain; charset=utf-8',
    downloadName: path,
    previewable: false,
    files: [file(path, `Generated sample notes\n\n${prompt}\n`)],
  }
}
