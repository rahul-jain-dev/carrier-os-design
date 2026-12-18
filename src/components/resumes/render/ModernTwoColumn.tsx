import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function inSidebar(entry: Entry) {
  return !entry.heading || /^(skills|education|certifications|languages|links|contact)$/i.test(entry.heading)
}

export function ModernTwoColumn(entry: Entry) {
  return <div className={inSidebar(entry) ? 'cv-sidebar' : 'cv-main'}><EntryText {...entry} /></div>
}
