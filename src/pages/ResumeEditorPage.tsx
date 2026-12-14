import { useParams } from 'react-router-dom'
import { PagePlaceholder } from '../components/ui/PagePlaceholder'

export function ResumeEditorPage() {
  const { id } = useParams<{ id: string }>()

  return (
    <PagePlaceholder
      title="Resume Editor"
      description={`Editing resume draft "${id ?? 'unknown'}".`}
      route="/app/resumes/:id"
      badge={`ID: ${id ?? 'unknown'}`}
    />
  )
}
