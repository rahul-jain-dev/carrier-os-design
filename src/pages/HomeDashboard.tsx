import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/states/EmptyState';
import { applicationsData } from '../data/applications';
import { activityData } from '../data/activity';
import { profileData } from '../data/profile';
import {
  FileText,
  Upload,
  Search,
  Plus,
  Briefcase,
  Calendar,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

type DemoState = 'first-time' | 'incomplete' | 'returning' | 'active-seeker';

export function HomeDashboard() {
  const [demoState, setDemoState] = useState<DemoState>('active-seeker');

  const statusCounts = {
    saved: applicationsData.filter((a) => a.status === 'Saved').length,
    applied: applicationsData.filter((a) => a.status === 'Applied').length,
    assessment: applicationsData.filter((a) => a.status === 'Assessment').length,
    interview: applicationsData.filter((a) => a.status === 'Interview').length,
    offer: applicationsData.filter((a) => a.status === 'Offer').length,
    rejected: applicationsData.filter((a) => a.status === 'Rejected').length,
    withdrawn: applicationsData.filter((a) => a.status === 'Withdrawn').length,
  };

  const upcomingInterviews = applicationsData
    .flatMap((app) =>
      app.rounds
        .filter((r) => r.status === 'scheduled')
        .map((r) => ({
          ...r,
          company: app.company,
          role: app.role,
        }))
    )
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 3);

  const upcomingDeadlines = applicationsData
    .filter((a) => a.deadline || a.assessmentDate)
    .map((a) => ({
      id: a.id,
      company: a.company,
      role: a.role,
      date: a.deadline || a.assessmentDate,
      type: a.deadline ? 'Application deadline' : 'Assessment due',
    }))
    .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime())
    .slice(0, 3);

  const recentApplications = applicationsData
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
    .slice(0, 4);

  const recentActivity = activityData.slice(0, 5);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7) return `In ${diffDays} days`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const renderFirstTime = () => (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-3">Welcome to your Career OS</h1>
        <p className="text-lg text-[var(--color-ink-muted)]">
          Get started by completing these essential steps
        </p>
      </div>

      <Card className="mb-8">
        <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-6">Getting started checklist</h2>
        <div className="space-y-4">
          {[
            { label: 'Complete your profile', done: false, route: '/app/my-career' },
            { label: 'Create your first resume', done: false, route: '/app/resumes' },
            { label: 'Analyze a job description', done: false, route: '/app/analysis' },
            { label: 'Track your first application', done: false, route: '/app/applications' },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 border border-[var(--color-border)]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                    item.done ? 'bg-[var(--color-match)] border-[var(--color-match)]' : 'border-[var(--color-border)]'
                  }`}
                >
                  {item.done && <CheckCircle2 size={14} className="text-white" />}
                </div>
                <span className="text-[var(--color-ink)]">{item.label}</span>
              </div>
              <Link to={item.route}>
                <Button size="sm" variant="ghost">
                  Start
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-4">Quick actions</h3>
          <div className="space-y-2">
            <Link to="/app/my-career" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <Plus size={18} className="mr-2" />
                Import career info
              </Button>
            </Link>
            <Link to="/app/resumes" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <FileText size={18} className="mr-2" />
                Create resume
              </Button>
            </Link>
            <Link to="/app/analysis" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <Search size={18} className="mr-2" />
                Analyze job
              </Button>
            </Link>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-4">Learn the basics</h3>
          <div className="space-y-3 text-sm">
            <p className="text-[var(--color-ink-muted)]">
              Your Career OS helps you organize job applications, tailor resumes, and track interview progress.
            </p>
            <Link to="/app/help" className="text-[var(--color-primary)] hover:underline inline-flex items-center">
              View full guide <ArrowRight size={14} className="ml-1" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderIncomplete = () => (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-3">Complete your profile</h1>
        <p className="text-lg text-[var(--color-ink-muted)]">
          Add more information to unlock the full power of your Career OS
        </p>
      </div>

      <Card className="mb-8 border-[var(--color-secondary)]">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-2">Your profile needs attention</h2>
            <p className="text-[var(--color-ink-muted)] mb-4">3 of 6 sections added. Complete your profile to get better job matches.</p>
            <Link to="/app/my-career">
              <Button>Complete profile</Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <div className="text-2xl font-semibold text-[var(--color-ink)] mb-1">3</div>
            <div className="text-sm text-[var(--color-ink-muted)]">Sections complete</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-semibold text-[var(--color-ink)] mb-1">1</div>
            <div className="text-sm text-[var(--color-ink-muted)]">Resume created</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-semibold text-[var(--color-ink)] mb-1">0</div>
            <div className="text-sm text-[var(--color-ink-muted)]">Applications tracked</div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderReturning = () => (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-3">
          Welcome back, {profileData.personalInfo.preferredName || profileData.personalInfo.fullName.split(' ')[0]}
        </h1>
        <p className="text-lg text-[var(--color-ink-muted)]">Ready to continue your job search?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-4">Quick actions</h3>
          <div className="space-y-2">
            <Link to="/app/resumes" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <FileText size={18} className="mr-2" />
                Create new resume
              </Button>
            </Link>
            <Link to="/app/resumes" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <Upload size={18} className="mr-2" />
                Upload resume
              </Button>
            </Link>
            <Link to="/app/analysis" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <Search size={18} className="mr-2" />
                Analyze job description
              </Button>
            </Link>
            <Link to="/app/applications" className="block">
              <Button variant="ghost" className="w-full justify-start">
                <Plus size={18} className="mr-2" />
                Add application
              </Button>
            </Link>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-4">Recent activity</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.slice(0, 3).map((activity) => (
                <div key={activity.id} className="text-sm">
                  <p className="text-[var(--color-ink)] font-medium">{activity.title}</p>
                  <p className="text-[var(--color-ink-muted)] text-xs">
                    {new Date(activity.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="Your activity will appear here" />
          )}
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[var(--color-ink)]">Recent applications</h2>
          <Link to="/app/applications">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </div>
        {recentApplications.length > 0 ? (
          <div className="space-y-4">
            {recentApplications.slice(0, 3).map((app) => (
              <Link
                key={app.id}
                to={`/app/applications/${app.id}`}
                className="block border border-[var(--color-border)] p-4 hover:border-[var(--color-primary)] transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-[var(--color-ink)] mb-1">{app.company}</h3>
                    <p className="text-sm text-[var(--color-ink-muted)] truncate">{app.role}</p>
                  </div>
                  <StatusBadge status={app.status.toLowerCase() as any} />
                </div>
                <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)] font-mono">
                  <span>{app.location}</span>
                  <span>·</span>
                  <span>
                    Updated{' '}
                    {new Date(app.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No applications yet"
            description="Start tracking your job applications"
            action={
              <Link to="/app/applications">
                <Button>Add application</Button>
              </Link>
            }
          />
        )}
      </Card>
    </div>
  );

  const renderActiveSeeker = () => (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-2">
            Welcome back, {profileData.personalInfo.preferredName || profileData.personalInfo.fullName.split(' ')[0]}
          </h1>
          <p className="text-lg text-[var(--color-ink-muted)]">Track your job search progress</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-4">Quick actions</h3>
          <div className="space-y-2">
            <Link to="/app/resumes" className="block">
              <Button variant="ghost" size="sm" className="w-full justify-start">
                <FileText size={16} className="mr-2" />
                Create resume
              </Button>
            </Link>
            <Link to="/app/resumes" className="block">
              <Button variant="ghost" size="sm" className="w-full justify-start">
                <Upload size={16} className="mr-2" />
                Upload resume
              </Button>
            </Link>
            <Link to="/app/analysis" className="block">
              <Button variant="ghost" size="sm" className="w-full justify-start">
                <Search size={16} className="mr-2" />
                Analyze job
              </Button>
            </Link>
            <Link to="/app/my-career" className="block">
              <Button variant="ghost" size="sm" className="w-full justify-start">
                <Plus size={16} className="mr-2" />
                Import career info
              </Button>
            </Link>
            <Link to="/app/applications" className="block">
              <Button variant="ghost" size="sm" className="w-full justify-start">
                <Briefcase size={16} className="mr-2" />
                Add application
              </Button>
            </Link>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Briefcase size={18} className="text-[var(--color-ink-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Application status</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Saved</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.saved}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Applied</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.applied}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Assessment</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.assessment}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Interview</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.interview}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Offer</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.offer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Rejected</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.rejected}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Withdrawn</span>
              <span className="font-mono text-[var(--color-ink)]">{statusCounts.withdrawn}</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-[var(--color-ink-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Upcoming interviews</h3>
          </div>
          {upcomingInterviews.length > 0 ? (
            <div className="space-y-3">
              {upcomingInterviews.map((interview) => (
                <div key={interview.id} className="text-sm">
                  <p className="text-[var(--color-ink)] font-medium">{interview.company}</p>
                  <p className="text-[var(--color-ink-muted)] text-xs">
                    {formatDate(interview.scheduledAt)} at {formatTime(interview.scheduledAt)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">No upcoming interviews</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={18} className="text-[var(--color-ink-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">Upcoming deadlines</h3>
          </div>
          {upcomingDeadlines.length > 0 ? (
            <div className="space-y-3">
              {upcomingDeadlines.map((deadline) => (
                <div key={deadline.id} className="text-sm">
                  <p className="text-[var(--color-ink)] font-medium">{deadline.company}</p>
                  <p className="text-[var(--color-ink-muted)] text-xs">
                    {deadline.type} · {formatDate(deadline.date!)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)]">No upcoming deadlines</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-[var(--color-ink)]">Recent applications</h2>
            <Link to="/app/applications">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </div>
          {recentApplications.length > 0 ? (
            <div className="space-y-4">
              {recentApplications.map((app) => (
                <Link
                  key={app.id}
                  to={`/app/applications/${app.id}`}
                  className="block border border-[var(--color-border)] p-4 hover:border-[var(--color-primary)] transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-[var(--color-ink)] mb-1">{app.company}</h3>
                      <p className="text-sm text-[var(--color-ink-muted)] truncate">{app.role}</p>
                    </div>
                    <StatusBadge status={app.status.toLowerCase() as any} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[var(--color-ink-muted)] font-mono">
                    <span>{app.location}</span>
                    <span>·</span>
                    <span>
                      Updated{' '}
                      {new Date(app.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No applications yet"
              description="Start tracking your job applications"
              action={
                <Link to="/app/applications">
                  <Button>Add application</Button>
                </Link>
              }
            />
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-[var(--color-ink)]">Recent activity</h2>
          </div>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="border-l-2 border-[var(--color-border)] pl-4">
                  <p className="text-sm font-medium text-[var(--color-ink)] mb-1">{activity.title}</p>
                  <p className="text-sm text-[var(--color-ink-muted)] mb-2">{activity.description}</p>
                  <p className="text-xs text-[var(--color-ink-muted)] font-mono">
                    {new Date(activity.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="Your activity will appear here" />
          )}
        </Card>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-center gap-2">
        <span className="text-xs text-[var(--color-ink-muted)] font-mono">Demo state:</span>
        {(['first-time', 'incomplete', 'returning', 'active-seeker'] as const).map((state) => (
          <button
            key={state}
            onClick={() => setDemoState(state)}
            className={`text-xs px-2 py-1 border ${
              demoState === state
                ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:border-[var(--color-primary)]'
            }`}
          >
            {state}
          </button>
        ))}
      </div>

      {demoState === 'first-time' && renderFirstTime()}
      {demoState === 'incomplete' && renderIncomplete()}
      {demoState === 'returning' && renderReturning()}
      {demoState === 'active-seeker' && renderActiveSeeker()}
    </div>
  );
}
