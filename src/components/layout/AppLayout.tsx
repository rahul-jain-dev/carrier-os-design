import { useEffect, useState } from 'react';
import {
  Home,
  UserCheck,
  FileText,
  Briefcase,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Avatar } from '../ui/Avatar';
import { Dropdown, DropdownItem } from '../ui/Dropdown';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  end?: boolean;
}

interface ToolConfig {
  to: string;
  label: string;
  icon: typeof Home;
}

const WORKSPACE_ITEMS: NavItem[] = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/career', label: 'My Career', icon: UserCheck },
  { to: '/app/resumes', label: 'Resumes', icon: FileText },
  { to: '/app/applications', label: 'Applications', icon: Briefcase },
];

const TOOLS: ToolConfig[] = [
  { to: '/app/analysis', label: 'Job Analysis', icon: Briefcase },
];

const SECONDARY_ITEMS: NavItem[] = [
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/help', label: 'Help & Feedback', icon: HelpCircle },
];

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hash, state } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    const entry = Array.from(section.querySelectorAll('h3, span')).find(
      (element) => element.textContent === state?.entryTitle,
    );
    (entry ?? section).scrollIntoView({ block: entry ? 'center' : 'start' });
  }, [hash, state]);

  const handleLogout = () => {
    // Logout logic here
    console.log('Logout');
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <Link to="/app" className="font-heading text-lg font-semibold text-[var(--color-ink)]">
          Personal Job Assistant
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-[var(--color-ink)]"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[var(--color-surface)] border-r border-[var(--color-border)] transform transition-transform lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Logo */}
          <div className="hidden lg:flex items-center gap-3 p-6 border-b border-[var(--color-border)]">
            <div className="w-8 h-8 bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <Link to="/app" className="font-heading text-base font-semibold text-[var(--color-ink)]">
              Personal Job Assistant
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col h-[calc(100%-5rem)] overflow-y-auto">
            <div className="flex-1 p-4 space-y-6">
              {/* Workspace */}
              <div>
                <h3 className="px-3 mb-2 text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wider">
                  Workspace
                </h3>
                <div className="space-y-1">
                  {WORKSPACE_ITEMS.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-ink)]'
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>

              {/* Tools */}
              <div>
                <h3 className="px-3 mb-2 text-xs font-semibold text-[var(--color-ink-muted)] uppercase tracking-wider">
                  Tools
                </h3>
                <div className="space-y-1">
                  {TOOLS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-ink)]'
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>

              {/* Secondary */}
              <div>
                <div className="space-y-1">
                  {SECONDARY_ITEMS.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-ink)]'
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>

            {/* Account section */}
            <div className="p-4 border-t border-[var(--color-border)]">
              <Dropdown
                trigger={
                  <button className="flex items-center gap-3 w-full px-3 py-2 text-sm hover:bg-[var(--color-subtle)] transition-colors">
                    <Avatar size="sm" fallback="RJ" />
                    <div className="flex-1 text-left">
                      <div className="font-medium text-[var(--color-ink)]">Rahul Jain</div>
                      <div className="text-xs text-[var(--color-ink-muted)]">rahul@example.com</div>
                    </div>
                    <ChevronDown size={16} className="text-[var(--color-ink-muted)]" />
                  </button>
                }
              >
                <DropdownItem onClick={handleLogout}>
                  <div className="flex items-center gap-2">
                    <LogOut size={16} />
                    <span>Logout</span>
                  </div>
                </DropdownItem>
              </Dropdown>
            </div>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-h-screen p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
