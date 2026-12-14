import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function AuthPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <PagePlaceholder
        title="Sign In"
        description="Authentication placeholder for Personal Job Assistant."
        route="/auth"
        badge="Public"
      >
        <div className="flex flex-wrap gap-3">
          <Link
            to="/onboarding"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Continue to Onboarding
          </Link>
          <Link
            to="/app"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Go to Dashboard
          </Link>
        </div>
      </PagePlaceholder>
    </div>
  )
}
