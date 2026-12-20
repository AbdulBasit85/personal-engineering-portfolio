import { Button } from '../components/Button'
import { Seo } from '../components/Seo'

export function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" description="The requested page does not exist." path="/404" />
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-5 py-20">
        <p className="text-xs uppercase tracking-[0.24em] text-muted">404</p>
        <h1 className="serif mt-4 text-5xl">This page is not part of the portfolio.</h1>
        <p className="mt-4 leading-7 text-muted">
          The route may have changed, or the address may be incomplete. Return to the homepage or open a product case
          study from the work section.
        </p>
        <div className="mt-8 flex gap-3">
          <Button to="/">Back home</Button>
          <Button to="/#products" variant="secondary">
            View products
          </Button>
        </div>
      </div>
    </>
  )
}
