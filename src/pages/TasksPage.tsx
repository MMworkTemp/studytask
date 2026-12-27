import { Link, useLocation } from 'react-router'
import ActionLink from '../components/ActionLink'
import FeedbackMessage from '../components/FeedbackMessage'
import PagePanel from '../components/PagePanel'
import TaskInfo from '../components/TaskInfo'
import TaskLoadState from '../components/TaskLoadState'
import useTasks from '../hooks/useTasks'

export default function TasksPage() {
  const { tasks, loading, error } = useTasks()
  const message = useLocation().state

  return (
    <PagePanel title="My tasks">
      {message === 'task-created' && <FeedbackMessage>Task created successfully.</FeedbackMessage>}
      {message === 'task-updated' && <FeedbackMessage>Task updated successfully.</FeedbackMessage>}
      {message === 'task-deleted' && <FeedbackMessage>Task deleted successfully.</FeedbackMessage>}
      <p>Changes are temporary and will be lost when you refresh the page.</p>
      {!loading && !error && (
        <p><ActionLink to="/tasks/new">Add task</ActionLink></p>
      )}
      <TaskLoadState loading={loading} error={error} />
      {!loading && !error && (
        tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                <TaskInfo task={task} />
              </li>
            ))}
          </ul>
        )
      )}
    </PagePanel>
  )
}
