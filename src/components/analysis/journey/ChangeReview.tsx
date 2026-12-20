import { Check, Pencil, X } from 'lucide-react'
import { Button } from '../../ui/Button'
import { Textarea } from '../../ui/Textarea'
import { canAccept, type ReviewedChange } from './journey'

export function ChangeReview({ changes, onChange }: {
  changes: ReviewedChange[]
  onChange: (index: number, change: ReviewedChange) => void
}) {
  return <div>
    <h3 className="text-lg font-semibold">Suggested changes ({changes.length})</h3>
    {!changes.length && <p className="mt-2 text-sm text-ink-muted">We found no changes to suggest from your profile.</p>}
    <div className="divide-y divide-border">
      {changes.map((item, index) => {
        const valid = canAccept(item)
        function update(patch: Partial<ReviewedChange>) {
          onChange(index, { ...item, ...patch })
        }
        return <article id={'suggestion-' + index} key={index} tabIndex={-1}
          className="scroll-mt-5 space-y-3 py-5 text-sm target:outline-2 target:outline-offset-4 target:outline-primary">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-base font-semibold">{item.section}</h4>
            <span className="font-mono text-xs text-ink-muted">{item.status}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0 rounded-lg bg-subtle p-3">
              <p className="mb-2 font-mono text-xs text-ink-secondary">Original</p>
              <p className="whitespace-pre-line leading-6">{item.original || 'No existing entry'}</p>
            </div>
            <div className="min-w-0 rounded-lg border border-border p-3">
              <p className="mb-2 font-mono text-xs text-primary">Proposed</p>
              {item.editing ? <>
                <Textarea autoFocus className="rounded-md" rows={6} aria-label={'Proposed ' + item.section}
                  value={item.proposed} onChange={event => update({ proposed: event.target.value, status: 'Pending' })} />
                <p className="text-xs leading-5 text-ink-muted">{item.skills
                  ? 'Reorder or remove skills from the proposal. Keep the skill names as written.'
                  : 'Keep the heading. You can reorder or remove whole lines from the proposal.'}</p>
              </> : <p className="whitespace-pre-line leading-6">{item.proposed || 'No change proposed'}</p>}
            </div>
          </div>
          <p className="text-ink-secondary">{item.reason}</p>
          {valid ? <p><span className="font-medium">Evidence</span> · {item.evidence.join(' · ')}</p>
            : <p role="status" className="font-medium">{item.evidence.length && item.original === item.proposed
              ? 'The text matches the original.' : 'No supporting evidence found'}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" className="gap-1.5 rounded-md" aria-pressed={item.status === 'Accepted'}
              disabled={!valid || item.status === 'Accepted'} onClick={() => update({ status: 'Accepted', editing: false })}>
              <Check aria-hidden="true" size={15} className="text-match" /> Accept
            </Button>
            <Button size="sm" variant="ghost" className="gap-1.5 rounded-md" aria-pressed={item.status === 'Rejected'}
              disabled={item.status === 'Rejected'} onClick={() => update({ status: 'Rejected', editing: false })}>
              <X aria-hidden="true" size={15} /> Reject
            </Button>
            <Button size="sm" variant="ghost" className="gap-1.5 rounded-md" onClick={() => update({ editing: !item.editing })}>
              <Pencil aria-hidden="true" size={13} /> {item.editing ? 'Done editing' : 'Edit'}
            </Button>
            {item.initialProposal !== item.proposed && <Button size="sm" variant="ghost" className="rounded-md"
              onClick={() => update({ status: 'Pending', proposed: item.initialProposal, editing: false })}>Reset proposal</Button>}
          </div>
        </article>
      })}
    </div>
  </div>
}
