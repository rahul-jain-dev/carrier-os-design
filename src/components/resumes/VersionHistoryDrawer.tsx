import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import type { Resume, ResumeVersion } from '../../types'
import { EmptyState } from '../states/EmptyState'
import { useToast } from '../states/Toast'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'
import { ResumeRenderer } from './render/ResumeRenderer'
import { loadDraft } from './editor/draft'
import { appendVersion, downloadResume, getTemplate, selectVersion } from './resumeModel'

export function VersionHistoryDrawer({ resume, onClose, dirty }: { resume: Resume; onClose: () => void; dirty?: boolean }) {
  const { updateResumes } = useAppData()
  const { showToast } = useToast()
  const [viewId, setViewId] = useState<string>()
  const viewed = resume.versions.find(({ id }) => id === viewId)
  const template = viewed && getTemplate(viewed.templateId)

  function makeActive(version: ResumeVersion) {
    if (dirty && !window.confirm('Discard unsaved edits and activate this version?')) return
    const now = new Date().toISOString()
    updateResumes((current) => current.map((item) => item.id === resume.id ? selectVersion(item, version.id, now) : item))
    showToast('success', `Version ${version.versionNumber} is now active.`)
  }

  function restore(version: ResumeVersion) {
    if (dirty && !window.confirm('Discard unsaved edits and restore this version?')) return
    const change = {
      id: crypto.randomUUID(), createdAt: new Date().toISOString(), content: version.content, templateId: version.templateId,
    }
    updateResumes((current) => current.map((item) => item.id === resume.id
      ? appendVersion(item, version, change, `Restored from v${version.versionNumber}`) : item))
    setViewId(undefined)
    showToast('success', `Version ${version.versionNumber} restored as a new active version.`)
  }

  return (
    <Drawer open title={viewed ? viewed.label : 'Version history'} onClose={onClose} className="max-w-[100vw] sm:min-w-[35rem]">
      {viewed ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setViewId(undefined)}>Back to history</Button>
            <Badge>Read-only version</Badge>
          </div>
          {template && <p className="font-mono text-xs text-ink-muted">{template.name} · v{template.version}{template.status === 'retired' && ' · Retired'}</p>}
          <ResumeRenderer content={loadDraft(viewed).sections} templateId={viewed.templateId} style={loadDraft(viewed).style} />
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={() => downloadResume(resume, viewed)}>Download text</Button>
            {viewed.id !== resume.activeVersionId && <Button size="sm" onClick={() => makeActive(viewed)}>Make active</Button>}
            <Button variant="ghost" size="sm" onClick={() => restore(viewed)}>Restore as new version</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="font-medium">{resume.title}</p>
          {resume.versions.length === 0 && <EmptyState title="No versions yet" />}
          {[...resume.versions].sort((first, second) => second.versionNumber - first.versionNumber).map((version) => (
            <section key={version.id} className="space-y-2 border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">{version.label}</h3>
                  <p className="font-mono text-xs text-ink-muted">{new Date(version.createdAt).toLocaleDateString()}</p>
                </div>
                {version.id === resume.activeVersionId && <Badge variant="primary">Active</Badge>}
              </div>
              {version.summary && <p className="line-clamp-2 text-sm text-ink-secondary">{version.summary}</p>}
              {version.notes && <p className="text-xs text-ink-muted">{version.notes}</p>}
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => setViewId(version.id)}>View</Button>
                {version.id !== resume.activeVersionId && <Button variant="ghost" size="sm" onClick={() => makeActive(version)}>Make active</Button>}
              </div>
            </section>
          ))}
        </div>
      )}
    </Drawer>
  )
}
