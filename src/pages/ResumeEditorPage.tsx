import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { activeTemplates, getActiveVersion, getTemplate } from '../components/resumes/resumeModel'
import { ResumeRenderer, type ResumeStyle } from '../components/resumes/render/ResumeRenderer'
import { sectionsFromText } from '../components/resumes/render/sections'
import { EmptyState } from '../components/states/EmptyState'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Select'
import { useAppData } from '../store/AppDataContext'
import type { ResumeVersion } from '../types'

const defaults: ResumeStyle = {
  fontFamily: 'var(--font-sans)',
  fontSize: 10.5,
  accentColor: 'navy',
  margins: 16,
  spacing: 9,
  pageSize: 'A4',
  pageMode: 'multi',
}

function ResumePreview({ title, version }: { title: string; version: ResumeVersion }) {
  const [templateId, setTemplateId] = useState(version.templateId)
  const [style, setStyle] = useState(defaults)
  const original = getTemplate(version.templateId)
  const content = useMemo(() => sectionsFromText(version.content), [version.content])

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-6">
      <header className="space-y-2">
        <Link to="/app/resumes" className="text-sm text-primary hover:underline">Back to resumes</Link>
        <h1 className="break-words text-2xl font-semibold">{title}</h1>
        <p className="font-mono text-xs text-ink-muted">{version.label}</p>
      </header>
      <div className="flex flex-wrap items-end gap-3 border-y border-border py-4 text-sm">
        <label className="min-w-0 grow space-y-1">
          <span>Template</span>
          <Select value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
            {original?.status === 'retired' && <option value={original.id}>{original.name} (Retired)</option>}
            {!original && <option value={version.templateId}>Engineering Classic (fallback)</option>}
            {activeTemplates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
          </Select>
        </label>
        <label className="space-y-1">
          <span>Page size</span>
          <Select value={style.pageSize} onChange={(event) => setStyle({ ...style, pageSize: event.target.value === 'A4' ? 'A4' : 'Letter' })}>
            <option>A4</option>
            <option>Letter</option>
          </Select>
        </label>
        <label className="space-y-1">
          <span>Page mode</span>
          <Select value={style.pageMode} onChange={(event) => setStyle({ ...style, pageMode: event.target.value === 'single' ? 'single' : 'multi' })}>
            <option value="multi">Multiple pages</option>
            <option value="single">Single page</option>
          </Select>
        </label>
        <Button onClick={() => window.print()}>Export PDF</Button>
      </div>
      <ResumeRenderer content={content} templateId={templateId} style={style} />
    </div>
  )
}

export function ResumeEditorPage() {
  const { id } = useParams<{ id: string }>()
  const { resumes } = useAppData()
  const resume = resumes.find((item) => item.id === id)
  const version = resume && getActiveVersion(resume)

  if (!resume || !version) return (
    <EmptyState title="Resume unavailable" action={<Link to="/app/resumes" className="text-sm font-medium text-primary underline">Back to resumes</Link>} />
  )
  return <ResumePreview key={version.id} title={resume.title} version={version} />
}
