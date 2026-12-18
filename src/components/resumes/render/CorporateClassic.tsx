import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function CorporateClassic(entry: Entry) {
  return <div className="cv-corporate"><EntryText {...entry} /></div>
}
