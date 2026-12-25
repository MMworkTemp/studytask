import { useRef } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuthStore } from '../store/authStore'

export default function AppLayout() {
  const mainRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const { token, logout } = useAuthStore()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <button
        type="button"
        className="skip-link"
        onClick={() => mainRef.current?.focus()}
      >
        Skip to content
      </button>

      <header className="site-header">
        <Link className="brand" to="/">StudyTask</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
          {token ? (
            <button type="button" onClick={handleLogout}>Logout</button>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>
      </header>

      <main className="page-content" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        StudyTask - Student task manager
      </footer>
    </div>
  )
}
