import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'

interface SummarySectionProps {
  data: string
}

export function SummarySection({ data }: SummarySectionProps) {
  return (
    <Card id="summary">
      <SectionHeader
        title="Professional Summary"
        actions={<Button variant="ghost" size="sm">Edit</Button>}
      />
      <p className="mt-4 text-sm text-secondary leading-relaxed">{data}</p>
    </Card>
  )
}
