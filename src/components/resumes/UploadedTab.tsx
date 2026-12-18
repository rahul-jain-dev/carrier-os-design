import { useState } from 'react'
import { uploadedResumesData } from '../../data/resumes'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { EmptyState } from '../states/EmptyState'

export function UploadedTab() {
  const [uploaded] = useState(uploadedResumesData)

  if (uploaded.length === 0) {
    return (
      <EmptyState
        title="No uploaded resumes"
        description="Upload existing resumes to extract career information or create editable versions"
        action={<Button variant="ghost" size="sm" onClick={() => {}}>Upload Resume</Button>}
      />
    )
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted">
          Uploaded original files are never modified and can be downloaded anytime
        </p>
        <Button variant="primary" size="md">
          Upload Resume
        </Button>
      </div>

      <div className="space-y-3">
        {uploaded.map((file) => (
          <Card key={file.id}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">{file.fileName}</h3>
                  <span className="text-xs px-2 py-0.5 bg-subtle text-muted rounded font-mono">
                    {formatFileSize(file.fileSizeBytes)}
                  </span>
                </div>
                <p className="text-xs text-muted font-mono mt-1">
                  Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                </p>
                {file.parsedTitle && (
                  <p className="text-xs text-secondary mt-2">{file.parsedTitle}</p>
                )}
                {file.extractedTextPreview && (
                  <p className="text-xs text-muted mt-2 line-clamp-2 italic">
                    {file.extractedTextPreview}
                  </p>
                )}
                {file.parsedSkills && file.parsedSkills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {file.parsedSkills.slice(0, 8).map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-0.5 bg-subtle rounded border border-line text-secondary"
                      >
                        {skill}
                      </span>
                    ))}
                    {file.parsedSkills.length > 8 && (
                      <span className="text-xs px-2 py-0.5 text-muted">
                        +{file.parsedSkills.length - 8} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 ml-4">
                <Button variant="secondary" size="sm">View Original</Button>
                <Button variant="secondary" size="sm">Download</Button>
                <Button variant="ghost" size="sm">Extract Career Info</Button>
                <Button variant="ghost" size="sm">Create Editable Version</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
