import { useRef } from 'react'
import { Link, NavLink, Outlet } from 'react-router'

export default function AppLayout() {
  const mainRef = useRef<HTMLElement>(null)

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
          <NavLink to="/login">Login</NavLink>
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
