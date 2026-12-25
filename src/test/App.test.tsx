import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from '../App'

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

test('reads a task ID from the dynamic route', async () => {
  renderApp('/tasks/task-042')

  expect(await screen.findByText('Task ID: task-042')).toBeInTheDocument()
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
