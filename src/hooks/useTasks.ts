import { useEffect } from 'react'
import { useTaskStore } from '../store/taskStore'

export default function useTasks() {
  const { tasks, status, loadTasks } = useTaskStore()

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  return {
    tasks,
    loading: status === 'idle' || status === 'loading',
    error: status === 'error'
      ? 'Could not load tasks. Please refresh and try again.'
      : '',
  }
}
