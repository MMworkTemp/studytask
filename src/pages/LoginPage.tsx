import type { FormEvent } from 'react'
import { useState } from 'react'
import { Navigate } from 'react-router'
import FeedbackMessage from '../components/FeedbackMessage'
import PagePanel from '../components/PagePanel'
import { useAuthStore } from '../store/authStore'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { token, login } = useAuthStore()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!username.trim() || !password) {
      setError('Enter a username and password.')
      return
    }

    if (!login(username.trim(), password)) {
      setError('Incorrect demo username or password.')
    }
  }

  if (token) return <Navigate to="/tasks" replace />

  return (
    <PagePanel title="Login">
      <p>Demo login only. Do not enter a real password.</p>
      <p>Username: <strong>demo</strong> | Password: <strong>study123</strong></p>

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'login-error' : undefined}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'login-error' : undefined}
        />

        {error && <FeedbackMessage type="alert" id="login-error">{error}</FeedbackMessage>}
        <button className="button-link" type="submit">Log in</button>
      </form>
    </PagePanel>
  )
}
