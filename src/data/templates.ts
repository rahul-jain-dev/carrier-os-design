import type { ResumeTemplate } from '../types'

export const templatesData: ResumeTemplate[] = [
  {
    id: 'tpl-engineering-classic',
    name: 'Engineering Classic',
    description:
      'Clean single-column layout with crisp section dividers, monospace tech tags, and high scannability for software engineering roles.',
    version: '2.1.0',
    status: 'active',
    category: 'ATS Classic',
    accentColor: '#4f46e5',
    supportsColumns: 1,
    recommendedFor: ['Full-Stack Engineer', 'Backend Engineer', 'Early-Career SWE'],
  },
  {
    id: 'tpl-corporate-classic',
    name: 'Corporate Classic',
    description:
      'Traditional serif-accented header and conservative spacing tailored for enterprise, fintech, and established technology companies.',
    version: '1.4.0',
    status: 'active',
    category: 'Executive',
    accentColor: '#1e293b',
    supportsColumns: 1,
    recommendedFor: ['Fintech', 'Enterprise Software', 'Solutions Engineering'],
  },
  {
    id: 'tpl-technical-professional',
    name: 'Technical Professional',
    description:
      'Dense, metric-forward single-column template that prioritizes systems architecture, infrastructure stack, and production outcomes.',
    version: '2.0.0',
    status: 'active',
    category: 'Compact One-Page',
    accentColor: '#0f766e',
    supportsColumns: 1,
    recommendedFor: ['Backend Engineer', 'Platform Engineer', 'Infrastructure SWE'],
  },
  {
    id: 'tpl-modern-minimal',
    name: 'Modern Minimal',
    description:
      'Generous whitespace, subtle slate typography, and refined hierarchy suited for frontend, design systems, and product engineering roles.',
    version: '1.8.0',
    status: 'active',
    category: 'Modern Tech',
    accentColor: '#2563eb',
    supportsColumns: 1,
    recommendedFor: ['Frontend Engineer', 'Product Engineer', 'Design Systems'],
  },
  {
    id: 'tpl-academic-research',
    name: 'Academic & Research',
    description:
      'Structured layout highlighting education, coursework, teaching assistantships, publications, and open-source research projects.',
    version: '1.2.0',
    status: 'active',
    category: 'ATS Classic',
    accentColor: '#4338ca',
    supportsColumns: 1,
    recommendedFor: ['New Grad SWE', 'Research Engineer', 'Teaching & Mentorship'],
  },
  {
    id: 'tpl-modern-two-column',
    name: 'Modern Two-Column',
    description:
      'Sidebar-and-main split pairing a compact skills/education rail with a primary experience column. Retired for strict ATS submissions.',
    version: '1.0.3',
    status: 'retired',
    category: 'Modern Tech',
    accentColor: '#6366f1',
    supportsColumns: 2,
    recommendedFor: ['Portfolio Handouts', 'Startup Referrals'],
  },
]
