import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import TaskForm from '../components/TaskForm'
import useTasks from '../hooks/useTasks'
import { useTaskStore } from '../store/taskStore'
import type { Task } from '../types/Task'

export default function CreateTaskPage() {
  const { loading, error } = useTasks()
  const addTask = useTaskStore((state) => state.addTask)
  const navigate = useNavigate()
  const [saveError, setSaveError] = useState('')

  function handleSave(task: Omit<Task, 'id'>) {
    try {
      addTask(task)
      navigate('/tasks', { state: 'task-created' })
    } catch {
      setSaveError('Could not save the task. Please try again.')
    }
  }

  return (
    <section className="panel">
      <h1>Create task</h1>
      {loading && <p role="status">Loading tasks...</p>}
      {error && <p role="alert">{error}</p>}
      {(loading || error) && <Link to="/tasks">Back to tasks</Link>}
      {!loading && !error && <TaskForm onSave={handleSave} />}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  )
}
