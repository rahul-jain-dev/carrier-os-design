import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { inSidebar, ModernTwoColumn } from './ModernTwoColumn'
import { resolveTemplate } from './templateRegistry'
import { visibleEntries, type Entry, type ResumeSection } from './sections'
import './resume.css'

export interface ResumeStyle {
  fontFamily: string
  fontSize: number // points
  accentColor: 'navy' | 'terracotta' | 'slate' | 'stone' | 'graphite'
  margins: number | { top: number; right: number; bottom: number; left: number } // millimeters
  spacing: number // points
  pageSize: 'A4' | 'Letter'
  pageMode: 'single' | 'multi'
}

const accents = {
  navy: 'var(--color-primary)', terracotta: 'var(--color-secondary)',
  slate: '#526477', stone: '#746D60', graphite: '#454746',
}

interface Props {
  content: ResumeSection[]
  templateId: string
  style: ResumeStyle
}

interface PlacedEntry {
  entry: Entry
  scale: number
  height: number
}

function paginate(entries: Entry[], heights: number[], capacity: number, gap: number) {
  const pages: PlacedEntry[][] = [[]]
  let used = 0
  entries.forEach((entry, index) => {
    const height = Math.max(0, heights[index] - (index === entries.length - 1 ? 0 : gap))
    if (pages[pages.length - 1].length && used + gap + height > capacity) {
      pages.push([])
      used = 0
    }
    // An entry taller than an entire sheet needs its own scaled block.
    const scale = height > capacity ? capacity / height : 1
    const page = pages[pages.length - 1]
    used += (page.length ? gap : 0) + height * scale
    page.push({ entry, scale, height })
  })
  return pages
}

export function ResumeRenderer({ content, templateId, style }: Props) {
  const pane = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const Template = resolveTemplate(templateId)
  const columns = useMemo(() => {
    const entries = visibleEntries(content)
    return Template === ModernTwoColumn
      ? [entries.filter(inSidebar), entries.filter((entry) => !inSidebar(entry))]
      : [entries]
  }, [content, Template])
  const [layout, setLayout] = useState<{
    pages: PlacedEntry[][][]
    spacing: number
    fontSize: number
    overflow: boolean
    printScale: number
    scale: number
    width: number
    height: number
  }>()
  const margins = typeof style.margins === 'number'
    ? style.margins + 'mm'
    : [style.margins.top, style.margins.right, style.margins.bottom, style.margins.left].map((n) => n + 'mm').join(' ')
  const paper = {
    width: style.pageSize === 'A4' ? '210mm' : '8.5in',
    height: style.pageSize === 'A4' ? '297mm' : '11in',
    padding: margins,
    fontSize: style.fontSize + 'pt',
    fontFamily: style.fontFamily,
    '--cv-accent': accents[style.accentColor],
  } as CSSProperties

  useLayoutEffect(() => {
    const container = pane.current!
    const sheet = probe.current!
    function measure() {
      const { width, height } = sheet.getBoundingClientRect()
      const tracks = Array.from(sheet.children)
      const { paddingTop, paddingBottom } = getComputedStyle(sheet)
      const contentHeight = height - parseFloat(paddingTop) - parseFloat(paddingBottom)
      const capacities = tracks.map((track) => {
        const { borderTopWidth, borderBottomWidth } = getComputedStyle(track)
        return contentHeight - parseFloat(borderTopWidth) - parseFloat(borderBottomWidth)
      })
      if (capacities.some((capacity) => capacity <= 0) || !width || !container.clientWidth) return
      const viewportScale = Math.min(1, container.clientWidth / width)

      function measureEntries(spacing: number, fontSize: number) {
        sheet.style.setProperty('--cv-gap', spacing + 'pt')
        sheet.style.fontSize = fontSize + 'pt'
        return tracks.map((track) => Array.from(track.children, (item) => item.getBoundingClientRect().height))
      }

      if (style.pageMode === 'single') {
        const minFontSize = Math.min(style.fontSize, 9)
        const presets = [
          [style.spacing, style.fontSize],
          [style.spacing / 2, style.fontSize],
          [0, style.fontSize],
          [0, (style.fontSize + minFontSize) / 2],
          [0, minFontSize],
        ]
        for (const [spacing, fontSize] of presets) {
          const heights = measureEntries(spacing, fontSize)
          const totals = heights.map((sizes) => sizes.reduce((sum, size) => sum + size, 0))
          const overflow = totals.some((total, i) => total > capacities[i])
          if (overflow && (spacing > 0 || fontSize > minFontSize)) continue

          const tracksOnPage = columns.map((entries, i) => entries.map((entry, j) => ({
            entry, height: heights[i][j], scale: 1,
          })))
          const extraHeight = Math.max(0, ...totals.map((total, i) => total - capacities[i]))
          setLayout({
            pages: [tracksOnPage], width, height: height + extraHeight, spacing, fontSize, overflow,
            scale: viewportScale,
            printScale: Math.min(1, ...totals.map((total, i) => total ? capacities[i] / total : 1)),
          })
          return
        }
        return
      }

      const heights = measureEntries(style.spacing, style.fontSize)
      const entryWithGap = sheet.querySelector('.cv-entry:not(:last-child)')
      const gap = entryWithGap ? parseFloat(getComputedStyle(entryWithGap).paddingBottom) : 0
      const stacks = columns.map((entries, i) => paginate(entries, heights[i], capacities[i], gap))
      const count = Math.max(...stacks.map((stack) => stack.length))
      setLayout({
        pages: Array.from({ length: count }, (_, index) => stacks.map((stack) => stack[index] ?? [])),
        width, height, spacing: style.spacing, fontSize: style.fontSize,
        overflow: false, scale: viewportScale, printScale: 1,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    document.fonts.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
    }
  }, [columns, style, margins])

  const sheetClass = columns.length === 2 ? 'cv-sheet cv-split' : 'cv-sheet'
  return (
    <div ref={pane} className="cv-preview" data-overflow={layout?.overflow}>
      <style>{`@page { size: ${style.pageSize}; margin: 0; }`}</style>
      <div className="cv-measure" aria-hidden="true">
        <div ref={probe} className={sheetClass} style={paper}>
          {columns.map((entries, i) => (
            <div key={i}>
              {entries.map((entry, index) => <div key={index} className="cv-entry"><Template {...entry} /></div>)}
            </div>
          ))}
        </div>
      </div>
      {layout?.overflow && <p role="status" className="mb-4 text-center text-sm font-medium text-primary">
        Content exceeds one page
      </p>}
      {layout && <div className="cv-pages">
        {layout.pages.map((page, index) => (
          <div key={index} className="cv-frame" style={{
            width: layout.width * layout.scale, height: layout.height * layout.scale, '--cv-page-height': paper.height,
          } as CSSProperties}>
            <article aria-label={`Page ${index + 1}`}
              className={sheetClass} style={{
              ...paper, minHeight: layout.overflow ? layout.height : undefined, fontSize: layout.fontSize + 'pt',
              transform: `scale(${layout.scale})`, '--cv-gap': layout.spacing + 'pt', '--cv-print-scale': layout.printScale,
            } as CSSProperties}>
              {page.map((track, i) => (
                <div key={i}>
                  {track.map(({ entry, scale, height }, j) => (
                    <div key={j} style={scale < 1 ? { height: height * scale } : undefined}>
                      <div className="cv-entry" style={scale < 1 ? { transform: `scale(${scale})`, transformOrigin: 'top left' } : undefined}>
                        <Template {...entry} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </article>
          </div>
        ))}
      </div>}
    </div>
  )
}
