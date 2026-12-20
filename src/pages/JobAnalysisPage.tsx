import { Link } from 'react-router-dom'

export function JobAnalysisPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 lg:py-5">
      <h1 className="text-3xl font-semibold tracking-tight">Job Analysis</h1>
      <p className="text-sm text-ink-secondary">Guided journey coming next</p>
      <Link to="/app/applications" className="inline-block text-sm font-medium text-primary underline underline-offset-4">
        Applications
      </Link>
    </div>
  )
}
