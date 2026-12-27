import ActionLink from '../components/ActionLink'
import PagePanel from '../components/PagePanel'

export default function NotFoundPage() {
  return (
    <PagePanel title="Page not found">
      <p>The page you requested does not exist.</p>
      <ActionLink to="/">Go home</ActionLink>
    </PagePanel>
  )
}
