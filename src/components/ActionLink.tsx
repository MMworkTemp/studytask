import { Link } from 'react-router'

interface ActionLinkProps {
  to: string
  children: string
}

export default function ActionLink({ to, children }: ActionLinkProps) {
  return <Link className="button-link" to={to}>{children}</Link>
}
