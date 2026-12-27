import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { useTaskStore } from '../store/taskStore'
import { useAuthStore } from '../store/authStore'
import type { Task } from '../types/Task'

const sampleTask: Task = {
  id: 'task-042',
  title: 'Read React notes',
  description: 'Review components and props.',
  dueDate: '2027-01-02',
  status: 'Pending',
}

beforeEach(() => {
  useTaskStore.setState(useTaskStore.getInitialState())
  useAuthStore.setState(useAuthStore.getInitialState())

  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [sampleTask],
  }))
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function renderApp(path = '/', signedIn = false) {
  if (signedIn) useAuthStore.getState().login('demo', 'study123')

  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

test('renders the home page and shared navigation', async () => {
  renderApp()

  expect(
    await screen.findByRole('heading', { level: 1, name: 'StudyTask' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('navigation', { name: 'Main navigation' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
    'aria-current', 'page',
  )
})

test('navigates to tasks and updates the active navigation link', async () => {
  renderApp('/', true)
  fireEvent.click(await screen.findByRole('link', { name: 'Tasks' }))

  expect(
    await screen.findByRole('heading', { level: 1, name: 'My tasks' }),
  ).toBeInTheDocument()
  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Tasks' })).toHaveAttribute(
    'aria-current', 'page',
  )
  expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
    'aria-current',
  )
})

test('opens the login route directly', async () => {
  renderApp('/login')

  expect(
    await screen.findByRole('heading', { level: 1, name: 'Login' }),
  ).toBeInTheDocument()
})

test('shows the task matching the dynamic route', async () => {
  renderApp('/tasks/task-042', true)

  expect(await screen.findByRole('heading', { name: sampleTask.title })).toBeInTheDocument()
  expect(screen.getByText(sampleTask.description)).toBeInTheDocument()
  expect(screen.getByText('Status: Pending')).toBeInTheDocument()
})

test('shows the not-found page and lets the user return home', async () => {
  renderApp('/not-a-page')

  expect(
    await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
  ).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: 'Go home' }))

  expect(
    await screen.findByRole('heading', { level: 1, name: 'StudyTask' }),
  ).toBeInTheDocument()
})

test('moves focus to the main content with the skip control', async () => {
  renderApp()
  fireEvent.click(await screen.findByRole('button', { name: 'Skip to content' }))

  expect(screen.getByRole('main')).toHaveFocus()
})

