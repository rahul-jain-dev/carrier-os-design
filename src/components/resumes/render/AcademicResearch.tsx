import { EntryText } from './EntryText'
import type { Entry } from './sections'

export function AcademicResearch(entry: Entry) {
  const numbered = /research|publications|projects|papers/i.test(entry.heading)
  return (
    <div className="cv-academic">
      {numbered ? (
        <>
          {!entry.index && <h2>{entry.heading}</h2>}
          <div className="cv-citation">
            <span>[{entry.index + 1}]</span>
            <div className="whitespace-pre-line">{entry.text}</div>
          </div>
        </>
      ) : <EntryText {...entry} />}
    </div>
  )
}
