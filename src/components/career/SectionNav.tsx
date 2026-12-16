interface Section {
  id: string
  label: string
}

interface SectionNavProps {
  sections: Section[]
  activeSection: string
  onSectionChange: (id: string) => void
}

export function SectionNav({ sections, activeSection, onSectionChange }: SectionNavProps) {
  return (
    <>
      <nav className="hidden lg:block sticky top-24 self-start space-y-1">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => onSectionChange(section.id)}
            className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
              activeSection === section.id
                ? 'bg-subtle text-ink font-medium'
                : 'text-secondary hover:bg-subtle hover:text-ink'
            }`}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="lg:hidden mb-6">
        <select
          value={activeSection}
          onChange={(e) => onSectionChange(e.target.value)}
          className="w-full px-4 py-2 bg-surface border border-line rounded text-ink text-sm"
        >
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.label}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
