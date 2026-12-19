import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../components/states/EmptyState'
import { Skeleton } from '../components/states/Skeleton'
import { Card } from '../components/ui/Card'
import { useAppData } from '../store/AppDataContext'

const Workspace = lazy(() => import('../components/applications/workspace/Workspace'))

export function ApplicationWorkspacePage() {
  const { id } = useParams()
  const { applications } = useAppData()
  const app = applications.find(item => item.id === id)

  return <div className="mx-auto w-full max-w-[calc(100vw-3rem)] [overflow-wrap:anywhere] lg:max-w-[calc(100vw-20rem)]">
    {app ? <Suspense fallback={<Card role="status" className="space-y-4 rounded-lg">
      <span className="sr-only">Loading application workspace</span>
      <Skeleton height={32} width="50%" />
      <Skeleton height={18} />
      <Skeleton height={84} />
    </Card>}><Workspace key={app.id} app={app} /></Suspense>
      : <Card className="rounded-lg"><EmptyState title="Application not found"
        action={<Link to="/app/applications" className="text-primary underline">Back to Applications</Link>} /></Card>}
  </div>
}
