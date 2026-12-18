import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function ModernMinimal(entry: Entry) {
  return <div className="cv-minimal"><EntryText {...entry} /></div>
}
