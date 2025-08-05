/**
 * @fileoverview FileAttachments Component
 * 
 * This component handles file attachment functionality including
 * drag-and-drop, file selection, and attachment management.
 */

import React, { useRef, useCallback, useState } from 'react'
import { Paperclip, Upload, X, AlertCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { FileAttachmentsProps } from '@/types'
import { AttachmentDisplay } from './AttachmentDisplay'
import { validateFileType, validateFileSize } from '@/utils/file'

// File type restrictions
const ALLOWED_FILE_TYPES = [
  'image/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/rtf'
]

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_FILES = 5

/**
 * @component FileAttachments
 * @description Handles file attachment with drag-and-drop and validation
 */
export const FileAttachments: React.FC<FileAttachmentsProps & {
  onFileAttach: (files: File[]) => void
  disabled?: boolean
}> = ({
  files,
  onRemove,
  onFileAttach,
  disabled = false
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [error, setError] = useState<string | null>(null)

    /**
     * Validates files before attachment
     */
    const validateFiles = useCallback((filesToValidate: File[]): { valid: File[], errors: string[] } => {
      const valid: File[] = []
      const errors: string[] = []

      // Check total file count
      if (files.length + filesToValidate.length > MAX_FILES) {
        errors.push(`Maximum ${MAX_FILES} files allowed`)
        return { valid, errors }
      }

      filesToValidate.forEach(file => {
        // Check file type
        if (!validateFileType(file, ALLOWED_FILE_TYPES)) {
          errors.push(`${file.name}: File type not supported`)
          return
        }

        // Check file size
        if (!validateFileSize(file, MAX_FILE_SIZE)) {
          errors.push(`${file.name}: File too large (max 10MB)`)
          return
        }

        // Check for duplicates
        if (files.some(existingFile => existingFile.name === file.name && existingFile.size === file.size)) {
          errors.push(`${file.name}: File already attached`)
          return
        }

        valid.push(file)
      })

      return { valid, errors }
    }, [files])

    /**
     * Handles file selection
     */
    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || [])
      if (selectedFiles.length === 0) return

      const { valid, errors } = validateFiles(selectedFiles)

      if (errors.length > 0) {
        setError(errors.join(', '))
        setTimeout(() => setError(null), 5000)
      }

      if (valid.length > 0) {
        onFileAttach(valid)
        setError(null)
      }

      // Reset input
      e.target.value = ''
    }, [validateFiles, onFileAttach])

    /**
     * Opens file picker
     */
    const handleAttachClick = useCallback(() => {
      if (!disabled) {
        fileInputRef.current?.click()
      }
    }, [disabled])

    /**
     * Handles drag and drop
     */
    const handleDrop = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      if (disabled) return

      const droppedFiles = Array.from(e.dataTransfer.files)
      if (droppedFiles.length === 0) return

      const { valid, errors } = validateFiles(droppedFiles)

      if (errors.length > 0) {
        setError(errors.join(', '))
        setTimeout(() => setError(null), 5000)
      }

      if (valid.length > 0) {
        onFileAttach(valid)
        setError(null)
      }
    }, [disabled, validateFiles, onFileAttach])

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      if (!disabled) {
        setIsDragOver(true)
      }
    }, [disabled])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
    }, [])

    return (
      <div className="space-y-3">
        {/* File attachments display */}
        {files.length > 0 && (
          <AttachmentDisplay
            files={files}
            onRemove={onRemove}
            showRemoveButton={!disabled}
          />
        )}

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-200 dark:border-red-800">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Drag and drop area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-4 text-center transition-colors",
            isDragOver
              ? "border-blue-400 bg-blue-50 dark:bg-blue-900/20"
              : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex flex-col items-center gap-2">
            <Upload className={cn(
              "w-8 h-8",
              isDragOver ? "text-blue-500" : "text-gray-400"
            )} />

            <div className="text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                Drag files here or{' '}
              </span>
              <button
                type="button"
                onClick={handleAttachClick}
                disabled={disabled}
                className="text-blue-500 hover:text-blue-600 underline disabled:no-underline disabled:text-gray-400"
              >
                browse
              </button>
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400">
              Supports images, PDFs, and documents (max 10MB, {MAX_FILES} files)
            </div>
          </div>
        </div>

        {/* Attach button */}
        <div className="flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAttachClick}
            disabled={disabled || files.length >= MAX_FILES}
            className="gap-2"
          >
            <Paperclip className="w-4 h-4" />
            Attach Files ({files.length}/{MAX_FILES})
          </Button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ALLOWED_FILE_TYPES.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    )
  }

/**
 * @component QuickAttachButton
 * @description Simple button for quick file attachment
 */
export const QuickAttachButton: React.FC<{
  onFileAttach: (files: File[]) => void
  disabled?: boolean
  className?: string
}> = ({ onFileAttach, disabled = false, className }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click()
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      onFileAttach(files)
    }
    e.target.value = ''
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleClick}
        disabled={disabled}
        className={cn("gap-2", className)}
        title="Attach files"
      >
        <Paperclip className="w-4 h-4" />
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ALLOWED_FILE_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
      />
    </>
  )
}