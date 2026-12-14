import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function ApplicationsPage() {
  return (
    <PagePlaceholder
      title="Applications"
      description="Track job applications, statuses, milestones, and follow-up dates."
      route="/app/applications"
      badge="App"
    >
      <Link
        to="/app/applications/sample-application"
        className="inline-block rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Open Sample Application Workspace
      </Link>
    </PagePlaceholder>
  )
}
