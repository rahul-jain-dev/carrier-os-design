import { lazy, Suspense, useState } from 'react'
import { Columns3, List, Plus } from 'lucide-react'
import { ApplicationControls } from '../components/applications/ApplicationControls'
import { ApplicationForm } from '../components/applications/ApplicationForm'
import { emptyFilters, listApplications, type Sort } from '../components/applications/applicationList'
import { ConfirmDialog } from '../components/states/ConfirmDialog'
import { EmptyState } from '../components/states/EmptyState'
import { Skeleton } from '../components/states/Skeleton'
import { useToast } from '../components/states/Toast'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { useAppData } from '../store/AppDataContext'
import type { TrackedApplication } from '../data/applications'

const Table = lazy(() => import('../components/applications/ApplicationViews').then(module => ({ default: module.ApplicationTable })))
const Board = lazy(() => import('../components/applications/ApplicationViews').then(module => ({ default: module.ApplicationBoard })))

type Dialog = { kind: 'add' } | { kind: 'actions' | 'edit' | 'delete'; app: TrackedApplication }

export function ApplicationsPage() {
  const { applications, resumes, uploads, applicationsView, setApplicationsView, updateApplication, deleteApplication } = useAppData()
  const { showToast } = useToast()
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState<Sort>({ key: 'next', direction: 'asc' })
  const [dialog, setDialog] = useState<Dialog>()
  const rows = listApplications(applications, resumes, uploads, filters, sort)
  const close = () => setDialog(undefined)
  const add = () => setDialog({ kind: 'add' })
  const actions = (app: TrackedApplication) => setDialog({ kind: 'actions', app })
  const kanban = applicationsView === 'board'

  return (
    <div className="mx-auto w-full max-w-[calc(100vw-3rem)] space-y-5 [overflow-wrap:anywhere] lg:max-w-[calc(100vw-20rem)]">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Applications</h1>
          <p className="mt-2 text-sm text-ink-muted">This app tracks applications. You apply on the company's own site.</p>
        </div>
        <Button size="sm" className="gap-2 rounded-md" onClick={add}><Plus size={16} aria-hidden="true" /> Add application</Button>
      </header>
      <div role="group" aria-label="Application view" className="flex flex-wrap gap-2">
        <Button size="sm" variant={kanban ? 'ghost' : 'primary'} aria-pressed={!kanban}
          className="gap-2 rounded-md" onClick={() => setApplicationsView('table')}><List size={16} aria-hidden="true" /> Table</Button>
        <Button size="sm" variant={kanban ? 'primary' : 'ghost'} aria-pressed={kanban}
          className="gap-2 rounded-md" onClick={() => setApplicationsView('board')}><Columns3 size={16} aria-hidden="true" /> Kanban</Button>
      </div>
      <ApplicationControls apps={applications} count={rows.length} filters={filters} onFilter={setFilters} sort={sort} onSort={setSort} />
      {rows.length === 0 && <Card className="rounded-lg">
        {applications.length ? <EmptyState title="No matching applications" description="Try another search or clear the filters."
          action={<Button variant="ghost" size="sm" onClick={() => setFilters(emptyFilters)}>Clear filters</Button>} />
          : <EmptyState title="No applications yet" description="Add an application to start tracking it."
            action={<Button size="sm" onClick={add}>Add application</Button>} />}
      </Card>}
      {(kanban || rows.length > 0) && <Suspense fallback={<Card className="space-y-4 rounded-lg" role="status">
        <span className="sr-only">Loading applications</span>
        {[0, 1, 2].map(index => <Skeleton key={index} height={36} className="rounded-md" />)}
      </Card>}>
        {kanban ? <Board rows={rows} onActions={actions} onMove={(app, status) => {
          updateApplication(app.id, { status })
          showToast('success', app.company + ' moved to ' + status + '.')
        }} /> : <Table rows={rows} onActions={actions} sort={sort} onSort={setSort} />}
      </Suspense>}
      {dialog?.kind === 'add' && <ApplicationForm onClose={close} />}
      {dialog?.kind === 'edit' && <ApplicationForm app={dialog.app} onClose={close} />}
      {dialog?.kind === 'actions' && <Modal open title={dialog.app.role + ' at ' + dialog.app.company} onClose={close}>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setDialog({ kind: 'edit', app: dialog.app })}>Edit application</Button>
          <Button variant="danger" onClick={() => setDialog({ kind: 'delete', app: dialog.app })}>Delete application</Button>
        </div>
      </Modal>}
      {dialog?.kind === 'delete' && <ConfirmDialog open title="Delete application?" variant="danger" confirmLabel="Delete application"
        description={'This will permanently remove the application for ' + dialog.app.role + ' at ' + dialog.app.company + '.'}
        onClose={close} onConfirm={() => {
          deleteApplication(dialog.app.id)
          showToast('success', 'Application deleted.')
        }} />}
    </div>
  )
}
