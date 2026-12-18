import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function EngineeringClassic(entry: Entry) {
  if (!/^skills$/i.test(entry.heading)) return <EntryText {...entry} />
  return (
    <>
      {!entry.index && <h2>{entry.heading}</h2>}
      <ul className="cv-tags">
        {entry.text.split(/[,\n]/).map((tag, i) => <li key={i}>{tag.trim()}</li>)}
      </ul>
    </>
  )
}
