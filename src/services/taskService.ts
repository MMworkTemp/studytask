import type { Task } from '../types/Task'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false

  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    typeof task.dueDate === 'string' &&
    (task.status === 'Pending' || task.status === 'In progress' || task.status === 'Completed')
  )
}

export async function getTasks(): Promise<Task[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/tasks.json`)

  if (!response.ok) {
    throw new Error('Could not load tasks.')
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isTask)) {
    throw new Error('Invalid task data.')
  }

  return data
}
