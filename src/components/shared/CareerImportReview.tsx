import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import { CareerEditModal } from '../career/CareerEditModal'
import { ErrorBanner } from '../states/ErrorBanner'
import { useToast } from '../states/Toast'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'
import { ConflictReviewModal } from './ConflictReviewModal'
import {
  conflictSignature, importForm, itemDetails, itemTitle, planCareerImport, validateImportItem,
  type ImportItem, type ImportValues, type Resolution, type ReviewDecision,
} from './careerImport'

export function CareerImportReview({ initialItems, skippedLines, inModal, onCancel, onComplete }: {
  initialItems: ImportItem[]
  skippedLines: number
  inModal?: boolean
  onCancel: () => void
  onComplete: () => void
}) {
  const { profile, skills, updateCareer } = useAppData()
  const { showToast } = useToast()
  const [items, setItems] = useState(initialItems)
  const [editing, setEditing] = useState<ImportItem>()
  const [resolutions, setResolutions] = useState<Record<string, Resolution> | null>(null)
  const [error, setError] = useState('')
  const approved = items.filter(({ decision }) => decision === 'approved').length
  const conflict = resolutions && planCareerImport({ profile, skills }, items, resolutions).conflict

  function setDecision(item: ImportItem, decision: ReviewDecision) {
    const validation = decision === 'approved' && validateImportItem(item)
    if (validation) {
      setError(validation)
      return
    }
    setError('')
    setItems((previous) => previous.map((entry) => entry.id === item.id ? { ...entry, decision } : entry))
  }

  function saveOrReview(choices: Record<string, Resolution>) {
    const result = planCareerImport({ profile, skills }, items, choices)
    if (result.conflict) {
      setResolutions(choices)
      return
    }

    if (result.saved) {
      updateCareer((current) => {
        const plan = planCareerImport(current, items, choices)
        return plan.conflict ? current : plan.career
      })
      showToast('success', `${result.saved} ${result.saved === 1 ? 'item' : 'items'} saved to My Career.`)
    } else {
      showToast('info', 'Existing entries kept.')
    }
    onComplete()
  }

  function editItem(values: ImportValues) {
    setItems((previous) => previous.map((item) => item.id === editing?.id
      ? { ...item, values, decision: 'pending' }
      : item))
    setEditing(undefined)
    setError('')
  }

  if (editing) {
    const form = importForm(editing.section)
    return <CareerEditModal title={`Edit imported ${form.label.toLowerCase()}`} initial={editing.values}
      fields={form.fields} onClose={() => setEditing(undefined)} onSave={editItem} />
  }

  if (conflict) {
    return <ConflictReviewModal key={conflict.incoming.id} conflict={conflict}
      onClose={() => setResolutions(null)}
      onResolve={(action, existingId) => saveOrReview({
        ...resolutions,
        [conflict.incoming.id]: { action, existingId, signature: conflictSignature(conflict) },
      })} />
  }

  const content = (
    <div className="space-y-4">
      <p className="text-sm text-ink-secondary">Edit any item, then approve the entries you want to save to My Career.</p>
      {skippedLines > 0 && <p className="text-sm text-ink-muted">
        Some lines could not be placed in an entry. Check the review before saving.
      </p>}
      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
      {items.map((item) => (
        <Card key={item.id} className={item.decision === 'approved' ? 'border-match' : ''}>
          <p className="text-xs text-ink-muted">{importForm(item.section).label}</p>
          <h3 className="break-words font-semibold">{itemTitle(item.section, item.values) || 'Untitled entry'}</h3>
          <dl className="mt-2 space-y-1 text-sm">
            {itemDetails(item.section, item.values).map(({ label, value }) => (
              <div key={label} className="flex flex-wrap gap-x-2">
                <dt className="font-medium">{label}</dt>
                <dd className="min-w-0 whitespace-pre-line break-words text-ink-secondary">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(item)}>Edit</Button>
            <Button size="sm" variant={item.decision === 'approved' ? 'primary' : 'ghost'}
              aria-pressed={item.decision === 'approved'} onClick={() => setDecision(item, 'approved')}>Approve</Button>
            <Button size="sm" variant={item.decision === 'rejected' ? 'primary' : 'ghost'}
              aria-pressed={item.decision === 'rejected'} onClick={() => setDecision(item, 'rejected')}>Reject</Button>
          </div>
        </Card>
      ))}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Back</Button>
        <Button disabled={!approved} onClick={() => saveOrReview(resolutions ?? {})}>
          Save {approved ? `${approved} approved` : 'approved'} {approved === 1 ? 'item' : 'items'}
        </Button>
      </div>
    </div>
  )

  return inModal ? <Modal open title="Review career import" onClose={onCancel}>{content}</Modal> : (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-3xl font-heading font-semibold">Review career import</h1>
      {content}
    </div>
  )
}
