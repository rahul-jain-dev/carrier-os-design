import type { QualificationCheck, WorkMode } from '../types'

export interface StructuredJobExtraction {
  jobTitle: string
  company: string
  location: string
  workMode: WorkMode
  experienceRange: string | null
  educationRequirement: string | null
  salaryRange: string | null
  visaSponsorship: string | null
  applicationDeadline: string | null
  teamName: string | null
  techStack: string[]
  requiredSkills?: string[]
  preferredSkills?: string[]
  coreResponsibilities: string[]
}

export interface MatchGapItem {
  id: string
  requirement: string
  status: 'matched' | 'partial' | 'gap'
  skillId?: string
  evidenceIds: string[]
  evidenceSummary: string
}

export interface TailoringSuggestion {
  id: string
  section: 'Summary' | 'Experience' | 'Projects' | 'Skills'
  targetId: string
  original: string
  proposed: string
  reason: string
  evidenceId: string
}

export interface JobAnalysisReport {
  id: string
  jobTitle: string
  company: string
  location: string
  workMode: WorkMode
  jobUrl: string
  analyzedAt: string
  recommendedResumeId: string
  linkedApplicationId?: string
  rawDescription: string
  structuredExtraction: StructuredJobExtraction
  requiredQualifications: QualificationCheck[]
  preferredQualifications: QualificationCheck[]
  matchAndGapItems: MatchGapItem[]
  tailoringSuggestions: TailoringSuggestion[]
}

