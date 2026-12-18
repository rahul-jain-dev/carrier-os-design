import { AcademicResearch } from './AcademicResearch'
import { CorporateClassic } from './CorporateClassic'
import { EngineeringClassic } from './EngineeringClassic'
import { ModernMinimal } from './ModernMinimal'
import { ModernTwoColumn } from './ModernTwoColumn'
import { TechnicalProfessional } from './TechnicalProfessional'

export const templateRegistry = new Map([
  ['tpl-engineering-classic', EngineeringClassic],
  ['tpl-corporate-classic', CorporateClassic],
  ['tpl-technical-professional', TechnicalProfessional],
  ['tpl-modern-minimal', ModernMinimal],
  ['tpl-academic-research', AcademicResearch],
  ['tpl-modern-two-column', ModernTwoColumn],
])

export function resolveTemplate(templateId: string) {
  return templateRegistry.get(templateId) ?? EngineeringClassic
}
