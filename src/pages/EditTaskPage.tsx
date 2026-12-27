import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FeedbackMessage from '../components/FeedbackMessage'
import PagePanel from '../components/PagePanel'
import TaskForm from '../components/TaskForm'
import TaskLoadState from '../components/TaskLoadState'
import type { Task } from '../types/Task'
import useTasks from '../hooks/useTasks'
import { useTaskStore } from '../store/taskStore'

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
    <PagePanel title="Edit task">
      <TaskLoadState loading={loading} error={error} />
      {!loading && !error && (
        task ? (
          <TaskForm key={task.id} initialTask={task} onSave={handleSave} />
        ) : (
          <p>Task not found.</p>
        )
      )}
      {(loading || error || !task) && <Link to="/tasks">Back to tasks</Link>}
      {saveError && <FeedbackMessage type="alert">{saveError}</FeedbackMessage>}
    </PagePanel>
  )
}
