import { Link } from 'react-router'
import useTasks from '../hooks/useTasks'

export default function TasksPage() {
  const { tasks, loading, error } = useTasks()

  return (
    <section className="panel">
      <h1>My tasks</h1>
      {loading && <p role="status">Loading tasks...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <ul>
            {tasks.map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                {' - '}{task.status}
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  )
}
