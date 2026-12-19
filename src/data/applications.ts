import type { Application, ApplicationStatus } from '../types'

export interface ApplicationStatusEvent {
  status: ApplicationStatus
  date: string
  note?: string
}

export type SavedApplicationAnalysis = import('../components/analysis/extraction').Analysis & {
  findings: import('../components/analysis/comparison').Findings
}

export interface AssessmentEntry {
  id: string
  name: string
  platform: string
  date: string
  dueDate: string
  result: string
  notes: string
}

export type JournalSection = 'thoughts' | 'wentWell' | 'wentWrong' | 'questions' | 'assessment' |
  'feedback' | 'improve' | 'preparation' | 'actions'

export interface JournalEntry {
  id: string
  section: JournalSection
  date: string
  text: string
  done?: boolean
}

export interface TrackedApplication extends Application {
  analysis?: SavedApplicationAnalysis
  analysisHistory?: SavedApplicationAnalysis[]
  assessments?: AssessmentEntry[]
  journal?: JournalEntry[]
  statusHistory: ApplicationStatusEvent[]
  assessmentDate?: string
  deadline?: string
}

export const applicationsData: TrackedApplication[] = [
  {
    id: 'app-1',
    company: 'Stripe',
    role: 'Software Engineer, Dashboard Platform',
    location: 'Seattle, WA',
    workMode: 'hybrid',
    status: 'Interview',
    priority: 'high',
    source: 'Company Careers',
    jobUrl: 'https://jobs.example.com/stripe/dashboard-platform',
    salaryRange: '$152,000 – $178,000',
    resumeId: 'resume-master-swe',
    resumeVersionId: 'rv-master-2',
    appliedDate: '2026-11-18',
    lastUpdated: '2026-12-11T17:00:00Z',
    nextFollowUpDate: '2026-12-17',
    deadline: '2026-12-19',
    contactName: 'Hannah Cho',
    contactEmail: 'hannah.cho@example.com',
    notes: 'Recruiter confirmed technical loop focuses on TypeScript UI state, API pagination, and debugging.',
    statusHistory: [
      { status: 'Saved', date: '2026-11-16', note: 'Flagged TypeScript and React requirements for review.' },
      { status: 'Applied', date: '2026-11-18', note: 'Submitted Master SWE v2.' },
      { status: 'Assessment', date: '2026-11-24', note: 'Completed 60-min Bug Squash & API coding task.' },
      { status: 'Interview', date: '2026-12-03', note: 'Passed recruiter screen and technical phone.' },
    ],
    rounds: [
      {
        id: 'round-1-1',
        applicationId: 'app-1',
        roundNumber: 1,
        title: 'Recruiter Screen',
        type: 'Recruiter Screen',
        scheduledAt: '2026-12-03T18:00:00Z',
        durationMinutes: 30,
        interviewers: ['Hannah Cho'],
        status: 'completed',
        outcome: 'passed',
        prepNotes: 'Reviewed Northstar latency metrics and VergePay webhook internship.',
      },
      {
        id: 'round-1-2',
        applicationId: 'app-1',
        roundNumber: 2,
        title: 'Technical Phone — React & API Integration',
        type: 'Technical Phone',
        scheduledAt: '2026-12-10T19:00:00Z',
        durationMinutes: 60,
        interviewers: ['David Kim (Staff SWE)'],
        status: 'completed',
        outcome: 'passed',
        prepNotes: 'Practiced debounced search, AbortController cancellation, and cursor pagination.',
        questionsAsked: [
          'Build a paginated ledger table with filter chips and race-condition-safe fetching.',
        ],
      },
      {
        id: 'round-1-3',
        applicationId: 'app-1',
        roundNumber: 3,
        title: 'Virtual Onsite — Debugging & System Design',
        type: 'Final Loop',
        scheduledAt: '2026-12-18T17:30:00Z',
        durationMinutes: 180,
        status: 'scheduled',
        outcome: 'pending',
        prepNotes: 'Review idempotency keys, optimistic UI rollback, and PostgreSQL indexing.',
      },
    ],
    reflections: [
      {
        id: 'ref-1-1',
        applicationId: 'app-1',
        roundId: 'round-1-2',
        createdAt: '2026-12-10T20:30:00Z',
        mood: 'confident',
        wentWell: [
          'Handled stale-response cancellation cleanly with AbortController.',
          'Explained trade-offs between offset and cursor pagination.',
        ],
        toImprove: ['Write unit test edge cases earlier before running out of time.'],
        actionItems: ['Practice 2 timed debugging exercises before Dec 18 loop.'],
        notes: 'Interviewer seemed happy with component decomposition and clear communication.',
      },
    ],
  },
  {
    id: 'app-2',
    company: 'VerveOps',
    role: 'Software Engineer, Web Platform',
    location: 'Seattle, WA',
    workMode: 'hybrid',
    status: 'Assessment',
    priority: 'high',
    source: 'Referral (Alex Rivera)',
    jobUrl: 'https://jobs.example.com/verveops/swe-web-platform',
    salaryRange: '$145,000 – $165,000',
    resumeId: 'resume-frontend-focused',
    resumeVersionId: 'rv-fe-2',
    jobAnalysisId: 'analysis-linear-fe-2026',
    appliedDate: '2026-12-06',
    assessmentDate: '2026-12-16',
    deadline: '2026-12-17',
    lastUpdated: '2026-12-11T10:15:00Z',
    nextFollowUpDate: '2026-12-18',
    contactName: 'Priya Nair',
    contactEmail: 'priya.nair@example.com',
    notes: 'Take-home / timed trace-viewer assessment due Dec 17.',
    statusHistory: [
      { status: 'Saved', date: '2026-12-05', note: 'Ran Job Analysis; strong match on React + Canvas.' },
      { status: 'Applied', date: '2026-12-06', note: 'Submitted Frontend v2 via referral.' },
      { status: 'Assessment', date: '2026-12-11', note: 'Received HackerRank + UI trace exercise.' },
    ],
    rounds: [
      {
        id: 'round-2-1',
        applicationId: 'app-2',
        roundNumber: 1,
        title: 'Web Platform Take-Home Assessment',
        type: 'Online Assessment',
        scheduledAt: '2026-12-16T18:00:00Z',
        durationMinutes: 90,
        status: 'scheduled',
        outcome: 'pending',
        prepNotes: 'Focus on keyboard navigation, ARIA roles, and clean TypeScript types.',
      },
    ],
    reflections: [],
  },
  {
    id: 'app-3',
    company: 'Datadog',
    role: 'Software Engineer I — Logs & Observability UI',
    location: 'New York, NY',
    workMode: 'hybrid',
    status: 'Offer',
    priority: 'high',
    source: 'Recruiter Outreach',
    jobUrl: 'https://jobs.example.com/datadog/swe-logs-ui',
    salaryRange: '$158,000 base + equity',
    resumeId: 'resume-master-swe',
    resumeVersionId: 'rv-master-2',
    appliedDate: '2026-10-22',
    deadline: '2026-12-22',
    lastUpdated: '2026-12-12T15:00:00Z',
    nextFollowUpDate: '2026-12-19',
    contactName: 'Marcus Vance',
    contactEmail: 'marcus.vance@example.com',
    notes: 'Written offer received Dec 12. Decision deadline Dec 22.',
    statusHistory: [
      { status: 'Applied', date: '2026-10-22' },
      { status: 'Assessment', date: '2026-10-30' },
      { status: 'Interview', date: '2026-11-12' },
      { status: 'Offer', date: '2026-12-12', note: 'Offer extended: $158K base + $25K/yr RSU + $10K sign-on.' },
    ],
    rounds: [
      {
        id: 'round-3-1',
        applicationId: 'app-3',
        roundNumber: 1,
        title: 'Final Loop (Coding, Architecture, Hiring Manager)',
        type: 'Final Loop',
        scheduledAt: '2026-12-02T16:00:00Z',
        durationMinutes: 180,
        interviewers: ['Elena Rostova', 'Samir Patel', 'Jordan Brooks'],
        status: 'completed',
        outcome: 'passed',
        prepNotes: 'Walked through TracePulse span waterfall and CloudScale filter bar.',
      },
    ],
    reflections: [
      {
        id: 'ref-3-1',
        applicationId: 'app-3',
        roundId: 'round-3-1',
        createdAt: '2026-12-02T20:00:00Z',
        mood: 'confident',
        wentWell: ['Deep dive on TracePulse resonated strongly with the Logs UI team.'],
        toImprove: ['Could have asked sharper questions about on-call rotation cadence.'],
        actionItems: ['Ask Marcus for a 15-min call with a peer SWE before Dec 22.'],
        notes: 'Strong culture fit; relocation to NYC is an option.',
      },
    ],
  },
  {
    id: 'app-4',
    company: 'Cloudflare',
    role: 'Systems & Backend Engineer (TypeScript / Go)',
    location: 'Remote (US)',
    workMode: 'remote',
    status: 'Applied',
    priority: 'medium',
    source: 'LinkedIn',
    jobUrl: 'https://jobs.example.com/cloudflare/backend-ts-go',
    salaryRange: '$140,000 – $162,000',
    resumeId: 'resume-backend-infra',
    resumeVersionId: 'rv-be-1',
    appliedDate: '2026-12-09',
    lastUpdated: '2026-12-09T12:00:00Z',
    nextFollowUpDate: '2026-12-23',
    notes: 'Applied with Backend & Distributed Systems v1.',
    statusHistory: [
      { status: 'Saved', date: '2026-12-07' },
      { status: 'Applied', date: '2026-12-09', note: 'Submitted Backend v1.' },
    ],
    rounds: [],
    reflections: [],
  },
  {
    id: 'app-5',
    company: 'Figma',
    role: 'Software Engineer, Early Career — Editor Infrastructure',
    location: 'San Francisco, CA',
    workMode: 'hybrid',
    status: 'Saved',
    priority: 'high',
    source: 'Company Careers',
    jobUrl: 'https://jobs.example.com/figma/editor-infra',
    salaryRange: '$150,000 – $175,000',
    resumeId: 'resume-frontend-focused',
    resumeVersionId: 'rv-fe-2',
    deadline: '2026-12-28',
    lastUpdated: '2026-12-13T09:00:00Z',
    nextFollowUpDate: '2026-12-16',
    notes: 'Need to tailor one bullet on Canvas rendering in TracePulse before submitting.',
    statusHistory: [
      { status: 'Saved', date: '2026-12-13', note: 'Bookmarked for weekend application batch.' },
    ],
    rounds: [],
    reflections: [],
  },
  {
    id: 'app-6',
    company: 'Ramp',
    role: 'Full-Stack Software Engineer',
    location: 'New York, NY',
    workMode: 'onsite',
    status: 'Rejected',
    priority: 'medium',
    source: 'Company Careers',
    jobUrl: 'https://jobs.example.com/ramp/fullstack-swe',
    resumeId: 'resume-master-swe',
    resumeVersionId: 'rv-master-1',
    appliedDate: '2026-10-05',
    lastUpdated: '2026-11-04T14:20:00Z',
    notes: 'Rejected after technical phone screen.',
    statusHistory: [
      { status: 'Applied', date: '2026-10-05', note: 'Submitted Master SWE v1.' },
      { status: 'Interview', date: '2026-10-18' },
      { status: 'Rejected', date: '2026-11-04', note: 'Feedback: needed faster completion on SQL aggregation.' },
    ],
    rounds: [
      {
        id: 'round-6-1',
        applicationId: 'app-6',
        roundNumber: 1,
        title: 'Technical Phone — Full-Stack Coding',
        type: 'Technical Phone',
        scheduledAt: '2026-10-25T17:00:00Z',
        durationMinutes: 60,
        status: 'completed',
        outcome: 'rejected',
        prepNotes: 'Reviewed REST + SQL.',
      },
    ],
    reflections: [
      {
        id: 'ref-6-1',
        applicationId: 'app-6',
        roundId: 'round-6-1',
        createdAt: '2026-10-25T18:30:00Z',
        mood: 'unsure',
        wentWell: ['Got the React form validation working quickly.'],
        toImprove: ['Spent too long debugging a window-function edge case in PostgreSQL.'],
        actionItems: ['Drill 5 PostgreSQL window-function problems.'],
        notes: 'Good learning experience on pacing.',
      },
    ],
  },
  {
    id: 'app-7',
    company: 'Apex Ledger',
    role: 'Backend Engineer, Payments',
    location: 'Seattle, WA',
    workMode: 'onsite',
    status: 'Withdrawn',
    priority: 'low',
    source: 'Recruiter Outreach',
    jobUrl: 'https://jobs.example.com/apexledger/backend-payments',
    resumeId: 'resume-backend-infra',
    resumeVersionId: 'rv-be-1',
    appliedDate: '2026-10-12',
    lastUpdated: '2026-11-20T11:00:00Z',
    contactName: 'Trevor Grant',
    notes: 'Withdrew after learning role required 5 days/week onsite with 24/7 primary on-call.',
    statusHistory: [
      { status: 'Applied', date: '2026-10-12' },
      { status: 'Interview', date: '2026-10-28' },
      { status: 'Withdrawn', date: '2026-11-20', note: 'Withdrew politely via email to Trevor Grant.' },
    ],
    rounds: [
      {
        id: 'round-7-1',
        applicationId: 'app-7',
        roundNumber: 1,
        title: 'Hiring Manager Chat',
        type: 'Hiring Manager',
        scheduledAt: '2026-11-05T19:00:00Z',
        durationMinutes: 30,
        status: 'completed',
        outcome: 'passed',
        prepNotes: 'Asked about on-call rotation and hybrid flexibility.',
      },
    ],
    reflections: [],
  },
  {
    id: 'app-8',
    company: 'Temporal',
    role: 'Developer Experience Engineer',
    location: 'Remote (US)',
    workMode: 'remote',
    status: 'Interview',
    priority: 'high',
    source: 'Open Source Community',
    jobUrl: 'https://jobs.example.com/temporal/devex-swe',
    salaryRange: '$148,000 – $170,000',
    resumeId: 'resume-backend-infra',
    resumeVersionId: 'rv-be-1',
    appliedDate: '2026-11-25',
    lastUpdated: '2026-12-12T13:30:00Z',
    nextFollowUpDate: '2026-12-16',
    contactName: 'Nadia Okafor',
    contactEmail: 'nadia.okafor@example.com',
    notes: 'Recruiter liked TracePulse Go/TS stack; coding + architecture screen scheduled.',
    statusHistory: [
      { status: 'Applied', date: '2026-11-25' },
      { status: 'Interview', date: '2026-12-04', note: 'Passed recruiter screen.' },
    ],
    rounds: [
      {
        id: 'round-8-1',
        applicationId: 'app-8',
        roundNumber: 1,
        title: 'Go / TypeScript SDK Coding Screen',
        type: 'Coding',
        scheduledAt: '2026-12-16T20:00:00Z',
        durationMinutes: 60,
        status: 'scheduled',
        outcome: 'pending',
        prepNotes: 'Review Go context cancellation and TypeScript async retry patterns.',
      },
    ],
    reflections: [],
  },
]
