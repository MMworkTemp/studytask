import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ActionLink from '../components/ActionLink'
import FeedbackMessage from '../components/FeedbackMessage'
import PagePanel from '../components/PagePanel'
import TaskInfo from '../components/TaskInfo'
import TaskLoadState from '../components/TaskLoadState'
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
    <PagePanel title="Task details">
      <TaskLoadState loading={loading} error={error} />
      {!loading && !error && (
        task ? (
          <>
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            <TaskInfo task={task} />
            <div className="task-actions">
              <ActionLink to={`/tasks/${task.id}/edit`}>Edit task</ActionLink>
              <button className="button-link delete-button" type="button" onClick={handleDelete}>
                Delete task
              </button>
            </div>
            {deleteError && <FeedbackMessage type="alert">{deleteError}</FeedbackMessage>}
          </>
        ) : (
          <p>Task not found.</p>
        )
      )}
      <Link to="/tasks">Back to tasks</Link>
    </PagePanel>
  )
}