test('loads tasks from JSON and opens task details', async () => {
  renderApp('/tasks', true)

  expect(screen.getByRole('status')).toHaveTextContent('Loading tasks')
  const taskLink = await screen.findByRole('link', { name: sampleTask.title })
  expect(fetch).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}data/tasks.json`)
  fireEvent.click(taskLink)

  expect(await screen.findByRole('heading', { name: sampleTask.title })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: 'Back to tasks' }))

  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('shows an error when the JSON request fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
  renderApp('/tasks', true)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tasks')
})

test('shows an empty message when there are no tasks', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [],
  }))
  renderApp('/tasks', true)

  expect(await screen.findByText('No tasks found.')).toBeInTheDocument()
})

test('shows a message for an unknown task ID', async () => {
  renderApp('/tasks/missing', true)

  expect(await screen.findByText('Task not found.')).toBeInTheDocument()
})

test('handles invalid JSON records', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ id: 'bad' }],
  }))
  renderApp('/tasks', true)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tasks')
})


test('redirects signed-out users away from the tasks page', async () => {
  renderApp('/tasks')

  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(fetch).not.toHaveBeenCalled()
})

test('protects direct task detail links', async () => {
  renderApp('/tasks/task-042')

  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(fetch).not.toHaveBeenCalled()
})

test('requires both login fields', async () => {
  renderApp('/login')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Enter a username and password.')
  expect(useAuthStore.getState().token).toBeNull()
})

test('rejects incorrect demo credentials', async () => {
  renderApp('/login')
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'demo' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect demo username or password.')
  expect(useAuthStore.getState().token).toBeNull()
})

test('logs in with demo credentials and protects tasks again after logout', async () => {
  renderApp('/login')
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'demo' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'study123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(useAuthStore.getState().token).toBe('studytask-demo-token')

  fireEvent.click(screen.getByRole('button', { name: 'Logout' }))
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(useAuthStore.getState().token).toBeNull()

  fireEvent.click(screen.getByRole('link', { name: 'Tasks' }))
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
})

test('creates a task and displays it in the list and details', async () => {
  renderApp('/tasks', true)
  fireEvent.click(await screen.findByRole('link', { name: 'Add task' }))

  fireEvent.change(await screen.findByLabelText(/Task title/), { target: { value: 'Finish assignment' } })
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Complete the remaining exercises.' } })
  fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2027-01-05' } })
  fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'In progress' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save task' }))

  const newTaskLink = await screen.findByRole('link', { name: 'Finish assignment' })
  expect(screen.getByRole('status')).toHaveTextContent('Task created successfully.')
  fireEvent.click(newTaskLink)
  expect(await screen.findByRole('heading', { name: 'Finish assignment' })).toBeInTheDocument()
  expect(screen.getByText('Complete the remaining exercises.')).toBeInTheDocument()
  expect(screen.getByText('Due date: 2027-01-05')).toBeInTheDocument()
  expect(screen.getByText('Status: In progress')).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toHaveLength(2)
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('shows field errors and prevents invalid task creation', async () => {
  renderApp('/tasks/new', true)
  const title = await screen.findByLabelText(/Task title/)
  const description = screen.getByLabelText(/Description/)
  const date = screen.getByLabelText('Due date')
  const save = screen.getByRole('button', { name: 'Save task' })

  expect(save).toBeDisabled()
  fireEvent.change(title, { target: { value: 'ab' } })
  expect(screen.getByText('Enter at least 3 characters.')).toBeInTheDocument()
  fireEvent.change(title, { target: { value: 'x'.repeat(81) } })
  expect(screen.getByText('Use no more than 80 characters.')).toBeInTheDocument()
  fireEvent.change(description, { target: { value: 'abc' } })
  expect(screen.getByText('Enter at least 5 characters.')).toBeInTheDocument()
  fireEvent.change(description, { target: { value: 'x'.repeat(301) } })
  expect(screen.getByText('Use no more than 300 characters.')).toBeInTheDocument()
  fireEvent.blur(date)
  expect(screen.getByText('Choose a due date.')).toBeInTheDocument()
  expect(save).toBeDisabled()
  expect(useTaskStore.getState().tasks).toHaveLength(1)

  fireEvent.change(title, { target: { value: 'Valid task' } })
  fireEvent.change(description, { target: { value: 'Valid description' } })
  fireEvent.change(date, { target: { value: '2027-01-05' } })
  expect(save).toBeEnabled()
})

test('cancels task creation without changing the list', async () => {
  renderApp('/tasks/new', true)
  fireEvent.change(await screen.findByLabelText(/Task title/), { target: { value: 'Unsaved task' } })
  fireEvent.click(screen.getByRole('link', { name: 'Cancel' }))

  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toHaveLength(1)
})

test('protects the create task route', async () => {
  renderApp('/tasks/new')

  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(fetch).not.toHaveBeenCalled()
})

test('prefills the edit form and saves changes to the same task', async () => {
  renderApp('/tasks', true)
  fireEvent.click(await screen.findByRole('link', { name: sampleTask.title }))
  fireEvent.click(await screen.findByRole('link', { name: 'Edit task' }))

  const title = await screen.findByLabelText(/Task title/)
  expect(title).toHaveValue(sampleTask.title)
  expect(screen.getByLabelText(/Description/)).toHaveValue(sampleTask.description)
  expect(screen.getByLabelText('Due date')).toHaveValue(sampleTask.dueDate)
  expect(screen.getByLabelText('Status')).toHaveValue(sampleTask.status)

  fireEvent.change(title, { target: { value: 'Read updated React notes' } })
  fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Completed' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save task' }))

  const link = await screen.findByRole('link', { name: 'Read updated React notes' })
  expect(screen.getByRole('status')).toHaveTextContent('Task updated successfully.')
  expect(useTaskStore.getState().tasks).toEqual([
    { ...sampleTask, title: 'Read updated React notes', status: 'Completed' },
  ])
  fireEvent.click(link)
  expect(await screen.findByText('Status: Completed')).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('prevents invalid edits and cancels without changing the task', async () => {
  renderApp('/tasks/task-042/edit', true)
  const title = await screen.findByLabelText(/Task title/)
  fireEvent.change(title, { target: { value: 'ab' } })

  expect(screen.getByText('Enter at least 3 characters.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled()
  fireEvent.click(screen.getByRole('link', { name: 'Cancel' }))

  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})

test('shows a message when the task to edit does not exist', async () => {
  renderApp('/tasks/missing/edit', true)
  expect(await screen.findByText('Task not found.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Back to tasks' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Save task' })).not.toBeInTheDocument()
})

test('protects the edit task route', async () => {
  renderApp('/tasks/task-042/edit')
  expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  expect(fetch).not.toHaveBeenCalled()
})


test('deletes only the confirmed task and updates the list', async () => {
  const otherTask = { ...sampleTask, id: 'task-043', title: 'Read TypeScript notes' }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [sampleTask, otherTask],
  }))
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  renderApp('/tasks/task-042', true)
  fireEvent.click(await screen.findByRole('button', { name: 'Delete task' }))

  expect(confirm).toHaveBeenCalledWith(`Delete "${sampleTask.title}"?`)
  expect(await screen.findByText('Task deleted successfully.')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: sampleTask.title })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: otherTask.title })).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toEqual([otherTask])
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('keeps the task when deletion is cancelled', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(false)
  renderApp('/tasks/task-042', true)
  fireEvent.click(await screen.findByRole('button', { name: 'Delete task' }))

  expect(screen.getByRole('heading', { name: sampleTask.title })).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})

test('shows an empty list after deleting the last task', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  renderApp('/tasks/task-042', true)
  fireEvent.click(await screen.findByRole('button', { name: 'Delete task' }))

  expect(await screen.findByText('No tasks found.')).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toEqual([])
})

test('rejects deletion when tasks are not loaded or the ID is missing', () => {
  expect(() => useTaskStore.getState().deleteTask(sampleTask.id)).toThrow('Tasks are not loaded.')
  useTaskStore.setState({ tasks: [sampleTask], status: 'success' })
  expect(() => useTaskStore.getState().deleteTask('missing')).toThrow('Task not found.')
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})

test('shows the due date and text status on the task list', async () => {
  renderApp('/tasks', true)
  expect(await screen.findByRole('link', { name: sampleTask.title })).toBeInTheDocument()
  expect(screen.getByText(`Due date: ${sampleTask.dueDate}`)).toBeInTheDocument()
  expect(screen.getByText(`Status: ${sampleTask.status}`)).toBeInTheDocument()
})

test('associates login errors with the form inputs', async () => {
  renderApp('/login')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Enter a username and password.')
  expect(screen.getByLabelText('Username')).toHaveAccessibleDescription('Enter a username and password.')
  expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Enter a username and password.')
  expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true')
})

test('shows an error when the network request is rejected', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')))
  renderApp('/tasks', true)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tasks')
  expect(screen.queryByRole('link', { name: 'Add task' })).not.toBeInTheDocument()
  expect(useTaskStore.getState().status).toBe('error')
})

test('keeps entered values when task creation fails', async () => {
  useTaskStore.setState({
    addTask: () => { throw new Error('Save failed') },
  })
  renderApp('/tasks/new', true)

  const title = await screen.findByLabelText(/Task title/)
  fireEvent.change(title, { target: { value: 'Finish assignment' } })
  fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Complete the exercises.' } })
  fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2027-01-05' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save task' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the task. Please try again.')
  expect(title).toHaveValue('Finish assignment')
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})

test('keeps entered changes when task editing fails', async () => {
  useTaskStore.setState({
    updateTask: () => { throw new Error('Update failed') },
  })
  renderApp('/tasks/task-042/edit', true)

  const title = await screen.findByLabelText(/Task title/)
  fireEvent.change(title, { target: { value: 'Updated task title' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save task' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not update the task. Please try again.')
  expect(title).toHaveValue('Updated task title')
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})

test('keeps the task and shows an error when deletion fails', async () => {
  useTaskStore.setState({
    deleteTask: () => { throw new Error('Delete failed') },
  })
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  renderApp('/tasks/task-042', true)
  fireEvent.click(await screen.findByRole('button', { name: 'Delete task' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete the task. Please try again.')
  expect(screen.getByRole('heading', { name: sampleTask.title })).toBeInTheDocument()
  expect(useTaskStore.getState().tasks).toEqual([sampleTask])
})
