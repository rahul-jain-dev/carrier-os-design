import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function TechnicalProfessional(entry: Entry) {
  return <div className="cv-technical"><EntryText {...entry} /></div>
}
