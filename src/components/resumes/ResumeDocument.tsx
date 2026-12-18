import type { ResumeTemplate } from '../../types'
import { EmptyState } from '../states/EmptyState'

interface Section {
  heading: string
  lines: string[]
}

export function readResumeContent(content: string) {
  const header: string[] = []
  const sections: Section[] = []
  let current: Section | undefined
  for (const source of content.split(/\r?\n/)) {
    const line = source.trim()
    const heading = /^##\s+(.+)$/.exec(line)
    if (heading) {
      current = { heading: heading[1], lines: [] }
      sections.push(current)
    } else if (current) current.lines.push(line)
    else if (line) header.push(line)
  }
  return { header, sections }
}

const layouts: Record<string, { paper: string; header: string; heading: string; sections: string }> = {
  'tpl-engineering-classic': {
    paper: '', header: 'border-b-2 border-primary pb-3', heading: 'font-mono uppercase tracking-wide text-primary',
    sections: 'space-y-4',
  },
  'tpl-corporate-classic': {
    paper: 'font-serif', header: 'border-y-2 border-primary py-3 text-center', heading: 'border-b border-border pb-1 font-serif text-primary',
    sections: 'space-y-4',
  },
  'tpl-technical-professional': {
    paper: 'leading-snug', header: 'bg-primary px-3 py-2 text-white', heading: 'bg-subtle px-1 py-0.5 uppercase tracking-wide text-primary',
    sections: 'space-y-2',
  },
  'tpl-modern-minimal': {
    paper: '', header: 'border-l-4 border-secondary pl-3', heading: 'font-medium text-primary',
    sections: 'space-y-6',
  },
  'tpl-academic-research': {
    paper: 'font-serif', header: 'border-b-2 border-double border-primary pb-2', heading: 'border-b border-border pb-1 italic text-primary',
    sections: 'space-y-3',
  },
  'tpl-modern-two-column': {
    paper: '', header: 'border-b-2 border-primary pb-3', heading: 'font-mono uppercase text-primary',
    sections: 'space-y-4',
  },
}

const thumbnailSections: Record<string, string[]> = {
  'tpl-engineering-classic': ['Skills', 'Experience'],
  'tpl-corporate-classic': ['Experience', 'Education'],
  'tpl-technical-professional': ['Experience', 'Projects', 'Skills'],
  'tpl-modern-minimal': ['Summary', 'Experience'],
  'tpl-academic-research': ['Education', 'Projects'],
  'tpl-modern-two-column': ['Skills', 'Education', 'Experience', 'Projects'],
}

export function ResumeDocument({ title, content, template, thumbnail = false }: {
  title: string
  content: string
  template?: ResumeTemplate
  thumbnail?: boolean
}) {
  if (!content.trim()) return <EmptyState title="This version is blank" />

  const id = template?.id ?? ''
  const layout = layouts[id] ?? layouts['tpl-engineering-classic']
  const { header, sections } = readResumeContent(content)
  const visibleSections = thumbnail
    ? (thumbnailSections[id] ?? []).flatMap((heading) => sections.filter((section) => section.heading === heading))
    : sections
  const twoColumn = template?.supportsColumns === 2
  const sidebar = twoColumn
    ? visibleSections.filter(({ heading }) => /^(skills|education|certifications|languages|links)$/i.test(heading)) : []
  const main = visibleSections.filter((section) => !sidebar.includes(section))

  function showSection(section: Section, index: number) {
    const lines = thumbnail ? section.lines.filter(Boolean).slice(0, 3) : section.lines
    const tags = id === 'tpl-engineering-classic' && section.heading === 'Skills'
    const numbered = id === 'tpl-academic-research' && /projects|publications|research/i.test(section.heading)
    return (
      <section key={`${section.heading}-${index}`}>
        <h4 className={`mb-1 font-semibold ${layout.heading}`}>{section.heading}</h4>
        {tags ? (
          <ul className="flex flex-wrap gap-1">
            {lines.join(',').split(',').map((line) => line.trim()).filter(Boolean).map((skill, index) => (
              <li key={`${skill}-${index}`} className="border border-border px-1 font-mono">{skill}</li>
            ))}
          </ul>
        ) : numbered ? (
          <ol className="list-decimal space-y-1 pl-4">
            {lines.filter(Boolean).map((line, index) => (
              <li key={index}><span className={thumbnail ? 'line-clamp-1' : undefined}>{line.replace(/^-\s+/, '')}</span></li>
            ))}
          </ol>
        ) : (
          <p className={`whitespace-pre-line ${thumbnail ? 'line-clamp-3' : ''}`}>{lines.join('\n').replace(/^-\s+/gm, '• ')}</p>
        )}
      </section>
    )
  }

  return (
    <article aria-label={title} aria-hidden={thumbnail || undefined}
      className={`overflow-hidden border border-border bg-surface break-words ${layout.paper} ${thumbnail ? 'h-48 p-3 text-[9px]' : 'p-4 text-sm sm:p-6'}`}>
      <header className={layout.header}>
        <h3 className={`font-semibold ${thumbnail ? 'text-sm' : 'text-2xl'}`}>{header[0] || title}</h3>
        {header.slice(1, thumbnail ? 3 : undefined).map((line, index) => <p key={index}>{line}</p>)}
      </header>
      <div className={twoColumn ? 'mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3' : 'mt-3'}>
        {twoColumn && (
          <aside className="space-y-3 border-l-2 border-primary bg-subtle p-2">
            {sidebar.map(showSection)}
          </aside>
        )}
        <div className={layout.sections}>{main.map(showSection)}</div>
      </div>
    </article>
  )
}
