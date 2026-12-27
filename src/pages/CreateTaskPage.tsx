import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import FeedbackMessage from '../components/FeedbackMessage'
import PagePanel from '../components/PagePanel'
import TaskForm from '../components/TaskForm'
import TaskLoadState from '../components/TaskLoadState'
import type { Task } from '../types/Task'
import useTasks from '../hooks/useTasks'
import { useTaskStore } from '../store/taskStore'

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
    <PagePanel title="Create task">
      <TaskLoadState loading={loading} error={error} />
      {(loading || error) && <Link to="/tasks">Back to tasks</Link>}
      {!loading && !error && <TaskForm onSave={handleSave} />}
      {saveError && <FeedbackMessage type="alert">{saveError}</FeedbackMessage>}
    </PagePanel>
  )
}
