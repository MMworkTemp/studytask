import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import TaskForm from '../components/TaskForm'
import useTasks from '../hooks/useTasks'
import { useTaskStore } from '../store/taskStore'
import type { Task } from '../types/Task'

export default function EditTaskPage() {
  const { taskId } = useParams<'taskId'>()
  const { tasks, loading, error } = useTasks()
  const task = tasks.find((item) => item.id === taskId)
  const updateTask = useTaskStore((state) => state.updateTask)
  const navigate = useNavigate()
  const [saveError, setSaveError] = useState('')

  function handleSave(values: Omit<Task, 'id'>) {
    if (!task) return

    try {
      updateTask(task.id, values)
      navigate('/tasks', { state: 'task-updated' })
    } catch {
      setSaveError('Could not update the task. Please try again.')
    }
  }

  return (
    <section className="panel">
      <h1>Edit task</h1>
      {loading && <p role="status">Loading tasks...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        task ? (
          <TaskForm key={task.id} initialTask={task} onSave={handleSave} />
        ) : (
          <p>Task not found.</p>
        )
      )}
      {(loading || error || !task) && <Link to="/tasks">Back to tasks</Link>}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  )
}
