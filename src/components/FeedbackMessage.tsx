interface FeedbackMessageProps {
  children: string
  type?: 'status' | 'alert'
  id?: string
}

export default function FeedbackMessage({ children, type = 'status', id }: FeedbackMessageProps) {
  return <p className="feedback-message" role={type} id={id}>{children}</p>
}
