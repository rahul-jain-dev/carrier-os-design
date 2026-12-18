import { templatesData } from '../../../data/templates'
import { Select } from '../../ui/Select'
import { Input } from '../../ui/Input'
import type { Draft } from './draft'
import type { ResumeStyle } from '../render/ResumeRenderer'

export function DesignPanel({ draft, change, original }: {
  draft: Draft
  change: (draft: Draft) => void
  original: string
}) {
  const { style } = draft
  function update(patch: Partial<ResumeStyle>) {
    change({ ...draft, style: { ...style, ...patch } })
  }
  const margins = style.margins
  const sides = typeof margins === 'number' ? { top: margins, right: margins, bottom: margins, left: margins } : margins
  return (
    <div className="grid gap-4">
      <label>Template
        <Select value={draft.templateId} onChange={(event) => change({ ...draft, templateId: event.target.value })}>
          {!templatesData.some(({ id }) => id === original) && <option value={original}>Engineering Classic (fallback)</option>}
          {templatesData.map(({ id, name, status }) => (
            <option key={id} value={id} disabled={status === 'retired' && original !== id}>{name}{status === 'retired' && ' (Retired)'}</option>
          ))}
        </Select>
      </label>
      <label>Font family
        <Select value={style.fontFamily} onChange={(event) => update({ fontFamily: event.target.value })}>
          <option value="var(--font-sans)">Inter</option>
          <option value="var(--font-heading)">Plus Jakarta Sans</option>
          <option>Arial</option><option>Georgia</option><option>Times New Roman</option>
        </Select>
      </label>
      <label>Accent color
        <Select value={style.accentColor} onChange={(event) => update({ accentColor: event.target.value as ResumeStyle['accentColor'] })}>
          {['navy', 'terracotta', 'slate', 'stone', 'graphite'].map((color) =>
            <option key={color} value={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}
        </Select>
      </label>
      {(['fontSize', 'spacing'] as const).map((key) => (
        <label key={key}>{key === 'fontSize' ? 'Font size' : 'Spacing'} · {style[key]} pt
          <Input type="range" min={key === 'fontSize' ? 7 : 0} max={20} step={0.5} value={style[key]}
            onChange={(event) => update({ [key]: event.target.valueAsNumber })} />
        </label>
      ))}
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-2 font-medium">Margins (mm)</legend>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <label key={side} className="capitalize">{side}
            <Input type="number" min={0} max={40} value={sides[side]} onChange={(event) =>
              update({ margins: { ...sides, [side]: Math.min(40, Math.max(0, Number(event.target.value))) } })} />
          </label>
        ))}
      </fieldset>
      <label>Page size
        <Select value={style.pageSize} onChange={(event) => update({ pageSize: event.target.value === 'A4' ? 'A4' : 'Letter' })}>
          <option>A4</option><option>Letter</option>
        </Select>
      </label>
      <label>Page mode
        <Select value={style.pageMode} onChange={(event) => update({ pageMode: event.target.value === 'single' ? 'single' : 'multi' })}>
          <option value="multi">Multiple pages</option><option value="single">Single page</option>
        </Select>
      </label>
    </div>
  )
}
