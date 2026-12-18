import type { Resume, ResumeVersion, UploadedResume } from '../types'
import { profileData } from './profile'
import { resumeFromProfile } from './resumeContent'
import { skillsData } from './skills'

type SeedResume = Omit<Resume, 'versions'> & { versions: Omit<ResumeVersion, 'content'>[] }

const resumeSeeds: SeedResume[] = [
  {
    id: 'resume-master-swe',
    title: 'Master Software Engineer Resume',
    targetRole: 'Full-Stack Software Engineer',
    isMaster: true,
    activeVersionId: 'rv-master-2',
    templateId: 'tpl-engineering-classic',
    linkedApplicationIds: ['app-1', 'app-3', 'app-6'],
    createdAt: '2026-09-10T10:00:00Z',
    updatedAt: '2026-12-08T16:20:00Z',
    versions: [
      {
        id: 'rv-master-1',
        versionNumber: 1,
        label: 'v1 — Baseline Full-Stack',
        createdAt: '2026-09-10T10:00:00Z',
        summary:
          'Full-stack software engineer with 1.5 years of production experience in TypeScript, React, Node.js, and PostgreSQL, plus internships in cloud observability and payments.',
        targetRole: 'Full-Stack Software Engineer',
        templateId: 'tpl-engineering-classic',
        includedExperienceIds: [
          'exp-ft-northstar',
          'exp-intern-vergepay',
          'exp-intern-cloudscale',
        ],
        includedProjectIds: ['proj-tracepulse', 'proj-querybench'],
        includedSkillIds: [
          'skill-typescript',
          'skill-react',
          'skill-nodejs',
          'skill-postgresql',
          'skill-go',
          'skill-docker',
          'skill-aws',
        ],
        notes: 'Initial master baseline exported after Q3 reliability work.',
      },
      {
        id: 'rv-master-2',
        versionNumber: 2,
        label: 'v2 — Added Playwright & Accessibility Metrics',
        createdAt: '2026-12-08T16:20:00Z',
        summary:
          'Early-career full-stack software engineer specializing in TypeScript, React, Node.js, and PostgreSQL. Proven impact cutting p95 API latency by 58%, scaling webhook ingestion to 95K daily events, and improving E2E test coverage to 86%.',
        targetRole: 'Full-Stack Software Engineer',
        templateId: 'tpl-engineering-classic',
        includedExperienceIds: [
          'exp-ft-northstar',
          'exp-intern-vergepay',
          'exp-intern-cloudscale',
        ],
        includedProjectIds: ['proj-tracepulse', 'proj-querybench', 'proj-accessaudit'],
        includedSkillIds: [
          'skill-typescript',
          'skill-react',
          'skill-nodejs',
          'skill-postgresql',
          'skill-redis',
          'skill-go',
          'skill-playwright',
          'skill-docker',
          'skill-aws',
        ],
        notes: 'Updated with Q4 E2E testing and WCAG 2.1 remediation outcomes.',
      },
    ],
  },
  {
    id: 'resume-frontend-focused',
    title: 'Frontend & Design Systems Resume',
    targetRole: 'Frontend Software Engineer',
    isMaster: false,
    activeVersionId: 'rv-fe-2',
    templateId: 'tpl-modern-minimal',
    linkedApplicationIds: ['app-2', 'app-5'],
    createdAt: '2026-10-14T09:15:00Z',
    updatedAt: '2026-12-05T11:45:00Z',
    versions: [
      {
        id: 'rv-fe-1',
        versionNumber: 1,
        label: 'v1 — UI Performance & Accessibility',
        createdAt: '2026-10-14T09:15:00Z',
        summary:
          'Frontend-focused software engineer experienced in React, TypeScript, Tailwind CSS, and WCAG 2.1 AA accessibility, with a track record of reducing UI interaction latency and building reusable component systems.',
        targetRole: 'Frontend Software Engineer',
        templateId: 'tpl-modern-minimal',
        includedExperienceIds: ['exp-ft-northstar', 'exp-intern-cloudscale'],
        includedProjectIds: ['proj-querybench', 'proj-accessaudit', 'proj-tracepulse'],
        includedSkillIds: [
          'skill-typescript',
          'skill-react',
          'skill-tailwind',
          'skill-accessibility',
          'skill-playwright',
          'skill-vitest',
        ],
        notes: 'Emphasizes UI virtualization, accessibility audits, and filter state architecture.',
      },
      {
        id: 'rv-fe-2',
        versionNumber: 2,
        label: 'v2 — Added Canvas Flamegraph & Next.js',
        createdAt: '2026-12-05T11:45:00Z',
        summary:
          'Frontend engineer building fast, accessible React and TypeScript applications. Reduced shipment timeline latency from 420ms to 65ms via virtualization and built zero-dependency Canvas trace visualizations.',
        targetRole: 'Frontend Software Engineer',
        templateId: 'tpl-modern-minimal',
        includedExperienceIds: ['exp-ft-northstar', 'exp-intern-cloudscale', 'exp-intern-vergepay'],
        includedProjectIds: ['proj-tracepulse', 'proj-querybench', 'proj-accessaudit'],
        includedSkillIds: [
          'skill-typescript',
          'skill-react',
          'skill-tailwind',
          'skill-accessibility',
          'skill-playwright',
          'skill-vitest',
          'skill-nextjs',
        ],
        notes: 'Tailored for product-heavy frontend roles.',
      },
    ],
  },
  {
    id: 'resume-backend-infra',
    title: 'Backend & Distributed Systems Resume',
    targetRole: 'Backend Engineer (TypeScript / Go)',
    isMaster: false,
    activeVersionId: 'rv-be-1',
    templateId: 'tpl-technical-professional',
    linkedApplicationIds: ['app-4', 'app-7', 'app-8'],
    createdAt: '2026-11-02T14:30:00Z',
    updatedAt: '2026-11-29T18:00:00Z',
    versions: [
      {
        id: 'rv-be-1',
        versionNumber: 1,
        label: 'v1 — API Latency, Webhooks & PostgreSQL',
        createdAt: '2026-11-02T14:30:00Z',
        summary:
          'Backend engineer building resilient APIs and event pipelines in Node.js, Go, PostgreSQL, and Redis. Experienced in query plan optimization, idempotent webhook processing, and containerized CI/CD.',
        targetRole: 'Backend Engineer (TypeScript / Go)',
        templateId: 'tpl-technical-professional',
        includedExperienceIds: ['exp-ft-northstar', 'exp-intern-vergepay'],
        includedProjectIds: ['proj-tracepulse', 'proj-querybench', 'proj-shiftsync'],
        includedSkillIds: [
          'skill-go',
          'skill-nodejs',
          'skill-typescript',
          'skill-postgresql',
          'skill-redis',
          'skill-sql',
          'skill-docker',
          'skill-aws',
          'skill-distributed-systems',
        ],
        notes: 'Focused on backend reliability, webhook retries, and database indexing.',
      },
    ],
  },
]

