import { useId, useState } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { itemDetails, itemTitle, type ConflictAction, type ImportConflict, type ImportValues } from './careerImport'

function ItemDetails({ heading, section, values }: {
  heading: string
  section: ImportConflict['incoming']['section']
  values: ImportValues
}) {
  return (
    <section className="min-w-0 border border-border p-4">
      <h3 className="font-semibold">{heading}</h3>
      <p className="mt-1 break-words text-sm">{itemTitle(section, values)}</p>
      <dl className="mt-3 space-y-2 text-sm">
        {itemDetails(section, values).map(({ label, value }) => (
          <div key={label}>
            <dt className="font-medium">{label}</dt>
            <dd className="whitespace-pre-line break-words text-ink-secondary">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function ConflictReviewModal({ conflict, onResolve, onClose }: {
  conflict: ImportConflict
  onResolve: (action: ConflictAction, existingId: string) => void
  onClose: () => void
}) {
  const selectId = useId()
  const { incoming, matches } = conflict
  const [selectedId, setSelectedId] = useState(matches[0].id)
  const existing = matches.find(({ id }) => id === selectedId) ?? matches[0]

  return (
    <Modal open title="Duplicate or conflict review" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-ink-secondary">
          The incoming item matches an existing entry. Choose which version to keep. Replace updates the fields shown in the incoming entry.
        </p>
        {matches.length > 1 && (
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor={selectId}>Existing entry to compare</label>
            <Select id={selectId} value={existing.id} onChange={(event) => setSelectedId(event.target.value)}>
              {matches.map((entry, index) => (
                <option key={entry.id} value={entry.id}>{index + 1}. {itemTitle(incoming.section, entry)}</option>
              ))}
            </Select>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <ItemDetails heading="Existing" section={incoming.section} values={existing} />
          <ItemDetails heading="Incoming" section={incoming.section} values={incoming.values} />
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => onResolve('keep', existing.id)}>Keep existing</Button>
          <Button onClick={() => onResolve('replace', existing.id)}>Replace</Button>
          <Button variant="ghost" onClick={() => onResolve('both', existing.id)}>Keep both</Button>
        </div>
      </div>
    </Modal>
  )
}
