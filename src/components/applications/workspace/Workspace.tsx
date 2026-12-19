import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { TrackedApplication } from '../../../data/applications'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges'
import { useAppData } from '../../../store/AppDataContext'
import type { ApplicationStatus } from '../../../types'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Select } from '../../ui/Select'
import { StatusBadge } from '../../ui/StatusBadge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/Tabs'
import { ApplicationForm } from '../ApplicationForm'
import { statuses } from '../applicationList'
import { Journal } from './Journal'
import { Milestones } from './Milestones'
import { Overview } from './Overview'
import { JobDescription, SavedAnalysis, SubmittedResume } from './SavedMaterials'
import { Timeline } from './Timeline'

const tabs = ['Overview', 'Job Description', 'Analysis', 'Resume', 'Timeline', 'Interviews', 'Assessments', 'Notes & Reflections']
const back = '/app/applications'

export default function Workspace({ app }: { app: TrackedApplication }) {
  const { updateApplication, deleteApplication } = useAppData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState(tabs[0])
  const [dialog, setDialog] = useState<'edit' | 'delete'>()
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState<() => void>()
  const { showPrompt, setShowPrompt } = useUnsavedChanges(dirty)

  useEffect(() => {
    if (!dirty) return
    function intercept(event: MouseEvent) {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.target || link.download || link.origin !== location.origin) return
      event.preventDefault()
      event.stopPropagation()
      setPending(() => () => navigate(link.pathname + link.search + link.hash))
      setShowPrompt(true)
    }
    document.addEventListener('click', intercept, true)
    return () => document.removeEventListener('click', intercept, true)
  }, [dirty, navigate, setShowPrompt])

  function leave(action: () => void) {
    if (!dirty) return action()
    setPending(() => action)
    setShowPrompt(true)
  }

  return <div className="space-y-5">
    <header className="space-y-3">
      <Link to={back} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Back to Applications</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-medium text-ink-secondary">{app.company}</p>
          <h1 className="mt-1 text-3xl font-semibold">{app.role}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" className="rounded-md" onClick={() => setDialog('edit')}>Edit application</Button>
          <Button size="sm" variant="ghost" className="rounded-md" onClick={() => setDialog('delete')}>Delete application</Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={app.status.toLowerCase() as Lowercase<ApplicationStatus>} />
        <div className="w-44">
          <Select aria-label="Change application status" className="rounded-md text-sm" value=""
            onChange={event => {
              const status = event.target.value as ApplicationStatus
              updateApplication(app.id, { status })
              showToast('success', 'Status changed to ' + status + '.')
            }}>
            <option value="" disabled>Change status</option>
            {statuses.filter(status => status !== app.status).map(status => <option key={status}>{status}</option>)}
          </Select>
        </div>
      </div>
    </header>
    <Tabs defaultValue={tabs[0]} value={tab} onValueChange={value => {
      if (value !== tab) leave(() => setTab(value))
    }}>
      <div className="overflow-x-auto">
        <TabsList className="min-w-full whitespace-nowrap px-1 pt-1">
          {tabs.map(value => <TabsTrigger key={value} value={value}>{value}</TabsTrigger>)}
        </TabsList>
      </div>
      <TabsContent value="Overview" className="pt-4"><Overview app={app} goTo={setTab} /></TabsContent>
      <TabsContent value="Job Description" className="pt-4"><JobDescription app={app} /></TabsContent>
      <TabsContent value="Analysis" className="pt-4"><SavedAnalysis app={app} /></TabsContent>
      <TabsContent value="Resume" className="pt-4"><SubmittedResume app={app} /></TabsContent>
      <TabsContent value="Timeline" className="pt-4"><Timeline app={app} /></TabsContent>
      <TabsContent value="Interviews" className="pt-4"><Milestones app={app} interviews /></TabsContent>
      <TabsContent value="Assessments" className="pt-4"><Milestones app={app} interviews={false} /></TabsContent>
      <TabsContent value="Notes & Reflections" className="pt-4"><Journal app={app} setDirty={setDirty} /></TabsContent>
    </Tabs>
    {dialog === 'edit' && <ApplicationForm app={app} onClose={() => setDialog(undefined)} />}
    {dialog === 'delete' && <ConfirmDialog open title="Delete application?" confirmLabel="Delete application" variant="danger"
      description={'Delete the application for ' + app.role + ' at ' + app.company + '?'} onClose={() => setDialog(undefined)}
      onConfirm={() => {
        deleteApplication(app.id)
        showToast('success', 'Application deleted.')
        navigate(back, { replace: true })
      }} />}
    {showPrompt && <ConfirmDialog open title="Discard unsaved entry?" confirmLabel="Discard" onClose={() => setShowPrompt(false)}
      onConfirm={() => {
        setDirty(false)
        pending?.()
        setPending(undefined)
      }} />}
  </div>
}
