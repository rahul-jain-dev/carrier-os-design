import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function LandingPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <PagePlaceholder
        title="Personal Job Assistant"
        description="Your Personal Career Operating System for managing career profiles, tailored resumes, job fit analysis, and active applications."
        route="/"
        badge="Public"
      >
        <div className="flex flex-wrap gap-3">
          <Link
            to="/auth"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Sign In / Get Started
          </Link>
          <Link
            to="/onboarding"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Onboarding
          </Link>
          <Link
            to="/app"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Open App
          </Link>
        </div>
      </PagePlaceholder>
    </div>
  )
}
