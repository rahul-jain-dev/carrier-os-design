import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppData } from '../../store/AppDataContext'
import type { Resume } from '../../types'
import { ConfirmDialog } from '../states/ConfirmDialog'
import { EmptyState } from '../states/EmptyState'
import { useToast } from '../states/Toast'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { VersionHistoryDrawer } from './VersionHistoryDrawer'
import { downloadResume, getActiveVersion, getTemplate } from './resumeModel'
import type { NewResumeOptions } from './NewResumeModal'

export function MyResumesTab({ onNew }: { onNew: (options: NewResumeOptions) => void }) {
  const nameId = useId()
  const { resumes, updateResumes } = useAppData()
  const { showToast } = useToast()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [historyId, setHistoryId] = useState<string>()
  const [rename, setRename] = useState<{ id: string; title: string }>()
  const [deleting, setDeleting] = useState<Resume>()
  const history = resumes.find(({ id }) => id === historyId)
  const add = <Button onClick={() => onNew({})}>New resume</Button>

  return (
    <>
      {resumes.length === 0 ? (
        <EmptyState title="No resumes yet" description="Start from your career profile, an upload, a template, or a blank resume." action={add} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2" aria-label="Resume list layout" role="group">
              <Button size="sm" variant={viewMode === 'grid' ? 'primary' : 'ghost'} aria-pressed={viewMode === 'grid'} onClick={() => setViewMode('grid')}>Grid</Button>
              <Button size="sm" variant={viewMode === 'list' ? 'primary' : 'ghost'} aria-pressed={viewMode === 'list'} onClick={() => setViewMode('list')}>List</Button>
            </div>
            {add}
          </div>
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3' : 'space-y-3'}>
            {resumes.map((resume) => {
              const activeVersion = getActiveVersion(resume)
              const template = getTemplate(activeVersion?.templateId ?? resume.templateId)
              const applicationCount = resume.linkedApplicationIds?.length ?? 0

              return (
                <Card key={resume.id} className="flex min-w-0 flex-col gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="break-words font-semibold">{resume.title}</h2>
                      {resume.isMaster && <Badge variant="primary">Master</Badge>}
                    </div>
                    {activeVersion && <p className="mt-1 text-sm text-ink-muted">{activeVersion.label}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span>{resume.versions.length} {resume.versions.length === 1 ? 'version' : 'versions'}</span>
                    {template && <span>{template.name}</span>}
                    {template?.status === 'retired' && <Badge>Retired</Badge>}
                    {applicationCount > 0 && <span>{applicationCount} linked {applicationCount === 1 ? 'application' : 'applications'}</span>}
                  </div>
                  {activeVersion?.summary && <p className="line-clamp-2 text-sm text-ink-secondary">{activeVersion.summary}</p>}
                  <div className="mt-auto flex flex-wrap gap-2">
                    {activeVersion && <Link className="inline-flex items-center bg-primary px-3 py-2 text-sm font-medium text-white hover:opacity-90"
                      to={`/app/resumes/${resume.id}`}>Edit</Link>}
                    <Button variant="ghost" size="sm" onClick={() => setHistoryId(resume.id)}>Versions</Button>
                    <Button variant="ghost" size="sm" onClick={() => setRename({ id: resume.id, title: resume.title })}>Rename</Button>
                    <Button variant="ghost" size="sm" disabled={!activeVersion}
                      onClick={() => onNew({ kind: 'duplicate', sourceId: resume.id })}>Duplicate</Button>
                    <Button variant="ghost" size="sm" disabled={!activeVersion}
                      onClick={() => { if (activeVersion) downloadResume(resume, activeVersion) }}>Download text</Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleting(resume)}>Delete</Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}
      {history && <VersionHistoryDrawer key={history.id} resume={history} onClose={() => setHistoryId(undefined)} />}
      {rename && (
        <Modal open title="Rename resume" onClose={() => setRename(undefined)}>
          <form className="space-y-3" onSubmit={(event) => {
            event.preventDefault()
            const title = rename.title.trim()
            if (!title) return
            const updatedAt = new Date().toISOString()
            updateResumes((current) => current.map((item) => item.id === rename.id ? { ...item, title, updatedAt } : item))
            setRename(undefined)
            showToast('success', 'Resume renamed.')
          }}>
            <label className="block text-sm font-medium" htmlFor={nameId}>Resume name</label>
            <Input id={nameId} value={rename.title} required onChange={(event) => setRename({ ...rename, title: event.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" type="button" onClick={() => setRename(undefined)}>Cancel</Button>
              <Button type="submit" disabled={!rename.title.trim()}>Save name</Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog open title="Delete resume?" description={`“${deleting.title}” and its full version history will be deleted.`}
          variant="danger" confirmLabel="Delete resume" onClose={() => setDeleting(undefined)} onConfirm={() => {
            updateResumes((current) => current.filter(({ id }) => id !== deleting.id))
            showToast('success', 'Resume deleted.')
          }} />
      )}
    </>
  )
}
