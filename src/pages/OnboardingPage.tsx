import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function OnboardingPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <PagePlaceholder
        title="Onboarding"
        description="Set up your target roles, career baseline, and initial resume preferences."
        route="/onboarding"
        badge="Onboarding"
      >
        <Link
          to="/app"
          className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Finish Setup
        </Link>
      </PagePlaceholder>
    </div>
  )
}
