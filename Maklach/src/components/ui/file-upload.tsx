"use client"

import { useState } from "react"
import { Button } from "./button"
import { Input } from "./input"
import { Loader2, Upload, X, AlertCircle } from "lucide-react"
import { Progress } from "./progress"

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void
  accept?: string
  multiple?: boolean
  loading?: boolean
  maxSize?: number
}

interface FileWithError extends File {
  error?: string
}

export function FileUpload({ 
  onFilesSelected, 
  accept = ".pdf,.docx", 
  multiple = true,
  loading = false,
  maxSize = 10 * 1024 * 1024 // 10MB default
}: FileUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileWithError[]>([])
  const [uploadProgress, setUploadProgress] = useState<number>(0)

  const validateFile = (file: File): FileWithError => {
    if (file.size > maxSize) {
      return Object.assign(file, { 
        error: `File size exceeds ${maxSize / (1024 * 1024)}MB limit` 
      })
    }
    
    if (!file.type.match('application/pdf') && 
        !file.type.match('application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
      return Object.assign(file, { 
        error: 'Only PDF and DOCX files are supported' 
      })
    }

    return file
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validatedFiles = files.map(validateFile)
    setSelectedFiles(prev => [...prev, ...validatedFiles])
    
    // Only pass valid files to parent
    const validFiles = validatedFiles.filter(f => !f.error)
    if (validFiles.length > 0) {
      onFilesSelected(validFiles)
    }

    // Simulate upload progress
    setUploadProgress(0)
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 100)
  }

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" className="w-full" disabled={loading}>
          <label className="cursor-pointer flex items-center gap-2">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload Files
            <Input
              type="file"
              className="hidden"
              accept={accept}
              multiple={multiple}
              onChange={handleFileChange}
              disabled={loading}
            />
          </label>
        </Button>
      </div>

      {loading && uploadProgress < 100 && (
        <div className="space-y-2">
          <Progress value={uploadProgress} />
          <p className="text-sm text-muted-foreground">
            Processing files... {uploadProgress}%
          </p>
        </div>
      )}

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-2 border rounded-md ${
                file.error ? 'border-destructive' : ''
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                {file.error && (
                  <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                )}
                <span className="text-sm truncate">
                  {file.name}
                  {file.error && (
                    <span className="text-destructive text-xs ml-2">
                      {file.error}
                    </span>
                  )}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                disabled={loading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
} 