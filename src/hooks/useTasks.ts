import { useEffect, useState } from 'react'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/Task'

export default function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadTasks() {
      try {
        const data = await getTasks()
        if (active) setTasks(data)
      } catch {
        if (active) setError('Could not load tasks. Please refresh and try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadTasks()

    // Ignore the response if the user has already left the page.
    return () => {
      active = false
    }
  }, [])

  // shortcut: fetch again on each page visit until shared Zustand state is added.
  return { tasks, loading, error }
}
