import FeedbackMessage from './FeedbackMessage'

interface TaskLoadStateProps {
  loading: boolean
  error: string
}

export default function TaskLoadState({ loading, error }: TaskLoadStateProps) {
  if (loading) return <FeedbackMessage>Loading tasks...</FeedbackMessage>
  if (error) return <FeedbackMessage type="alert">{error}</FeedbackMessage>
  return null
}
