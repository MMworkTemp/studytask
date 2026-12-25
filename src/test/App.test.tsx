import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { useTaskStore } from '../store/taskStore'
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

  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [sampleTask],
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderApp(path = '/') {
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
  renderApp()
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
  renderApp('/tasks/task-042')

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
  renderApp('/tasks')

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
  renderApp('/tasks')

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tasks')
})

test('shows an empty message when there are no tasks', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [],
  }))
  renderApp('/tasks')

  expect(await screen.findByText('No tasks found.')).toBeInTheDocument()
})

test('shows a message for an unknown task ID', async () => {
  renderApp('/tasks/missing')

  expect(await screen.findByText('Task not found.')).toBeInTheDocument()
})

test('handles invalid JSON records', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ id: 'bad' }],
  }))
  renderApp('/tasks')

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tasks')
})
