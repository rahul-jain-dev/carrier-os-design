import { useState } from 'react'
import { CareerImportInput, type ParsedCareerImport } from '../shared/CareerImportInput'
import { CareerImportReview } from '../shared/CareerImportReview'
import { Modal } from '../ui/Modal'

export function CareerImportModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<ParsedCareerImport>()

  if (parsed) {
    return <CareerImportReview initialItems={parsed.items} skippedLines={parsed.skippedLines}
      inModal onCancel={() => setParsed(undefined)} onComplete={onClose} />
  }

  return (
    <Modal open title="Import career information" onClose={onClose}>
      <CareerImportInput text={text} onTextChange={setText} onReview={setParsed} onCancel={onClose} />
    </Modal>
  )
}
