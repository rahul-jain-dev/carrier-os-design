import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function HomeDashboard() {
  return (
    <PagePlaceholder
      title="Home Dashboard"
      description="Daily command center summarizing active applications, upcoming follow-ups, and career momentum."
      route="/app"
      badge="App"
    />
  )
}
