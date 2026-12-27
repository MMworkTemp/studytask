import type { ReactNode } from 'react'

interface PagePanelProps {
  title: string
  children: ReactNode
}

export default function PagePanel({ title, children }: PagePanelProps) {
  return (
    <section className="panel">
      <h1>{title}</h1>
      {children}
    </section>
  )
}
