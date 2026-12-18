import { useState } from 'react'
import { templatesData } from '../../data/templates'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'

export function TemplatesTab() {
  const [templates] = useState(templatesData)

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm text-muted">
          Resume content and templates are independent. Retired templates continue to work for existing resumes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <Card key={template.id}>
            <div className="mb-4 h-32 rounded border border-line bg-subtle flex items-center justify-center relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-10"
                style={{ backgroundColor: template.accentColor }}
              />
              <div className="relative text-center px-4">
                <div
                  className="text-xs font-mono mb-2"
                  style={{ color: template.accentColor }}
                >
                  {template.name}
                </div>
                <div className="space-y-1">
                  <div className="h-2 bg-ink opacity-20 rounded" style={{ width: '80%', margin: '0 auto' }} />
                  <div className="h-1 bg-ink opacity-10 rounded" style={{ width: '90%', margin: '0 auto' }} />
                  <div className="h-1 bg-ink opacity-10 rounded" style={{ width: '85%', margin: '0 auto' }} />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 mb-2">
              <h3 className="text-base font-semibold text-ink flex-1">{template.name}</h3>
              {template.status === 'retired' && (
                <Badge variant="default">Retired</Badge>
              )}
            </div>

            <p className="text-xs text-muted mb-2 font-mono">
              v{template.version} · {template.category} · {template.supportsColumns}-col
            </p>

            <p className="text-xs text-secondary leading-relaxed mb-3">
              {template.description}
            </p>

            {template.status === 'retired' && (
              <p className="text-xs text-muted italic mb-3 p-2 bg-subtle rounded border border-line">
                This template is retired for new resumes but continues to work for existing ones.
              </p>
            )}

            {template.recommendedFor && template.recommendedFor.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-muted mb-1">Recommended for:</p>
                <div className="flex flex-wrap gap-1">
                  {template.recommendedFor.map((role) => (
                    <span
                      key={role}
                      className="text-xs px-2 py-0.5 bg-subtle rounded border border-line text-secondary"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant={template.status === 'active' ? 'primary' : 'secondary'}
                size="sm"
                disabled={template.status === 'retired'}
              >
                Use Template
              </Button>
              <Button variant="ghost" size="sm">Preview</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
