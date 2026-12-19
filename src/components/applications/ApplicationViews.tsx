import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, GripVertical, MoreHorizontal } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { TrackedApplication } from '../../data/applications'
import type { ApplicationStatus } from '../../types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Select } from '../ui/Select'
import { StatusBadge } from '../ui/StatusBadge'
import { columns, dateLabel, statuses, workModes, type Row, type Sort, type SortKey } from './applicationList'

type ViewProps = { rows: Row[]; onActions: (app: TrackedApplication) => void }
const route = (id: string) => '/app/applications/' + id
const keys = Object.keys(columns) as SortKey[]

function Actions({ app, onActions }: { app: TrackedApplication; onActions: ViewProps['onActions'] }) {
  return <Button variant="ghost" size="sm" className="rounded-md" aria-label={'Actions for ' + app.role + ' at ' + app.company}
    onClick={event => { event.stopPropagation(); onActions(app) }}><MoreHorizontal size={16} aria-hidden="true" /></Button>
}

function value(row: Row, key: SortKey) {
  const { app, next, resume } = row
  switch (key) {
    case 'status': return <StatusBadge className="rounded-sm" status={app.status.toLowerCase() as Lowercase<ApplicationStatus>} />
    case 'workMode': return app.workMode ? workModes[app.workMode] : '—'
    case 'appliedDate': return dateLabel(app.appliedDate)
    case 'next': return next ? next.label + ' · ' + dateLabel(next.date) : '—'
    case 'resume': return resume || '—'
    default: return app[key] || '—'
  }
}

export function ApplicationTable({ rows, onActions, sort, onSort }: ViewProps & { sort: Sort; onSort: (sort: Sort) => void }) {
  const navigate = useNavigate()
  return (
    <>
      <div className="hidden overflow-x-auto rounded-lg border border-border bg-surface lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-subtle">
            <tr>
              {keys.map(key => {
                const active = sort.key === key
                const Icon = !active ? ArrowUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown
                return <th key={key} scope="col" className="px-2 py-3 first:pl-4"
                  aria-sort={active ? sort.direction === 'asc' ? 'ascending' : 'descending' : undefined}>
                  <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold"
                    onClick={() => onSort({ key, direction: active && sort.direction === 'asc' ? 'desc' : 'asc' })}>
                    {columns[key]} <Icon size={12} aria-hidden="true" className="shrink-0" />
                  </button>
                </th>
              })}
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(row => <tr key={row.app.id} className="cursor-pointer hover:bg-subtle" onClick={() => navigate(route(row.app.id))}>
              {keys.map(key => <td key={key} className="px-2 py-3 first:pl-4">
                {key === 'role' ? <Link to={route(row.app.id)} onClick={event => event.stopPropagation()}
                  className="font-medium text-primary hover:underline">{row.app.role}</Link> : value(row, key)}
              </td>)}
              <td className="pr-3"><Actions app={row.app} onActions={onActions} /></td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 lg:hidden">
        {rows.map(row => <li key={row.app.id}><Card className="space-y-3 rounded-lg p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm text-ink-muted">{row.app.company}</p>
              <Link to={route(row.app.id)} className="font-semibold text-primary hover:underline">{row.app.role}</Link>
            </div>
            <Actions app={row.app} onActions={onActions} />
          </div>
          {value(row, 'status')}
          <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
            {keys.slice(3).map(key => <div key={key}>
              <dt className="text-xs text-ink-muted">{columns[key]}</dt><dd>{value(row, key)}</dd>
            </div>)}
          </dl>
        </Card></li>)}
      </ul>
    </>
  )
}

export function ApplicationBoard({ rows, onActions, onMove }: ViewProps & {
  onMove: (app: TrackedApplication, status: ApplicationStatus) => void
}) {
  const [dragging, setDragging] = useState<string>()
  const [target, setTarget] = useState<ApplicationStatus>()
  function clearDrag() {
    setDragging(undefined)
    setTarget(undefined)
  }

  return (
    <div className="flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto pb-4" aria-label="Application board" tabIndex={0}>
      {statuses.map(status => {
        const group = rows.filter(row => row.app.status === status)
        return <section key={status} aria-label={status}
          className={'min-h-52 w-64 shrink-0 snap-start space-y-3 rounded-lg border p-3 ' +
            (target === status ? 'border-primary bg-primary/5' : 'border-border bg-subtle')}
          onDragOver={event => {
            if (!dragging) return
            event.preventDefault()
            event.dataTransfer.dropEffect = 'move'
            setTarget(status)
          }}
          onDragLeave={event => {
            if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setTarget(undefined)
          }}
          onDrop={event => {
            if (!dragging) return
            event.preventDefault()
            const row = rows.find(item => item.app.id === dragging)
            if (row && row.app.status !== status) onMove(row.app, status)
            clearDrag()
          }}>
          <h2 className="flex items-center justify-between font-semibold">
            <StatusBadge className="rounded-sm" status={status.toLowerCase() as Lowercase<ApplicationStatus>} />
            <span className="font-mono text-xs text-ink-muted">{group.length}</span>
          </h2>
          {!group.length && <p className="py-4 text-center text-xs text-ink-muted">No applications</p>}
          <ul className="space-y-3">
            {group.map(row => <li key={row.app.id} draggable onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', row.app.id)
              setDragging(row.app.id)
            }} onDragEnd={clearDrag}>
              <Card className="space-y-3 rounded-lg p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-muted">{row.app.company}</span>
                  <GripVertical size={15} className="shrink-0 cursor-grab text-ink-muted" aria-hidden="true" />
                </div>
                <Link to={route(row.app.id)} className="block text-sm font-semibold text-primary hover:underline">{row.app.role}</Link>
                <p className="text-xs text-ink-secondary">{row.next ? value(row, 'next') : 'No upcoming date'}</p>
                <div className="flex items-center gap-2">
                  <Select value="" aria-label={'Move to status for ' + row.app.role + ' at ' + row.app.company} className="rounded-md px-2 py-1 text-xs"
                    onChange={event => onMove(row.app, event.target.value as ApplicationStatus)}>
                    <option value="" disabled>Move to</option>
                    {statuses.filter(option => option !== status).map(option => <option key={option}>{option}</option>)}
                  </Select>
                  <Actions app={row.app} onActions={onActions} />
                </div>
              </Card>
            </li>)}
          </ul>
        </section>
      })}
    </div>
  )
}
