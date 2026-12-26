import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import useTasks from '../hooks/useTasks'
import { useTaskStore } from '../store/taskStore'

export default function TaskDetailsPage() {
  const { taskId } = useParams<'taskId'>()
  const { tasks, loading, error } = useTasks()
  const task = tasks.find((item) => item.id === taskId)

  const deleteTask = useTaskStore((state) => state.deleteTask)
  const navigate = useNavigate()
  const [deleteError, setDeleteError] = useState('')

  function handleDelete() {
    if (!task || !window.confirm(`Delete "${task.title}"?`)) return

    try {
      deleteTask(task.id)
      navigate('/tasks', { state: 'task-deleted', replace: true })
    } catch {
      setDeleteError('Could not delete the task. Please try again.')
    }
  }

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
            <p className="task-actions">
              <Link className="button-link" to={`/tasks/${task.id}/edit`}>Edit task</Link>
              <button className="button-link delete-button" type="button" onClick={handleDelete}>
                Delete task
              </button>
            </p>
            {deleteError && <p role="alert">{deleteError}</p>}
          </>
        ) : (
          <p>Task not found.</p>
        )
      )}
      <Link to="/tasks">Back to tasks</Link>
    </section>
  )
}
