import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function ResumesPage() {
  return (
    <PagePlaceholder
      title="Resumes"
      description="Manage tailored resume variants and master versions."
      route="/app/resumes"
      badge="App"
    >
      <Link
        to="/app/resumes/sample-resume"
        className="inline-block rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Open Sample Resume Editor
      </Link>
    </PagePlaceholder>
  )
}
