import { createApplicationFromAnalysis } from '../../../lib/analysis/createApplication'
import { findResumes } from '../../../lib/analysis/resumeFinder'
import { useAppData } from '../../../store/AppDataContext'
import { ErrorBanner } from '../../states/ErrorBanner'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'

export function NextSteps() {
  const { analysis, findings, jobJourney, resumes, uploads, updateJourney } = useAppData()
  if (!analysis || !findings) return null
  const { step, chosenResumeId, sourceVersions, draftResumeId, draftVersionId } = jobJourney
  const id = draftResumeId ?? chosenResumeId
  const versionId = draftVersionId ?? (id && sourceVersions[id])
  const choices = findResumes(analysis,
    resumes.filter(item => item.id === id).map(item => ({ ...item, activeVersionId: versionId ?? item.activeVersionId })),
    uploads.filter(file => file.id === id))
  const selected = choices[0]
  if (!selected) return <ErrorBanner message="This resume is unavailable. Go back to choose another one." />

  // Track is a preview only. The application stays out of the tracker until the user saves it.
  const preview = step === 'Track' && createApplicationFromAnalysis({ ...analysis, findings }, 'Saved', selected)
  return <Card className="space-y-4 rounded-xl">
    <h2 className="text-xl font-semibold">{step}</h2>
    <div className="space-y-1">
      <p className="font-medium">{selected.title}</p>
      <p className="text-sm text-ink-muted">{selected.label} · {draftVersionId ? 'Tailored draft' : 'Using as-is'}</p>
    </div>
    {preview && <p className="text-sm">{preview.role} · {preview.company}</p>}
    <p className="text-sm text-ink-secondary">This step is coming soon.</p>
    {step === 'Review resume' && <Button className="rounded-md" onClick={() => updateJourney({ step: 'Download' })}>Preview download step</Button>}
    {step === 'Download' && <Button className="rounded-md" onClick={() => updateJourney({ step: 'Track' })}>Preview tracking details</Button>}
  </Card>
}
