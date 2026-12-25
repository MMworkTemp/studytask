import { Link, useParams } from 'react-router'

export default function TaskDetailsPage() {
  const { taskId } = useParams<'taskId'>()

  return (
    <section className="panel">
      <h1>Task details</h1>
      <p>Task ID: {taskId}</p>
      <p>This is a routing preview. Task data is not loaded yet.</p>
      <Link to="/tasks">Back to tasks</Link>
    </section>
  )
}
