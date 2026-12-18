import { useState } from 'react'
import { profileSelection, resumeFromProfile } from '../../../data/resumeContent'
import { useAppData } from '../../../store/AppDataContext'
import { ConflictReviewModal } from '../../shared/ConflictReviewModal'
import { Button } from '../../ui/Button'
import { Modal } from '../../ui/Modal'
import { sectionsFromText, type ResumeSection } from '../render/sections'
import { updateSection } from './draft'

const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase()

function identity(heading: string, text: string) {
  const parts = text.split('\n')[0].split(' · ')
  return normalize(parts.slice(0, /^(experience|leadership|volunteering)$/i.test(heading) ? 2 : 1).join(' · '))
}

function differences(current: ResumeSection[], incoming: ResumeSection[]) {
  return incoming.flatMap(({ heading, entries }) => {
    const index = current.findIndex((section) => normalize(section.heading) === normalize(heading))
    const existing = current[index]?.entries ?? []
    return entries.flatMap((text, position) => {
      if (!text.trim() || existing.some((item) => item.trim() === text.trim())) return []
      const matches = existing.flatMap((item, i) => {
        const singleton = /^(summary|skills)$/i.test(heading) || !heading
        const same = singleton ? i === position : identity(heading, text) === identity(heading, item)
        return same && item.trim() ? [{ id: String(i), title: heading || 'Header', content: item }] : []
      })
      return [{ index, heading, text, matches }]
    })
  })
}

export function CareerUpdates({ sections, onClose, onApply }: {
  sections: ResumeSection[]
  onClose: () => void
  onApply: (next: ResumeSection[]) => void
}) {
  const { profile, skills } = useAppData()
  const [incoming] = useState(() => sectionsFromText(resumeFromProfile(profile, skills, profileSelection(profile, skills), true)))
  const [draft, setDraft] = useState(sections)
  const [skipped, setSkipped] = useState<Set<string>>(new Set())
  const [review, setReview] = useState(false)
  const pending = differences(draft, incoming).filter(({ heading, text }) => !skipped.has(heading + '\n' + text))
  const item = pending[0]

  function decide(action: 'keep' | 'replace' | 'both', existingId?: string) {
    const { index, heading, text } = item
    if (action === 'keep') setSkipped(new Set([...skipped, heading + '\n' + text]))
    else if (index < 0) setDraft([...draft, { heading, entries: [text] }])
    else {
      const entries = [...draft[index].entries]
      if (action === 'replace') entries[Number(existingId)] = text
      else if (entries.length === 1 && !entries[0].trim()) entries[0] = text
      else entries.push(text)
      setDraft(updateSection(draft, index, { entries }))
    }
    setReview(false)
  }

  if (review && item?.matches.length) {
    return <ConflictReviewModal conflict={{
      incoming: { id: 'incoming', section: 'customSections', decision: 'pending',
        values: { title: item.heading || 'Header', content: item.text } },
      matches: item.matches,
    }} onResolve={decide} onClose={() => setReview(false)} />
  }

  return (
    <Modal open title="Import updated career info" onClose={onClose}>
      <div className="space-y-4 text-sm">
        {item ? <>
          <h3 className="font-semibold">{item.heading || 'Header'} · {pending.length} remaining</h3>
          {item.matches.map((match) => <div key={match.id}>
            <h4 className="font-medium">In this resume</h4>
            <p className="whitespace-pre-line break-words text-ink-secondary">{match.content}</p>
          </div>)}
          <div>
            <h4 className="font-medium">From My Career</h4>
            <p className="whitespace-pre-line break-words text-ink-secondary">{item.text}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => item.matches.length ? setReview(true) : decide('both')}>
              {item.matches.length ? 'Replace or keep both' : 'Add'}
            </Button>
            <Button variant="ghost" onClick={() => decide('keep')}>Skip</Button>
          </div>
        </> : <p>{draft === sections ? 'No further differences to review.' : 'All differences reviewed.'}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button disabled={draft === sections} onClick={() => onApply(draft)}>Apply reviewed changes</Button>
        </div>
      </div>
    </Modal>
  )
}
