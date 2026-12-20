import { Helmet } from 'react-helmet-async'

type SeoProps = {
  title: string
  description: string
  path?: string
}

export function Seo({ title, description, path = '/' }: SeoProps) {
  const fullTitle = title.includes('Abdul Basit') ? title : `${title} · Abdul Basit`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={path} />
      <meta name="twitter:card" content="summary_large_image" />
      <link rel="canonical" href={path} />
    </Helmet>
  )
}
