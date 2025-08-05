/**
 * @fileoverview ChatInput Component
 * 
 * This component handles message input, file attachments, and action buttons
 * for sending messages and generating images.
 */

import React, { useRef, useCallback, KeyboardEvent } from 'react'
import { Send, Image, Paperclip, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { ChatInputProps } from '@/types'
import { AttachmentPreview } from './AttachmentDisplay'
import { InlineLoadingSpinner } from './LoadingIndicator'

/**
 * @component ChatInput
 * @description Main input component for chat messages with file attachment support
 */
export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  onImageGenerate,
  attachedFiles,
  onFileAttach,
  onFileRemove,
  disabled,
  isLoading
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /**
   * Handles keyboard shortcuts
   */
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!disabled && !isLoading && value.trim()) {
        onSend()
      }
    }
  }, [disabled, isLoading, value, onSend])

  /**
   * Handles file selection
   */
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      onFileAttach(files)
    }
    // Reset input to allow selecting the same file again
    e.target.value = ''
  }, [onFileAttach])

  /**
   * Opens file picker
   */
  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  /**
   * Handles drag and drop
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      onFileAttach(files)
    }
  }, [onFileAttach])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const canSend = !disabled && !isLoading && (value.trim() || attachedFiles.length > 0)
  const canGenerateImage = !disabled && !isLoading && value.trim()

  return (
    <div className="border-t bg-white dark:bg-gray-900">
      {/* File attachments preview */}
      {attachedFiles.length > 0 && (
        <AttachmentPreview
          files={attachedFiles}
          onRemove={onFileRemove}
        />
      )}

      {/* Main input area */}
      <div
        className="p-3 sm:p-4"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="flex gap-2 sm:gap-3 items-end">
          {/* File attachment button - touch-friendly */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAttachClick}
            disabled={disabled || isLoading}
            className="flex-shrink-0 h-10 w-10 sm:h-9 sm:w-auto sm:px-3 touch-manipulation"
            title="Attach files"
          >
            <Paperclip className="w-4 h-4" />
            <span className="sr-only sm:not-sr-only sm:ml-2 hidden sm:inline">Attach</span>
          </Button>

          {/* Message input */}
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                disabled
                  ? "Please select a chat session or create a new one"
                  : "Type your message..."
              }
              disabled={disabled || isLoading}
              className={cn(
                "min-h-[44px] max-h-32 resize-none pr-12",
                // Mobile-specific styling
                "text-base sm:text-sm", // Prevent zoom on iOS
                "touch-manipulation"
              )}
              rows={1}
            />

            {/* Character count or status indicator - hidden on mobile */}
            {value.length > 0 && (
              <div className="absolute bottom-2 right-2 text-xs text-gray-400 hidden sm:block">
                {value.length}
              </div>
            )}
          </div>

          {/* Action buttons - responsive layout */}
          <div className="flex gap-1 sm:gap-2 flex-shrink-0">
            {/* Image generation button - touch-friendly */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onImageGenerate}
              disabled={!canGenerateImage}
              title="Generate image from prompt"
              className={cn(
                "text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:hover:text-purple-300 dark:hover:bg-purple-900/20",
                "h-10 w-10 sm:h-9 sm:w-auto sm:px-3 touch-manipulation"
              )}
            >
              {isLoading ? (
                <InlineLoadingSpinner size="sm" />
              ) : (
                <Image className="w-4 h-4" />
              )}
              <span className="sr-only">Generate image</span>
            </Button>

            {/* Send button - touch-friendly */}
            <Button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              size="sm"
              className={cn(
                "bg-blue-500 hover:bg-blue-600 text-white",
                "h-10 w-10 sm:h-9 sm:w-auto sm:px-3 touch-manipulation"
              )}
            >
              {isLoading ? (
                <InlineLoadingSpinner size="sm" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="sr-only">Send message</span>
            </Button>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx,.txt,.rtf"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Keyboard shortcuts hint - hidden on mobile */}
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
          <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">Enter</kbd> to send,
          <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs ml-1">Shift+Enter</kbd> for new line
        </div>
      </div>
    </div>
  )
}

/**
 * @component MessageTextarea
 * @description Standalone textarea component for message input
 */
export const MessageTextarea: React.FC<{
  value: string
  onChange: (value: string) => void
  onSend: () => void
  disabled?: boolean
  placeholder?: string
  className?: string
}> = ({
  value,
  onChange,
  onSend,
  disabled = false,
  placeholder = "Type your message...",
  className
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        if (!disabled && value.trim()) {
          onSend()
        }
      }
    }

    // Auto-resize textarea
    React.useEffect(() => {
      const textarea = textareaRef.current
      if (textarea) {
        textarea.style.height = 'auto'
        textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`
      }
    }, [value])

    return (
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn("min-h-[44px] max-h-32 resize-none", className)}
        rows={1}
      />
    )
  }

/**
 * @component ActionButtons
 * @description Action buttons for sending messages and generating images
 */
export const ActionButtons: React.FC<{
  onSend: () => void
  onImageGenerate: () => void
  canSend: boolean
  canGenerateImage: boolean
  isLoading: boolean
}> = ({
  onSend,
  onImageGenerate,
  canSend,
  canGenerateImage,
  isLoading
}) => {
    return (
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onImageGenerate}
          disabled={!canGenerateImage}
          title="Generate image from prompt"
          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:hover:text-purple-300 dark:hover:bg-purple-900/20"
        >
          {isLoading ? (
            <InlineLoadingSpinner size="sm" />
          ) : (
            <Image className="w-4 h-4" />
          )}
        </Button>

        <Button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          size="sm"
          className="bg-blue-500 hover:bg-blue-600 text-white"
        >
          {isLoading ? (
            <InlineLoadingSpinner size="sm" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    )
  }