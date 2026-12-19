import { useEffect, useRef } from 'react'
import type { Draft } from '../resumes/editor/draft'
import { ResumeRenderer } from '../resumes/render/ResumeRenderer'
import { downloadBlob } from '../resumes/resumeModel'
import { EmptyState } from '../states/EmptyState'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import type { ResumeChoice } from './resumeFinder'

function Paper({ draft, title }: { draft: Draft; title?: string }) {
  return (
    <div className="min-w-0">
      {title && <h3 className="mb-3 font-semibold">{title}</h3>}
      <div className="bg-subtle p-2 sm:p-4">
        <ResumeRenderer content={draft.sections} templateId={draft.templateId} style={draft.style} />
      </div>
    </div>
  )
}

export function ResumePreview({ choice, revised, onClose }: {
  choice: ResumeChoice
  revised?: Draft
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
    <Modal open onClose={onClose} title={choice.title}
      className={revised ? 'max-w-[1440px]! rounded-xl' : 'max-w-4xl! rounded-xl'}>
      {file?.mimeType === 'application/pdf' ? <iframe ref={frame} title={choice.title} className="h-[65dvh] w-full" />
        : choice.draft ? (
          <div className={revised ? 'grid gap-5 lg:grid-cols-2' : ''}>
            <Paper draft={choice.draft} title={revised ? 'Original' : undefined} />
            {revised && <Paper draft={revised} title="Revised" />}
          </div>
        ) : <EmptyState title="No text preview available" />}
      {file && <Button className="mt-4 rounded-md" variant="ghost" size="sm"
        onClick={() => downloadBlob(file.original, file.fileName)}>Download original</Button>}
      <Button size="sm" className="mt-4 block rounded-md" onClick={onClose}>Close preview</Button>
    </Modal>
  )
}
