import { useEffect, useRef } from 'react'
import { ResumeRenderer } from '../../resumes/render/ResumeRenderer'
import { downloadBlob } from '../../resumes/resumeModel'
import { EmptyState } from '../../states/EmptyState'
import { Button } from '../../ui/Button'
import { Modal } from '../../ui/Modal'
import type { ResumeChoice } from '../../../lib/analysis/resumeFinder'

export function ResumePreview({ choice, onClose }: {
  choice: ResumeChoice
  onClose: () => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const file = choice.kind === 'upload' ? choice.file : undefined
  useEffect(() => {
    if (file?.mimeType !== 'application/pdf' || !frame.current) return
    const src = URL.createObjectURL(file.original)
    frame.current.src = src
    return () => URL.revokeObjectURL(src)
  }, [file])

  return (
    <Modal open onClose={onClose} title={choice.title} className="max-w-4xl! rounded-xl">
      {file?.mimeType === 'application/pdf' ? <iframe ref={frame} title={choice.title} className="h-[65dvh] w-full" />
        : choice.draft ? (
          <div className="min-w-0 bg-subtle p-2 sm:p-4">
            <ResumeRenderer content={choice.draft.sections} templateId={choice.draft.templateId} style={choice.draft.style} />
          </div>
        ) : <EmptyState title="No text preview available" />}
      {file && <Button className="mt-4 rounded-md" variant="ghost" size="sm"
        onClick={() => downloadBlob(file.original, file.fileName)}>Download original</Button>}
      <Button size="sm" className="mt-4 block rounded-md" onClick={onClose}>Close preview</Button>
    </Modal>
  )
}