export const resumesData: Resume[] = resumeSeeds.map((resume) => ({
  ...resume,
  versions: resume.versions.map((version) => ({
    ...version,
    content: resumeFromProfile(profileData, skillsData, version),
  })),
}))

function sampleUpload(
  metadata: Pick<UploadedResume, 'id' | 'fileName' | 'uploadedAt' | 'parsedTitle' | 'linkedResumeId'>,
  experienceSummary: string,
  parsedSkills: string[],
): UploadedResume {
  const role = profileData.experiences[0]
  const originalText = [
    metadata.parsedTitle,
    profileData.personalInfo.location,
    '',
    '## Experience',
    role.role + ' | ' + role.company,
    'Summary: ' + experienceSummary,
    '',
    '## Skills',
    parsedSkills.join(', '),
  ].join('\n')
  const original = new Blob([originalText], { type: 'text/plain' })

  return {
    ...metadata,
    fileSizeBytes: original.size,
    mimeType: 'text/plain',
    original,
    originalText,
    parsedSkills,
    extractedTextPreview: experienceSummary,
    parseStatus: 'parsed',
  }
}

export const uploadedResumesData: UploadedResume[] = [
  sampleUpload({
    id: 'upload-pdf-1',
    fileName: 'Maya_Lin_SWE_2026_v2.txt',
    uploadedAt: '2026-12-08T16:25:00Z',
    parsedTitle: 'Maya Lin ? Software Engineer',
    linkedResumeId: 'resume-master-swe',
  }, 'Cut p95 API latency by 58% and built Redis Streams webhook ingestion for 95K daily events.',
  ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Go', 'Redis', 'Docker', 'AWS', 'Playwright']),
  sampleUpload({
    id: 'upload-pdf-2',
    fileName: 'Maya_Lin_Frontend_2026.txt',
    uploadedAt: '2026-12-05T11:50:00Z',
    parsedTitle: 'Maya Lin ? Frontend Software Engineer',
    linkedResumeId: 'resume-frontend-focused',
  }, 'Reduced shipment timeline interaction latency from 420ms to 65ms with virtualized React rows and eliminated 14 WCAG 2.1 AA regressions.',
  ['TypeScript', 'React', 'Tailwind CSS', 'WCAG 2.1', 'Playwright', 'Vitest', 'Next.js']),
]
