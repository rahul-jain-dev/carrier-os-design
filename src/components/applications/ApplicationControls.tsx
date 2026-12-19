import type { TrackedApplication } from '../../data/applications'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Checkbox } from '../ui/Checkbox'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { columns, emptyFilters, jobTypes, statuses, workModes, type Filters, type Sort, type SortKey } from './applicationList'

export function ApplicationControls({ apps, count, filters, onFilter, sort, onSort }: {
  apps: TrackedApplication[]
  count: number
  filters: Filters
  onFilter: (filters: Filters) => void
  sort: Sort
  onSort: (sort: Sort) => void
}) {
  const locations = [...new Set(apps.map(app => app.location).filter(Boolean))].sort()
  const selects = [
    { key: 'status', label: 'Status', options: statuses.map(status => [status, status]) },
    { key: 'jobType', label: 'Job type', options: [...Object.entries(jobTypes), ['unknown', 'Unspecified']] },
    { key: 'workMode', label: 'Work mode', options: [...Object.entries(workModes), ['unknown', 'Unspecified']] },
    { key: 'location', label: 'Location', options: locations.map(location => [location, location]) },
  ] as const

  return (
    <Card className="space-y-4 rounded-lg p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7" aria-label="Status counts">
        {statuses.map(status => (
          <Button key={status} size="sm" variant={filters.status === status ? 'primary' : 'ghost'}
            className="justify-between gap-2 rounded-md px-2" aria-pressed={filters.status === status}
            onClick={() => onFilter({ ...filters, status: filters.status === status ? '' : status })}>
            {status} <span className="font-mono text-xs">{apps.filter(app => app.status === status).length}</span>
          </Button>
        ))}
      </div>
      <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-medium sm:col-span-2">
          Search
          <Input className="mt-1 rounded-md" type="search" placeholder="Company, job title or notes" value={filters.search}
            onChange={event => onFilter({ ...filters, search: event.target.value })} />
        </label>
        <div className="text-sm font-medium sm:col-span-2">
          <label htmlFor="application-sort">Sort by</label>
          <Select id="application-sort" className="mt-1 rounded-md" value={sort.key + ':' + sort.direction} onChange={event => {
            const [key, direction] = event.target.value.split(':')
            onSort({ key: key as SortKey, direction: direction as Sort['direction'] })
          }}>
            {Object.entries(columns).flatMap(([key, label]) => [
              <option key={key + ':asc'} value={key + ':asc'}>{label} · ascending</option>,
              <option key={key + ':desc'} value={key + ':desc'}>{label} · descending</option>,
            ])}
          </Select>
        </div>
        {selects.map(({ key, label, options }) => (
          <div key={key} className="text-sm font-medium"><label htmlFor={'filter-' + key}>{label}</label>
            <Select id={'filter-' + key} className="mt-1 rounded-md" value={filters[key]}
              onChange={event => onFilter({ ...filters, [key]: event.target.value })}>
              <option value="">All</option>
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </Select>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Checkbox label="Has upcoming deadline" checked={filters.deadline} onChange={event => onFilter({ ...filters, deadline: event.target.checked })} />
        <span role="status" className="text-ink-muted sm:ml-auto">{count} of {apps.length} applications</span>
        <Button size="sm" variant="ghost" className="rounded-md" disabled={!Object.values(filters).some(Boolean)}
          onClick={() => onFilter(emptyFilters)}>Clear filters</Button>
      </div>
    </Card>
  )
}
