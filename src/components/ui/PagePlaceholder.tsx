import type { ReactNode } from 'react'

interface PagePlaceholderProps {
  title: string
  description: string
  route: string
  badge?: string
  children?: ReactNode
}

/**
 * Minimal placeholder shell shared across starter pages until full views are built.
 */
export function PagePlaceholder({
  title,
  description,
  route,
  badge = 'Placeholder',
  children,
}: PagePlaceholderProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700">
          {route}
        </span>
        <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-medium text-indigo-700">
          {badge}
        </span>
      </div>
      <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">{description}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  )
}
