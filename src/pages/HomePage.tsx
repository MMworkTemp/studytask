import { Link } from 'react-router'

export default function HomePage() {
  return (
    <section className="panel">
      <h1>StudyTask</h1>
      <p>A simple place to organise your study tasks.</p>
      <Link className="button-link" to="/tasks">View tasks</Link>
    </section>
  )
}
