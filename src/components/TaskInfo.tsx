import type { Task } from '../types/Task'

interface TaskInfoProps {
  task: Task
}

export default function TaskInfo({ task }: TaskInfoProps) {
  return (
    <div className="task-info">
      <p>Due date: {task.dueDate}</p>
      <p className="task-status" data-status={task.status}>Status: {task.status}</p>
    </div>
  )
}
