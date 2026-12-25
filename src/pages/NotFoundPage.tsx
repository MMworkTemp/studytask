import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="panel">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link className="button-link" to="/">Go home</Link>
    </section>
  )
}
