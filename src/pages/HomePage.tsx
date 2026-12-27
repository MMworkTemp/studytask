import ActionLink from '../components/ActionLink'
import PagePanel from '../components/PagePanel'

export default function HomePage() {
  return (
    <PagePanel title="StudyTask">
      <p>A simple place to organise your study tasks.</p>
      <ActionLink to="/tasks">View tasks</ActionLink>
    </PagePanel>
  )
}
