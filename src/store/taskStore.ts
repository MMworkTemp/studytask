import { create } from 'zustand'
import { getTasks } from '../services/taskService'
import type { Task } from '../types/Task'

interface TaskStore {
  tasks: Task[]
  status: 'idle' | 'loading' | 'success' | 'error'
  loadTasks: () => Promise<void>
  addTask: (task: Omit<Task, 'id'>) => void
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  status: 'idle',

  addTask: (task) => {
    if (get().status !== 'success') throw new Error('Tasks are not loaded.')

    const newTask = { ...task, id: crypto.randomUUID() }
    set({ tasks: [newTask, ...get().tasks] })
  },

  loadTasks: async () => {
    // Load once so moving between pages does not reset the tasks.
    if (get().status !== 'idle') return

    set({ status: 'loading' })

    try {
      const tasks = await getTasks()
      set({ tasks, status: 'success' })
    } catch {
      // shortcut: refresh to retry a failed request until an in-page retry is needed.
      set({ status: 'error' })
    }
  },
}))
