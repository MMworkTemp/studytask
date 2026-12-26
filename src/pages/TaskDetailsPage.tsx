import { Link, useParams } from 'react-router'
import useTasks from '../hooks/useTasks'

export default function TaskDetailsPage() {
  const { taskId } = useParams<'taskId'>()
  const { tasks, loading, error } = useTasks()
  const task = tasks.find((item) => item.id === taskId)

  return (
    <section className="panel">
      <h1>Task details</h1>
      {loading && <p role="status">Loading tasks...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        task ? (
          <>
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            <p>Due date: {task.dueDate}</p>
            <p>Status: {task.status}</p>
            <p><Link className="button-link" to={`/tasks/${task.id}/edit`}>Edit task</Link></p>
          </>
        ) : (
          <p>Task not found.</p>
        )
      )}
      <Link to="/tasks">Back to tasks</Link>
    </section>
  )
}
