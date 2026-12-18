import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CareerUpdates } from '../components/resumes/editor/CareerUpdates'
import { ContentPanel } from '../components/resumes/editor/ContentPanel'
import { DesignPanel } from '../components/resumes/editor/DesignPanel'
import { HealthPanel } from '../components/resumes/editor/HealthPanel'
import { loadDraft, visibleText } from '../components/resumes/editor/draft'
import { ResumeRenderer } from '../components/resumes/render/ResumeRenderer'
import { appendVersion, getActiveVersion } from '../components/resumes/resumeModel'
import { VersionHistoryDrawer } from '../components/resumes/VersionHistoryDrawer'
import { ConfirmDialog } from '../components/states/ConfirmDialog'
import { EmptyState } from '../components/states/EmptyState'
import { useToast } from '../components/states/Toast'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'
import { useUnsavedChanges } from '../hooks/useUnsavedChanges'
import { useAppData } from '../store/AppDataContext'
import type { Resume, ResumeVersion } from '../types'

function ResumeEditor({ resume, version }: { resume: Resume; version: ResumeVersion }) {
  const [initial] = useState(() => loadDraft(version))
  const [draft, setDraft] = useState(initial)
  const [dialog, setDialog] = useState<'import' | 'versions' | 'save' | 'discard'>()
  const [preview, setPreview] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const [note, setNote] = useState('')
  const pane = useRef<HTMLDivElement>(null)
  const destination = useRef<string | undefined>(undefined)
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { updateResumes } = useAppData()
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft)
  const { showPrompt, setShowPrompt } = useUnsavedChanges(dirty)

  useEffect(() => {
    const sheet = pane.current!.querySelector('.cv-preview')!
    const read = () => setOverflow(sheet.getAttribute('data-overflow') === 'true')
    const observer = new MutationObserver(read)
    observer.observe(sheet, { attributes: true, attributeFilter: ['data-overflow'] })
    read()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!dirty) return
    function intercept(event: MouseEvent) {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element && event.target.closest('a')
      if (!link || link.target || link.download || link.origin !== location.origin) return
      event.preventDefault()
      event.stopPropagation()
      destination.current = link.pathname + link.search + link.hash
      setShowPrompt(true)
    }
    function back(event: PopStateEvent) {
      if (window.confirm('Discard unsaved resume changes?')) return
      event.stopImmediatePropagation()
      history.pushState(originalState, '', originalUrl)
    }
    const originalUrl = location.href
    const originalState = history.state
    document.addEventListener('click', intercept, true)
    window.addEventListener('popstate', back, true)
    return () => {
      document.removeEventListener('click', intercept, true)
      window.removeEventListener('popstate', back, true)
    }
  }, [dirty, setShowPrompt])

  function save(notes?: string) {
    const change = {
      ...draft, content: visibleText(draft.sections), notes: notes?.trim() || undefined,
      id: crypto.randomUUID(), createdAt: new Date().toISOString(),
    }
    updateResumes((current) => current.map((item) => item.id === resume.id
      ? appendVersion(item, version, change, 'Edited resume') : item))
    showToast('success', 'Saved a new active version.')
  }

  return (
    <div className="mx-auto min-w-0 max-w-[1500px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <Link to="/app/resumes" className="text-sm text-primary hover:underline">Back to resumes</Link>
          <h1 className="break-words text-2xl font-semibold">{resume.title}</h1>
          <p className="font-mono text-xs text-ink-muted">{version.label}{dirty && ' · Unsaved changes'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => setDialog('versions')}>Versions</Button>
          <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => setDialog('discard')}>Discard</Button>
          <Button variant="ghost" size="sm" onClick={() => setDialog('save')}>Save version</Button>
          <Button size="sm" disabled={!dirty} onClick={() => save()}>Save</Button>
          <Button size="sm" onClick={() => window.print()}>Export PDF</Button>
        </div>
      </header>
      <div className="flex gap-2 lg:hidden">
        <Button size="sm" variant={preview ? 'ghost' : 'primary'} aria-pressed={!preview} onClick={() => setPreview(false)}>Edit</Button>
        <Button size="sm" variant={preview ? 'primary' : 'ghost'} aria-pressed={preview} onClick={() => setPreview(true)}>Preview</Button>
      </div>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(19rem,38%)_minmax(0,1fr)]">
        <div className={`min-w-0 border border-border bg-surface p-4 text-sm lg:block lg:max-h-[78vh] lg:overflow-auto ${preview ? 'hidden' : ''}`}>
          <Tabs defaultValue="content">
            <TabsList>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="health">Health</TabsTrigger>
            </TabsList>
            <TabsContent value="content" className="space-y-4 pt-4">
              <p className="text-ink-secondary">Your master profile changes do not update this resume unless you import them.</p>
              <Button size="sm" variant="ghost" onClick={() => setDialog('import')}>Import updated career info</Button>
              <ContentPanel sections={draft.sections} change={(sections) => setDraft({ ...draft, sections })} />
            </TabsContent>
            <TabsContent value="design" className="pt-4">
              <DesignPanel draft={draft} original={version.templateId} change={setDraft} />
            </TabsContent>
            <TabsContent value="health">
              <HealthPanel draft={draft} change={setDraft} overflow={overflow} />
            </TabsContent>
          </Tabs>
        </div>
        <div ref={pane} className={`min-w-0 lg:max-h-[78vh] lg:overflow-auto lg:p-1 ${preview ? '' : 'max-lg:absolute max-lg:invisible max-lg:inset-x-4 max-lg:h-0 max-lg:overflow-hidden'}`}>
          <ResumeRenderer content={draft.sections} templateId={draft.templateId} style={draft.style} />
        </div>
      </div>
      {dialog === 'import' && <CareerUpdates sections={draft.sections} onClose={() => setDialog(undefined)}
        onApply={(sections) => { setDraft({ ...draft, sections }); setDialog(undefined) }} />}
      {dialog === 'versions' && <VersionHistoryDrawer resume={resume} dirty={dirty} onClose={() => setDialog(undefined)} />}
      {dialog === 'save' && <Modal open title="Save version" onClose={() => setDialog(undefined)}>
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); save(note) }}>
          <label>Version note (optional)<Input value={note} onChange={(event) => setNote(event.target.value)} /></label>
          <Button type="submit">Save version</Button>
        </form>
      </Modal>}
      {(showPrompt || dialog === 'discard') && <ConfirmDialog open title="Discard unsaved changes?"
        confirmLabel="Discard" cancelLabel="Keep editing" variant="danger"
        onClose={() => { setShowPrompt(false); setDialog(undefined) }}
        onConfirm={() => {
          setDraft(initial)
          if (showPrompt && destination.current) navigate(destination.current)
        }} />}
    </div>
  )
}

export function ResumeEditorPage() {
  const { id } = useParams<{ id: string }>()
  const { resumes } = useAppData()
  const resume = resumes.find((item) => item.id === id)
  const version = resume && getActiveVersion(resume)
  if (!resume || !version) return (
    <EmptyState title="Resume unavailable" action={<Link to="/app/resumes" className="text-sm font-medium text-primary underline">Back to resumes</Link>} />
  )
  return <ResumeEditor key={version.id} resume={resume} version={version} />
}
