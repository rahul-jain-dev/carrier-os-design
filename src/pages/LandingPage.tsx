import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  CheckCircle,
  FileText,
  Target,
  Briefcase,
  User,
  Search,
  Edit,
  Eye,
  ArrowRight,
  Shield,
  Lock,
  Download,
  UserCheck,
  GraduationCap,
  Building2,
  Lightbulb
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { applicationsData } from '../data/applications';
import { templatesData } from '../data/templates';

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState(0);

  // Sample data for mini-preview
  const previewApps = applicationsData.slice(0, 4);

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur border-b border-[var(--color-border)]">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="font-heading font-semibold text-[var(--color-ink)]">Personal Job Assistant</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-sm text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]">How it works</a>
            <a href="#capabilities" className="text-sm text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]">Capabilities</a>
            <a href="#templates" className="text-sm text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]">Templates</a>
            <a href="#faq" className="text-sm text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]">FAQ</a>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/auth">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/auth">
              <Button variant="primary" size="sm">Get started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="text-5xl lg:text-6xl font-heading font-bold text-[var(--color-ink)] leading-tight mb-6">
              Your Personal Career Operating System
            </h1>
            <p className="text-xl text-[var(--color-ink-secondary)] mb-8 leading-relaxed">
              Build tailored resumes, analyze job descriptions with evidence-backed insights,
              and track every application with clarity and control. No fake scores. No auto-submissions.
              Every change is yours to approve.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/auth">
                <Button variant="primary" size="lg">
                  Get started
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="ghost" size="lg">See how it works</Button>
              </a>
            </div>
          </div>

          {/* Interactive Mini Preview */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6">
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-[var(--color-ink)] mb-4">Application Pipeline</h3>
              <div className="space-y-3">
                {previewApps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 bg-[var(--color-subtle)] border border-[var(--color-border)]">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[var(--color-ink)] truncate">{app.company}</div>
                      <div className="text-xs text-[var(--color-ink-muted)] truncate">{app.role}</div>
                    </div>
                    <StatusBadge status={app.status.toLowerCase() as any} />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--color-border)]">
              <h3 className="text-sm font-semibold text-[var(--color-ink)] mb-4">AI Tailoring Suggestion</h3>
              <div className="space-y-4">
                <div className="p-3 bg-[var(--color-subtle)]">
                  <div className="text-xs font-mono text-[var(--color-ink-muted)] mb-2">ORIGINAL</div>
                  <p className="text-sm text-[var(--color-ink-secondary)]">
                    Built webhook processing system handling daily events
                  </p>
                </div>
                <div className="p-3 border-2 border-[var(--color-match)]">
                  <div className="text-xs font-mono text-[var(--color-match)] mb-2">PROPOSED</div>
                  <p className="text-sm text-[var(--color-ink)]">
                    Built an idempotent carrier webhook ingestion worker in Node.js processing 95K daily status events
                  </p>
                  <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
                    <div className="text-xs text-[var(--color-ink-muted)] mb-2">
                      <strong>Why:</strong> JD requires &quot;event-driven architecture&quot; and &quot;high-volume data processing&quot;
                    </div>
                    <div className="text-xs text-[var(--color-ink-muted)] mb-2">
                      <strong>Evidence:</strong> Built idempotent carrier webhook ingestion worker in Node.js and Redis Streams processing 95K daily status events
                    </div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 text-xs bg-[var(--color-match)] text-white">Accept</button>
                      <button className="px-3 py-1 text-xs border border-[var(--color-border)] text-[var(--color-ink)]">Reject</button>
                      <button className="px-3 py-1 text-xs border border-[var(--color-border)] text-[var(--color-ink)]">Edit</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-[var(--color-surface)] border-y border-[var(--color-border)] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">How it works</h2>
            <p className="text-lg text-[var(--color-ink-secondary)] max-w-2xl mx-auto">
              A connected workflow that keeps you in control from profile to offer
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-primary)] flex items-center justify-center text-white">
                <User size={28} />
              </div>
              <div className="font-mono text-xs text-[var(--color-ink-muted)] mb-2">STEP 1</div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">Build Your Profile</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Import or write your experience, projects, skills, and education once
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-primary)] flex items-center justify-center text-white">
                <Search size={28} />
              </div>
              <div className="font-mono text-xs text-[var(--color-ink-muted)] mb-2">STEP 2</div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">Analyze Job Descriptions</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Paste a JD and get Match vs Gap analysis backed by real evidence from your profile
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-primary)] flex items-center justify-center text-white">
                <Edit size={28} />
              </div>
              <div className="font-mono text-xs text-[var(--color-ink-muted)] mb-2">STEP 3</div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">Tailor Your Resume</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Accept, reject, or edit every AI suggestion. Pick a template. Export a searchable PDF
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-primary)] flex items-center justify-center text-white">
                <Briefcase size={28} />
              </div>
              <div className="font-mono text-xs text-[var(--color-ink-muted)] mb-2">STEP 4</div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">Track Applications</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Save deadlines, interview rounds, and reflections in one organized workspace
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">Core capabilities</h2>
          <p className="text-lg text-[var(--color-ink-secondary)] max-w-2xl mx-auto">
            Everything you need to run a professional job search, no clutter
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)] flex items-center justify-center text-white flex-shrink-0">
                <UserCheck size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[var(--color-ink)] mb-3">My Career</h3>
                <p className="text-[var(--color-ink-secondary)] mb-4">
                  Your single source of truth: experiences, projects, education, certifications, and skills.
                  Build from scratch or import from a resume. Update once, reuse everywhere.
                </p>
                <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>Structured fields with metrics and tech stacks</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>Repeatable bullet variants for different roles</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)] flex items-center justify-center text-white flex-shrink-0">
                <FileText size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[var(--color-ink)] mb-3">Resumes</h3>
                <p className="text-[var(--color-ink-secondary)] mb-4">
                  Create unlimited tailored versions from your profile. Update your career profile once;
                  resumes only change when you choose to import updates.
                </p>
                <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>6 professional templates with clean single-column layouts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>Export a searchable PDF with one click</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)] flex items-center justify-center text-white flex-shrink-0">
                <Target size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[var(--color-ink)] mb-3">Job Analysis</h3>
                <p className="text-[var(--color-ink-secondary)] mb-4">
                  Paste a job description and get instant Match vs Gap analysis. No fabricated scores—only
                  evidence-backed insights tied to your actual experience.
                </p>
                <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>Requirements mapped to your bullets and projects</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>AI tailoring suggestions with accept/reject controls</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[var(--color-primary)] flex items-center justify-center text-white flex-shrink-0">
                <Briefcase size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[var(--color-ink)] mb-3">Applications</h3>
                <p className="text-[var(--color-ink-secondary)] mb-4">
                  Track every application from Saved to Offer. Log interview rounds, deadlines,
                  and post-interview reflections in a clean, searchable workspace.
                </p>
                <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>7 application statuses with timeline history</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                    <span>Interview prep notes and outcome tracking</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Resume Templates Showcase */}
      <section id="templates" className="bg-[var(--color-surface)] border-y border-[var(--color-border)] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">Professional resume templates</h2>
            <p className="text-lg text-[var(--color-ink-secondary)] max-w-2xl mx-auto">
              Clean single-column layouts designed for software engineering and technical roles
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {templatesData.filter(t => t.status === 'active').map((template, idx) => (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(idx)}
                className={`text-left p-6 border-2 transition-all ${
                  selectedTemplate === idx
                    ? 'border-[var(--color-primary)] bg-[var(--color-surface)]'
                    : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-ink-muted)]'
                }`}
              >
                {/* Mini CSS Preview */}
                <div className="mb-4 h-48 bg-white border border-[var(--color-border)] p-4 overflow-hidden">
                  {template.id === 'tpl-engineering-classic' && (
                    <>
                      <div className="h-3 w-24 mb-3 bg-[var(--color-primary)]" />
                      <div className="space-y-2">
                        <div className="h-2 bg-[var(--color-border)] w-full" />
                        <div className="h-2 bg-[var(--color-border)] w-5/6" />
                        <div className="h-1 bg-[var(--color-subtle)] w-full mt-3" />
                        <div className="h-2 bg-[var(--color-border)] w-full mt-2" />
                        <div className="h-2 bg-[var(--color-border)] w-4/5" />
                      </div>
                    </>
                  )}
                  {template.id === 'tpl-modern-two-column' && (
                    <div className="flex gap-2 h-full">
                      <div className="w-1/3 space-y-2">
                        <div className="h-2 w-full bg-[var(--color-border)]" />
                        <div className="h-1 w-3/4 bg-[var(--color-subtle)]" />
                        <div className="h-2 w-full bg-[var(--color-border)] mt-3" />
                        <div className="h-1 w-3/4 bg-[var(--color-subtle)]" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-2 w-full bg-[var(--color-border)]" />
                        <div className="h-2 w-5/6 bg-[var(--color-border)]" />
                        <div className="h-1 bg-[var(--color-subtle)] w-full mt-2" />
                        <div className="h-2 w-full bg-[var(--color-border)] mt-2" />
                      </div>
                    </div>
                  )}
                  {template.id === 'tpl-technical-professional' && (
                    <>
                      <div className="h-2 w-20 mb-2 bg-[var(--color-secondary)]" />
                      <div className="space-y-1">
                        <div className="h-1 bg-[var(--color-border)] w-full" />
                        <div className="h-1 bg-[var(--color-border)] w-5/6" />
                        <div className="h-1 bg-[var(--color-border)] w-4/5" />
                        <div className="h-px bg-[var(--color-subtle)] w-full mt-2" />
                        <div className="h-1 bg-[var(--color-border)] w-full mt-1" />
                        <div className="h-1 bg-[var(--color-border)] w-3/4" />
                        <div className="h-px bg-[var(--color-subtle)] w-full mt-2" />
                        <div className="h-1 bg-[var(--color-border)] w-full mt-1" />
                      </div>
                    </>
                  )}
                  {template.id === 'tpl-corporate-classic' && (
                    <>
                      <div className="h-4 w-28 mb-3" style={{ backgroundColor: template.accentColor, fontFamily: 'serif' }} />
                      <div className="space-y-2">
                        <div className="h-2 bg-[var(--color-border)] w-full" />
                        <div className="h-2 bg-[var(--color-border)] w-5/6" />
                        <div className="h-2 bg-[var(--color-subtle)] w-full mt-3" />
                        <div className="h-2 bg-[var(--color-border)] w-full mt-2" />
                        <div className="h-2 bg-[var(--color-border)] w-4/5" />
                      </div>
                    </>
                  )}
                  {template.id === 'tpl-minimal-swiss' && (
                    <>
                      <div className="h-3 w-20 mb-3 border-b-2 border-black" />
                      <div className="space-y-3">
                        <div className="h-2 bg-[var(--color-border)] w-full" />
                        <div className="h-2 bg-[var(--color-border)] w-5/6" />
                        <div className="h-px bg-black w-full mt-4" />
                        <div className="h-2 bg-[var(--color-border)] w-full" />
                        <div className="h-2 bg-[var(--color-border)] w-4/5" />
                      </div>
                    </>
                  )}
                  {template.id === 'tpl-compact-academic' && (
                    <>
                      <div className="h-2 w-24 mb-2" style={{ backgroundColor: template.accentColor }} />
                      <div className="space-y-1">
                        <div className="h-1 bg-[var(--color-border)] w-full" />
                        <div className="h-1 bg-[var(--color-border)] w-5/6" />
                        <div className="h-px bg-[var(--color-subtle)] w-full mt-2" />
                        <div className="h-1 bg-[var(--color-border)] w-full mt-1" />
                        <div className="h-1 bg-[var(--color-border)] w-4/5" />
                        <div className="h-px bg-[var(--color-subtle)] w-full mt-2" />
                        <div className="h-1 bg-[var(--color-border)] w-full mt-1" />
                        <div className="h-1 bg-[var(--color-border)] w-3/4" />
                      </div>
                    </>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">{template.name}</h3>
                <p className="text-sm text-[var(--color-ink-secondary)] mb-3">{template.description}</p>
                <div className="text-xs font-mono text-[var(--color-ink-muted)]">{template.category}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Split */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">Built for every career stage</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <div className="mb-4">
              <GraduationCap size={32} className="text-[var(--color-secondary)]" />
            </div>
            <h3 className="text-2xl font-semibold text-[var(--color-ink)] mb-4">Students & Fresh Grads</h3>
            <ul className="space-y-3 text-[var(--color-ink-secondary)]">
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Showcase coursework, hackathons, and academic projects with structure</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Tailor resumes for internships and new grad roles without repetitive rewriting</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Learn what hiring managers look for with evidence-backed job analysis</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Track recruiting timelines and interview prep in one clean workspace</span>
              </li>
            </ul>
          </Card>

          <Card>
            <div className="mb-4">
              <Building2 size={32} className="text-[var(--color-secondary)]" />
            </div>
            <h3 className="text-2xl font-semibold text-[var(--color-ink)] mb-4">Early & Mid-Career Professionals</h3>
            <ul className="space-y-3 text-[var(--color-ink-secondary)]">
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Maintain one career source of truth and generate role-specific resumes instantly</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Quickly assess role fit with Match vs Gap before investing application time</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Manage multiple parallel pipelines with status tracking and deadline reminders</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle size={20} className="text-[var(--color-match)] flex-shrink-0 mt-0.5" />
                <span>Log interview reflections to refine your pitch across rounds and companies</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* Privacy & Control */}
      <section className="bg-[var(--color-subtle)] border-y border-[var(--color-border)] py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <Shield size={48} className="mx-auto mb-4 text-[var(--color-primary)]" />
            <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">Your data. Your control.</h2>
            <p className="text-lg text-[var(--color-ink-secondary)]">
              We build tools, not auto-pilots. You approve every change.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center">
              <Eye size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">Nothing auto-applies</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                The app never submits applications on your behalf. You review, you decide, you send.
              </p>
            </div>

            <div className="text-center">
              <Lightbulb size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">No fabricated data</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                AI suggestions pull only from your real experience. No invented skills or fake metrics.
              </p>
            </div>

            <div className="text-center">
              <CheckCircle size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">You approve every change</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Every AI edit shows Original vs Proposed with a reason. Accept, reject, or edit inline.
              </p>
            </div>

            <div className="text-center">
              <Lock size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">Original files never modified</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Upload your resume for import—it stays intact. All edits happen in new versions.
              </p>
            </div>

            <div className="text-center">
              <Download size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">You control your data</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Export or delete your profile, resumes, and application history anytime.
              </p>
            </div>

            <div className="text-center">
              <Shield size={32} className="mx-auto mb-3 text-[var(--color-primary)]" />
              <h3 className="font-semibold text-[var(--color-ink)] mb-2">Privacy-first architecture</h3>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Your data stays private and secure throughout your job search.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-heading font-bold text-[var(--color-ink)] mb-4">Frequently asked questions</h2>
        </div>

        <div className="space-y-4">
          {[
            {
              q: 'Is Personal Job Assistant free?',
              a: 'Yes, we offer a free tier with unlimited profiles, resumes, and application tracking. AI-powered job analysis and tailoring suggestions are available with usage limits on the free plan and unlimited on paid plans.',
            },
            {
              q: 'Will the AI rewrite my entire resume automatically?',
              a: 'No. AI suggests improvements one bullet at a time, always showing you the original vs proposed change with reasoning. You accept, reject, or edit each suggestion. Nothing changes without your approval.',
            },
            {
              q: 'Are the resume templates readable by applicant tracking systems?',
              a: 'Yes. All active templates use clean single-column layouts, semantic headings, and plain text formatting. We avoid tables, text boxes, and complex graphics that confuse parsers.',
            },
            {
              q: 'Can I import my existing resume?',
              a: 'Yes. You can upload a PDF or DOCX resume for parsing. Imported content goes into your profile as editable structured fields—you review and refine before generating new resumes.',
            },
            {
              q: 'Does the app auto-submit applications to companies?',
              a: "Absolutely not. Personal Job Assistant never submits applications on your behalf. You export your tailored resume, then apply through the company's own portal or process. You stay in full control.",
            },
            {
              q: 'What does "Match vs Gap" mean in Job Analysis?',
              a: "Match highlights requirements from the job description that your profile already covers, with evidence from your bullets and projects. Gap shows requirements you don't yet have documented. No fake scores—just evidence-backed insights.",
            },
          ].map((faq, idx) => (
            <div key={idx} className="border border-[var(--color-border)] bg-[var(--color-surface)]">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-[var(--color-subtle)] transition-colors"
              >
                <h3 className="text-lg font-semibold text-[var(--color-ink)] pr-4">{faq.q}</h3>
                {openFaq === idx ? (
                  <ChevronDown size={20} className="text-[var(--color-ink-muted)] flex-shrink-0" />
                ) : (
                  <ChevronRight size={20} className="text-[var(--color-ink-muted)] flex-shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-6 text-[var(--color-ink-secondary)] leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[var(--color-primary)] text-white py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-heading font-bold mb-4">Ready to take control of your job search?</h2>
          <p className="text-lg mb-8 opacity-90">
            Start building your career operating system today.
          </p>
          <Link to="/auth">
            <Button variant="secondary" size="lg">
              Get started
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--color-surface)] border-t border-[var(--color-border)] py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-xs">
                  P
                </div>
                <span className="font-heading font-semibold text-[var(--color-ink)]">Personal Job Assistant</span>
              </div>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Your Personal Career Operating System
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                <li><a href="#capabilities" className="hover:text-[var(--color-ink)]">Capabilities</a></li>
                <li><a href="#templates" className="hover:text-[var(--color-ink)]">Templates</a></li>
                <li><a href="#faq" className="hover:text-[var(--color-ink)]">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                <li><a href="#" className="hover:text-[var(--color-ink)]">About</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)]">Terms of Service</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-[var(--color-ink-secondary)]">
                <li><Link to="/app/help" className="hover:text-[var(--color-ink)]">Help & Feedback</Link></li>
                <li><a href="#" className="hover:text-[var(--color-ink)]">Contact</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--color-border)] text-center text-sm text-[var(--color-ink-muted)]">
            <p>&copy; 2026 Personal Job Assistant. Built with care for job seekers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
