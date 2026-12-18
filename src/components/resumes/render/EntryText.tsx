import type { Entry } from './sections'

export function EntryText({ heading, text, index }: Entry) {
  const [first, ...rest] = text.split(/\r?\n/)
  if (!heading && !index) {
    return <header><h1>{first}</h1>{rest.map((line, i) => <p key={i}>{line}</p>)}</header>
  }
  const emphasize = heading && !/^(summary|skills|languages|links)$/i.test(heading)
  return (
    <>
      {heading && index === 0 && <h2>{heading}</h2>}
      {[first, ...rest].map((line, i) => {
        if (/^[-•]\s/.test(line)) return <p className="cv-bullet" key={i}>{line.slice(2)}</p>
        return <p key={i}>{emphasize && !i ? <strong>{line}</strong> : line}</p>
      })}
    </>
  )
}
