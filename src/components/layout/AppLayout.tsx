import {
  Briefcase,
  Compass,
  FileText,
  HelpCircle,
  Home,
  SearchCheck,
  Settings,
  UserCheck,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/career', label: 'My Career', icon: UserCheck },
  { to: '/app/resumes', label: 'Resumes', icon: FileText },
  { to: '/app/analysis', label: 'Job Analysis', icon: SearchCheck },
  { to: '/app/applications', label: 'Applications', icon: Briefcase },
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/help', label: 'Help & Feedback', icon: HelpCircle },
]

/**
 * Shared application shell for authenticated Personal Job Assistant routes.
 */
export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="border-b border-slate-200 bg-white md:w-64 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Compass className="h-4 w-4" />
          </div>
          <Link to="/" className="font-heading text-sm font-bold tracking-tight text-slate-900">
            Personal Job Assistant
          </Link>
        </div>

        <nav className="flex flex-wrap gap-1 p-3 md:flex-col">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
