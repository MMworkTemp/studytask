export interface Task {
  id: string
  title: string
  description: string
  dueDate: string
  status: 'Pending' | 'In progress' | 'Completed'
}