export const sampleJobAnalysis: JobAnalysisReport = {
  id: 'analysis-linear-fe-2026',
  jobTitle: 'Software Engineer, Web Platform',
  company: 'VerveOps',
  location: 'Seattle, WA',
  workMode: 'hybrid',
  jobUrl: 'https://jobs.example.com/verveops/swe-web-platform',
  analyzedAt: '2026-12-09T14:15:00Z',
  recommendedResumeId: 'resume-frontend-focused',
  linkedApplicationId: 'app-2',
  rawDescription: `Software Engineer, Web Platform — VerveOps (Seattle, WA · Hybrid)

About the Team
The Web Platform team builds the core browser workspace used by engineering teams to inspect service traces, configure alert rules, and triage production incidents.

What You Will Do
- Build responsive, keyboard-accessible React and TypeScript interfaces for high-density data tables and trace timelines.
- Partner with backend engineers to design clean REST and WebSocket contracts backed by Node.js and PostgreSQL.
- Improve frontend performance, virtualized rendering, and end-to-end test reliability with Playwright.
- Participate in code reviews, architecture discussions, and incremental design system improvements.

Requirements
- 1+ years of production software engineering experience with TypeScript and React.
- Experience with Node.js, relational databases (PostgreSQL preferred), and automated browser testing.
- Strong attention to web accessibility (WCAG 2.1 AA) and UI responsiveness.

Nice to Have
- Experience with Canvas/SVG data visualization or distributed tracing tools.
- Familiarity with Redis or real-time WebSocket state synchronization.`,
  structuredExtraction: {
    jobTitle: 'Software Engineer, Web Platform',
    company: 'VerveOps',
    location: 'Seattle, WA',
    workMode: 'hybrid',
    experienceRange: '1+ years of production software engineering experience',
    educationRequirement: null,
    salaryRange: null,
    visaSponsorship: null,
    applicationDeadline: null,
    teamName: 'Web Platform',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'Relational databases', 'Automated browser testing', 'WCAG 2.1 AA'],
    preferredSkills: ['PostgreSQL', 'Canvas', 'SVG', 'Distributed tracing', 'Redis', 'WebSocket'],
    techStack: [
      'TypeScript',
      'React',
      'Node.js',
      'PostgreSQL',
      'Playwright',
      'REST APIs',
      'WebSockets',
      'Redis',
    ],
    coreResponsibilities: [
      'Build responsive, keyboard-accessible React and TypeScript interfaces for high-density data tables and trace timelines.',
      'Partner with backend engineers to design clean REST and WebSocket contracts backed by Node.js and PostgreSQL.',
      'Improve frontend performance, virtualized rendering, and end-to-end test reliability with Playwright.',
      'Participate in code reviews, architecture discussions, and incremental design system improvements.',
    ],
  },
  requiredQualifications: [
    {
      id: 'req-1',
      text: '1+ years of production software engineering experience with TypeScript and React',
      met: true,
      evidenceId: 'exp-ft-northstar',
    },
    {
      id: 'req-2',
      text: 'Experience with Node.js, relational databases (PostgreSQL preferred), and automated browser testing',
      met: true,
      evidenceId: 'exp-ft-northstar',
    },
    {
      id: 'req-3',
      text: 'Strong attention to web accessibility (WCAG 2.1 AA) and UI responsiveness',
      met: true,
      evidenceId: 'proj-accessaudit',
    },
  ],
  preferredQualifications: [
    {
      id: 'pref-1',
      text: 'Experience with Canvas/SVG data visualization or distributed tracing tools',
      met: true,
      evidenceId: 'proj-tracepulse',
    },
    {
      id: 'pref-2',
      text: 'Familiarity with Redis or real-time WebSocket state synchronization',
      met: true,
      evidenceId: 'proj-shiftsync',
    },
  ],
  matchAndGapItems: [
    {
      id: 'mg-1',
      requirement: 'High-density React + TypeScript UI & virtualized rendering',
      status: 'matched',
      skillId: 'skill-react',
      evidenceIds: ['exp-ft-northstar', 'exp-intern-cloudscale'],
      evidenceSummary:
        'Virtualized 2,000-stop shipment timeline at Northstar Freight Tech, cutting interaction latency from 420ms to 65ms.',
    },
    {
      id: 'mg-2',
      requirement: 'Keyboard accessibility (WCAG 2.1 AA) & Playwright E2E testing',
      status: 'matched',
      skillId: 'skill-accessibility',
      evidenceIds: ['exp-ft-northstar', 'proj-accessaudit'],
      evidenceSummary:
        'Eliminated 14 WCAG 2.1 AA regressions, raised Playwright coverage to 86%, and built AccessAudit CLI.',
    },
    {
      id: 'mg-3',
      requirement: 'Trace timeline visualization & WebSocket state sync',
      status: 'matched',
      skillId: 'skill-websockets',
      evidenceIds: ['proj-tracepulse', 'proj-shiftsync'],
      evidenceSummary:
        'Built zero-dependency Canvas trace waterfall in TracePulse and Redis Pub/Sub WebSocket sync in ShiftSync.',
    },
    {
      id: 'mg-4',
      requirement: 'Formal design system token governance at scale',
      status: 'partial',
      skillId: 'skill-tailwind',
      evidenceIds: ['exp-intern-cloudscale'],
      evidenceSummary:
        'Standardized filter bar and keyboard shortcuts across 4 dashboards, but has not owned a multi-package token library.',
    },
  ],
  tailoringSuggestions: [
    {
      id: 'sug-1',
      section: 'Summary',
      targetId: 'resume-frontend-focused',
      original:
        'Frontend engineer building fast, accessible React and TypeScript applications. Reduced shipment timeline latency from 420ms to 65ms via virtualization and built zero-dependency Canvas trace visualizations.',
      proposed:
        'Web Platform & Frontend Engineer (TypeScript, React, Node.js, PostgreSQL) with 1.5 years of production experience building virtualized high-density timelines, WCAG 2.1 AA accessible workflows, and Canvas trace visualizers.',
      reason:
        'Mirrors the JD title ("Web Platform") and surfaces Node.js/PostgreSQL alongside React + Canvas tracing in the first two lines.',
      evidenceId: 'exp-ft-northstar',
    },
    {
      id: 'sug-2',
      section: 'Projects',
      targetId: 'proj-tracepulse',
      original:
        'Designed a zoomable span waterfall and critical-path highlighter in React + TypeScript with zero third-party charting dependencies.',
      proposed:
        'Designed a zoomable Canvas/React distributed trace waterfall and critical-path highlighter in TypeScript with zero third-party charting dependencies.',
      reason:
        'Explicitly names Canvas and distributed trace visualization, which are listed under Nice to Have in the JD.',
      evidenceId: 'proj-tracepulse',
    },
  ],
}

export const jobAnalysesData: JobAnalysisReport[] = [sampleJobAnalysis]
