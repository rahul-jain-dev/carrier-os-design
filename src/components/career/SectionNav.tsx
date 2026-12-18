import { Select } from '../ui/Select'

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
      <nav aria-label="Career sections" className="hidden lg:block sticky top-28 max-h-[calc(100dvh-8rem)] self-start space-y-1 overflow-y-auto p-1">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => onSectionChange(section.id)}
            aria-current={activeSection === section.id ? 'location' : undefined}
            className={`w-full text-left px-3 py-2 text-sm rounded transition-colors ${
              activeSection === section.id
                ? 'bg-subtle text-ink font-medium'
                : 'text-ink-secondary hover:bg-subtle hover:text-ink'
            }`}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="lg:hidden mb-6">
        <Select
          aria-label="Career section"
          value={activeSection}
          onChange={(e) => onSectionChange(e.target.value)}
          className="text-sm"
        >
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.label}
            </option>
          ))}
        </Select>
      </div>
    </>
  )
}
