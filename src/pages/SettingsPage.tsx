import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function SettingsPage() {
  return (
    <PagePlaceholder
      title="Settings"
      description="Configure account preferences, workspace defaults, and export options."
      route="/app/settings"
      badge="App"
    />
  )
}
