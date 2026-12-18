import { useState } from 'react'
import { resumesData } from '../../data/resumes'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { EmptyState } from '../states/EmptyState'
import { Modal } from '../ui/Modal'
import { Drawer } from '../ui/Drawer'

export function MyResumesTab() {
  const [resumes] = useState(resumesData)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showNewResumeModal, setShowNewResumeModal] = useState(false)
  const [versionHistoryDrawer, setVersionHistoryDrawer] = useState<string | null>(null)

  if (resumes.length === 0) {
    return (
      <EmptyState
        title="No resumes yet"
        description="Create your first resume from your career profile, a template, or upload an existing one"
        action={<Button variant="ghost" size="sm" onClick={() => setShowNewResumeModal(true)}>Create Resume</Button>}
      />
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            Grid
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowNewResumeModal(true)}>
          New Resume
        </Button>
      </div>

      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
        {resumes.map((resume) => {
          const activeVersion = resume.versions.find((v) => v.id === resume.activeVersionId)
          return (
            <Card key={resume.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-ink">{resume.title}</h3>
                  {resume.isMaster && (
                    <span className="text-xs px-2 py-0.5 bg-primary text-white rounded mt-1 inline-block">Master</span>
                  )}
                  <p className="text-xs text-muted mt-1 font-mono">{resume.targetRole}</p>
                </div>
              </div>

              {activeVersion && (
                <div className="mb-3">
                  <p className="text-xs text-muted">Active Version: {activeVersion.label}</p>
                  <p className="text-xs text-secondary mt-1 line-clamp-2">{activeVersion.summary}</p>
                </div>
              )}

              <div className="text-xs text-muted mb-3">
                <span>{resume.versions.length} version{resume.versions.length !== 1 ? 's' : ''}</span>
                {resume.linkedApplicationIds && resume.linkedApplicationIds.length > 0 && (
                  <span className="ml-3">{resume.linkedApplicationIds.length} application{resume.linkedApplicationIds.length !== 1 ? 's' : ''}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm">Edit</Button>
                <Button variant="secondary" size="sm" onClick={() => setVersionHistoryDrawer(resume.id)}>
                  Versions
                </Button>
                <Button variant="ghost" size="sm">Duplicate</Button>
                <Button variant="ghost" size="sm">Download</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </Card>
          )
        })}
      </div>

      {showNewResumeModal && (
        <Modal
          title="Create New Resume"
          onClose={() => setShowNewResumeModal(false)}
          open={showNewResumeModal}
        >
          <div className="space-y-3">
            <button className="w-full p-4 text-left bg-subtle hover:bg-canvas border border-line rounded transition-colors">
              <p className="text-sm font-medium text-ink">From Master Profile</p>
              <p className="text-xs text-muted mt-1">Create a new resume using your complete career profile</p>
            </button>
            <button className="w-full p-4 text-left bg-subtle hover:bg-canvas border border-line rounded transition-colors">
              <p className="text-sm font-medium text-ink">From Uploaded Resume</p>
              <p className="text-xs text-muted mt-1">Create an editable version from a previously uploaded file</p>
            </button>
            <button className="w-full p-4 text-left bg-subtle hover:bg-canvas border border-line rounded transition-colors">
              <p className="text-sm font-medium text-ink">From Template</p>
              <p className="text-xs text-muted mt-1">Start with a blank template and add content manually</p>
            </button>
            <button className="w-full p-4 text-left bg-subtle hover:bg-canvas border border-line rounded transition-colors">
              <p className="text-sm font-medium text-ink">Duplicate Existing</p>
              <p className="text-xs text-muted mt-1">Clone one of your existing resumes</p>
            </button>
          </div>
        </Modal>
      )}

      {versionHistoryDrawer && (
        <Drawer
          title="Version History"
          onClose={() => setVersionHistoryDrawer(null)}
          open={Boolean(versionHistoryDrawer)}
        >
          {(() => {
            const resume = resumes.find((r) => r.id === versionHistoryDrawer)
            if (!resume) return null
            return (
              <div className="space-y-4">
                {resume.versions.map((version) => (
                  <div
                    key={version.id}
                    className={`p-3 rounded border ${
                      version.id === resume.activeVersionId
                        ? 'bg-subtle border-primary'
                        : 'bg-surface border-line'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">{version.label}</p>
                        <p className="text-xs text-muted font-mono mt-1">{version.createdAt}</p>
                      </div>
                      {version.id === resume.activeVersionId && (
                        <span className="text-xs px-2 py-0.5 bg-primary text-white rounded">Active</span>
                      )}
                    </div>
                    <p className="text-xs text-secondary mt-2">{version.summary}</p>
                    {version.notes && <p className="text-xs text-muted mt-2 italic">{version.notes}</p>}
                    <div className="mt-3 flex gap-2">
                      <Button variant="ghost" size="sm">View</Button>
                      {version.id !== resume.activeVersionId && (
                        <Button variant="ghost" size="sm">Make Active</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          })()}
        </Drawer>
      )}
    </div>
  )
}
