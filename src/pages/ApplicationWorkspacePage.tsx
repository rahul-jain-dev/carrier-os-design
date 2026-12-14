import { useParams } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function ApplicationWorkspacePage() {
  const { id } = useParams<{ id: string }>()

  return (
    <PagePlaceholder
      title="Application Workspace"
      description={`Focused workspace for application "${id ?? 'unknown'}".`}
      route="/app/applications/:id"
      badge={`ID: ${id ?? 'unknown'}`}
    />
  )
}
