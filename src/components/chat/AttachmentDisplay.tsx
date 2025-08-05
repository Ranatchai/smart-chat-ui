/**
 * @fileoverview AttachmentDisplay Component
 * 
 * This component renders file attachments with appropriate icons and information.
 */

import React from 'react'
import { Paperclip, FileText, Image, File, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatFileSize, isImageFile, getFileExtension } from '@/utils/file'

interface AttachmentDisplayProps {
  files: File[]
  onRemove?: (index: number) => void
  showRemoveButton?: boolean
  className?: string
}

/**
 * @component AttachmentDisplay
 * @description Displays file attachments with icons, names, and sizes
 */
export const AttachmentDisplay: React.FC<AttachmentDisplayProps> = ({
  files,
  onRemove,
  showRemoveButton = false,
  className
}) => {
  if (!files || files.length === 0) {
    return null
  }

  /**
   * Gets appropriate icon for file type
   */
  const getFileIcon = (file: File) => {
    if (isImageFile(file)) {
      return <Image className="w-4 h-4" />
    }

    const extension = getFileExtension(file.name)
    switch (extension) {
      case 'pdf':
      case 'doc':
      case 'docx':
      case 'txt':
      case 'rtf':
        return <FileText className="w-4 h-4" />
      default:
        return <File className="w-4 h-4" />
    }
  }

  /**
   * Gets color class for file type
   */
  const getFileColor = (file: File) => {
    if (isImageFile(file)) {
      return 'text-green-600 bg-green-50 dark:bg-green-900/20'
    }

    const extension = getFileExtension(file.name)
    switch (extension) {
      case 'pdf':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20'
      case 'doc':
      case 'docx':
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20'
      case 'txt':
      case 'rtf':
        return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20'
      default:
        return 'text-purple-600 bg-purple-50 dark:bg-purple-900/20'
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      {files.map((file, index) => (
        <div
          key={index}
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg border",
            getFileColor(file)
          )}
        >
          <div className="flex-shrink-0">
            {getFileIcon(file)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">
              {file.name}
            </div>
            <div className="text-xs opacity-70">
              {formatFileSize(file.size)}
            </div>
          </div>

          {showRemoveButton && onRemove && (
            <button
              onClick={() => onRemove(index)}
              className="flex-shrink-0 p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded transition-colors"
              title="Remove attachment"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * @component AttachmentPreview
 * @description Shows a preview of attached files before sending
 */
export const AttachmentPreview: React.FC<{
  files: File[]
  onRemove: (index: number) => void
}> = ({ files, onRemove }) => {
  if (!files || files.length === 0) {
    return null
  }

  return (
    <div className="border-t bg-gray-50 dark:bg-gray-800 p-3">
      <div className="flex items-center gap-2 mb-2 text-sm text-gray-600 dark:text-gray-400">
        <Paperclip className="w-4 h-4" />
        <span>{files.length} file{files.length > 1 ? 's' : ''} attached</span>
      </div>

      <AttachmentDisplay
        files={files}
        onRemove={onRemove}
        showRemoveButton={true}
      />
    </div>
  )
}