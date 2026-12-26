import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import type { Task } from '../types/Task'

interface TaskFormProps {
  initialTask?: Task
  onSave: (task: Omit<Task, 'id'>) => void
}

export default function TaskForm({ initialTask, onSave }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '')
  const [description, setDescription] = useState(initialTask?.description ?? '')
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? '')
  const [status, setStatus] = useState<Task['status']>(initialTask?.status ?? 'Pending')
  const [touched, setTouched] = useState({ title: false, description: false, dueDate: false })

  const titleError = title.trim().length < 3
    ? 'Enter at least 3 characters.'
    : title.trim().length > 80 ? 'Use no more than 80 characters.' : ''
  const descriptionError = description.trim().length < 5
    ? 'Enter at least 5 characters.'
    : description.trim().length > 300 ? 'Use no more than 300 characters.' : ''
  const dateError = dueDate ? '' : 'Choose a due date.'
  const valid = !titleError && !descriptionError && !dateError

  const showTitleError = (touched.title || title !== '') && Boolean(titleError)
  const showDescriptionError = (touched.description || description !== '') && Boolean(descriptionError)
  const showDateError = touched.dueDate && Boolean(dateError)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return

    onSave({ title: title.trim(), description: description.trim(), dueDate, status })
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="task-title">Task title (3-80 characters)</label>
      <input
        id="task-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={() => setTouched({ ...touched, title: true })}
        required
        aria-invalid={showTitleError}
        aria-describedby={showTitleError ? 'title-error' : undefined}
      />
      {showTitleError && <p className="field-error" id="title-error">{titleError}</p>}

      <label htmlFor="task-description">Description (5-300 characters)</label>
      <textarea
        id="task-description"
        rows={4}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        onBlur={() => setTouched({ ...touched, description: true })}
        required
        aria-invalid={showDescriptionError}
        aria-describedby={showDescriptionError ? 'description-error' : undefined}
      />
      {showDescriptionError && <p className="field-error" id="description-error">{descriptionError}</p>}

      <label htmlFor="task-date">Due date</label>
      <input
        id="task-date"
        type="date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
        onBlur={() => setTouched({ ...touched, dueDate: true })}
        required
        aria-invalid={showDateError}
        aria-describedby={showDateError ? 'date-error' : undefined}
      />
      {showDateError && <p className="field-error" id="date-error">{dateError}</p>}

      <label htmlFor="task-status">Status</label>
      <select
        id="task-status"
        value={status}
        onChange={(event) => setStatus(event.target.value as Task['status'])}
      >
        <option>Pending</option>
        <option>In progress</option>
        <option>Completed</option>
      </select>

      <button className="button-link" type="submit" disabled={!valid}>Save task</button>
      <Link to="/tasks">Cancel</Link>
    </form>
  )
}
