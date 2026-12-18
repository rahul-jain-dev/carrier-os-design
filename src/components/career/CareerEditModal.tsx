import { useId, useState, type ReactNode } from 'react'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { ConfirmDialog } from '../states/ConfirmDialog'
import { ErrorBanner } from '../states/ErrorBanner'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { isWebUrl, parseField, type CareerField, type CareerFieldValue } from './careerForms'

type Draft<T> = Partial<Record<Extract<keyof T, string>, CareerFieldValue>>

function toDraft<T>(value: T, fields: CareerField<T>[]): Draft<T> {
  const draft: Draft<T> = {}
  for (const { key, kind } of fields) {
    const field = value[key]
    if (kind === 'checkbox') draft[key] = field === true
    else if (kind === 'multiselect') draft[key] = Array.isArray(field) ? field : []
    else draft[key] = Array.isArray(field) ? field.join('\n') : String(field ?? '')
  }
  return draft
}

interface Props<T> {
  initial: T
  fields: CareerField<T>[]
  title: string
  onClose: () => void
  onSave: (value: T) => void
  renderExtra?: (value: T, onChange: (value: T) => void) => ReactNode
  validate?: (value: T) => string | undefined
}

export function CareerEditModal<T extends object>({
  initial, fields, title, onClose, onSave, renderExtra, validate,
}: Props<T>) {
  const formId = useId()
  const [original] = useState(() => toDraft(initial, fields))
  const [draft, setDraft] = useState(original)
  const [value, setValue] = useState(initial)
  const [error, setError] = useState('')
  const dirty = JSON.stringify(original) !== JSON.stringify(draft) || JSON.stringify(initial) !== JSON.stringify(value)
  const { showPrompt, setShowPrompt } = useUnsavedChanges(dirty)

  function close() {
    if (dirty) setShowPrompt(true)
    else onClose()
  }

  function change(key: Extract<keyof T, string>, next: CareerFieldValue) {
    setDraft((previous) => ({ ...previous, [key]: next }))
    setError('')
  }

  function save() {
    const next = { ...value }
    for (const field of fields) {
      const parsed = parseField(field, draft[field.key] ?? '')
      if (field.required && (parsed === '' || parsed === undefined)) {
        setError(`Enter ${field.label.toLowerCase()}.`)
        return
      }
      if (field.kind === 'url' && typeof parsed === 'string' && parsed && !isWebUrl(parsed)) {
        setError(`${field.label} must start with http:// or https://.`)
        return
      }
      if (draft[field.key] !== original[field.key]) Object.assign(next, { [field.key]: parsed })
    }
    const validationError = validate?.(next)
    if (validationError) setError(validationError)
    else onSave(next)
  }

  if (showPrompt) {
    return <ConfirmDialog open title="Discard unsaved changes?" onClose={() => setShowPrompt(false)}
      onConfirm={onClose} confirmLabel="Discard changes" cancelLabel="Keep editing" variant="danger" />
  }

  return (
    <Modal open title={title} onClose={close}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); save() }}
        onKeyDown={(event) => { if (event.key === 'Escape') close() }}>
        {fields.map((field) => {
          const id = `${formId}-${field.key}`
          const raw = draft[field.key]
          if (field.kind === 'checkbox') {
            return (
              <label className="flex items-center gap-2 text-sm" key={id}>
                <input type="checkbox" checked={raw === true} onChange={(event) => change(field.key, event.target.checked)} />
                {field.label}
              </label>
            )
          }
          if (field.kind === 'multiselect') {
            const selected = Array.isArray(raw) ? raw : []
            return (
              <fieldset className="space-y-2" key={id}>
                <legend className="text-sm font-medium">{field.label}</legend>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {field.options?.map((option) => (
                    <label className="flex items-center gap-2 text-sm" key={option.value}>
                      <input type="checkbox" checked={selected.includes(option.value)} onChange={(event) => {
                        change(field.key, event.target.checked ? [...selected, option.value] : selected.filter((item) => item !== option.value))
                      }} />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )
          }

          const textValue = typeof raw === 'string' ? raw : ''
          return (
            <div className="space-y-1" key={id}>
              <label className="block text-sm font-medium" htmlFor={id}>{field.label}</label>
              {field.kind === 'select' ? (
                <Select id={id} value={textValue} required={field.required} onChange={(event) => change(field.key, event.target.value)}>
                  <option value="">Select {field.label.toLowerCase()}</option>
                  {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </Select>
              ) : field.kind === 'textarea' || field.kind === 'list' ? (
                <Textarea id={id} value={textValue} rows={3} required={field.required}
                  placeholder={field.kind === 'list' ? 'One per line' : undefined}
                  onChange={(event) => change(field.key, event.target.value)} />
              ) : (
                <Input id={id} value={textValue} type={field.kind ?? 'text'} min={field.kind === 'number' ? 0 : undefined}
                  step={field.kind === 'number' ? 'any' : undefined} required={field.required}
                  onChange={(event) => change(field.key, event.target.value)} />
              )}
            </div>
          )
        })}
        {renderExtra?.(value, setValue)}
        {error && <ErrorBanner message={error} />}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </Modal>
  )
}
