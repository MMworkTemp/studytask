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
