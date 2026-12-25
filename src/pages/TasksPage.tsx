import { Link } from 'react-router'

export default function TasksPage() {
  return (
    <section className="panel">
      <h1>My tasks</h1>
      <p>Task data has not been connected yet.</p>
      <Link to="/tasks/task-001">Preview a task details route</Link>
    </section>
  )
}
