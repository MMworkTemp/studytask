import { Link, useLocation } from 'react-router'
import useTasks from '../hooks/useTasks'

export default function TasksPage() {
  const { tasks, loading, error } = useTasks()
  const taskCreated = useLocation().state === 'task-created'

  return (
    <section className="panel">
      <h1>My tasks</h1>
      {taskCreated && <p role="status">Task created successfully.</p>}
      <p>Changes are temporary and will be lost when you refresh the page.</p>
      {!loading && !error && (
        <p><Link className="button-link" to="/tasks/new">Add task</Link></p>
      )}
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
