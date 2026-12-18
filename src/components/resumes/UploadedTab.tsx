import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAppData } from '../../store/AppDataContext'
import type { UploadedResume } from '../../types'
import { CareerImportInput, type ParsedCareerImport } from '../shared/CareerImportInput'
import { CareerImportReview } from '../shared/CareerImportReview'
import { parseCareerImport } from '../shared/careerImport'
import { EmptyState } from '../states/EmptyState'
import { ErrorBanner } from '../states/ErrorBanner'
import { useToast } from '../states/Toast'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'
import { downloadBlob } from './resumeModel'
import type { NewResumeOptions } from './NewResumeModal'

function OriginalFile({ file, onClose }: { file: UploadedResume; onClose: () => void }) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (file.mimeType !== 'application/pdf') return
    const previewUrl = URL.createObjectURL(file.original)
    setUrl(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [file])

  return (
    <Modal open title={file.fileName} onClose={onClose}>
      <div className="space-y-4">
        {file.mimeType === 'application/pdf' ? (
          url && <iframe title={file.fileName} src={url} className="h-[55dvh] w-full border border-border" />
        ) : (
          <pre className="whitespace-pre-wrap break-words border border-border bg-subtle p-4 text-sm">{file.originalText}</pre>
        )}
        <Button onClick={() => downloadBlob(file.original, file.fileName)}>Download original</Button>
      </div>
    </Modal>
  )
}

function ExtractCareerInfo({ file, onClose }: { file: UploadedResume; onClose: () => void }) {
  const [text, setText] = useState(file.originalText ?? '')
  const [parsed, setParsed] = useState<ParsedCareerImport | undefined>(() => {
    if (!file.originalText) return
    const candidate = parseCareerImport(file.originalText)
    if (candidate.items.length) return candidate
  })

  if (parsed) {
    return <CareerImportReview initialItems={parsed.items} skippedLines={parsed.skippedLines}
      inModal onCancel={() => setParsed(undefined)} onComplete={onClose} />
  }

  return (
    <Modal open title="Extract career info" onClose={onClose}>
      <p className="mb-4 text-sm text-ink-secondary">Paste or organize the text from {file.fileName} for review before adding it to My Career.</p>
      <CareerImportInput text={text} onTextChange={setText} onReview={setParsed} onCancel={onClose} />
    </Modal>
  )
}

export function UploadedTab({ onCreate }: { onCreate: (options: NewResumeOptions) => void }) {
  const { uploads, updateUploads } = useAppData()
  const { showToast } = useToast()
  const picker = useRef<HTMLInputElement>(null)
  const [viewing, setViewing] = useState<UploadedResume>()
  const [extracting, setExtracting] = useState<UploadedResume>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    const extension = file.name.toLowerCase().split('.').at(-1)
    if (extension !== 'txt' && extension !== 'pdf') {
      setError('Choose a PDF or plain text file.')
      return
    }
    if (!file.size) {
      setError('The file is empty.')
      return
    }

    setError('')
    setLoading(true)
    try {
      const mimeType = extension === 'pdf' ? 'application/pdf' : 'text/plain'
      if (extension === 'pdf' && !(await file.slice(0, 1024).text()).includes('%PDF-')) {
        setError('This file does not contain a PDF header.')
        return
      }
      const originalText = extension === 'txt' ? await file.text() : undefined
      const original = file.slice(0, file.size, mimeType)
      const entry: UploadedResume = {
        id: crypto.randomUUID(), fileName: file.name, fileSizeBytes: file.size, mimeType,
        uploadedAt: new Date().toISOString(), original, originalText,
        parsedSkills: [], parseStatus: originalText ? 'parsed' : 'pending',
      }

      updateUploads((current) => [...current, entry])
      showToast('success', 'Original file uploaded.')
    } catch {
      setError('The file could not be read. Try choosing it again.')
    } finally {
      setLoading(false)
    }
  }

  const uploadButton = <Button disabled={loading} onClick={() => picker.current?.click()}>{loading ? 'Reading file…' : 'Upload resume'}</Button>

  return (
    <>
      <input type="file" ref={picker} hidden accept=".pdf,.txt,application/pdf,text/plain" onChange={upload} />
      {error && <ErrorBanner className="mb-4" message={error} onDismiss={() => setError('')} />}
      {uploads.length === 0 ? (
        <EmptyState title="No uploaded resumes" description="Add a PDF or plain text original." action={uploadButton} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-secondary">Uploaded originals stay intact. Edits go into separate resumes.</p>
            {uploadButton}
          </div>
          <div className="space-y-3">
            {uploads.map((file) => (
              <Card key={file.id} className="space-y-3">
                <div>
                  <h2 className="break-words font-semibold">{file.fileName}</h2>
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {file.fileSizeBytes < 1024 ? `${file.fileSizeBytes} B` : `${(file.fileSizeBytes / 1024).toFixed(1)} KB`}
                    {' · '}{new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                {file.extractedTextPreview && <p className="text-sm text-ink-secondary">{file.extractedTextPreview}</p>}
                {file.parsedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {file.parsedSkills.map((skill) => <Badge key={skill}>{skill}</Badge>)}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setViewing(file)}>View original</Button>
                  <Button variant="ghost" size="sm" onClick={() => downloadBlob(file.original, file.fileName)}>Download original</Button>
                  <Button variant="ghost" size="sm" onClick={() => setExtracting(file)}>Extract career info</Button>
                  <Button size="sm" onClick={() => onCreate({ kind: 'upload', sourceId: file.id })}>Create editable version</Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
      {viewing && <OriginalFile key={viewing.id} file={viewing} onClose={() => setViewing(undefined)} />}
      {extracting && <ExtractCareerInfo key={extracting.id} file={extracting} onClose={() => setExtracting(undefined)} />}
    </>
  )
}
