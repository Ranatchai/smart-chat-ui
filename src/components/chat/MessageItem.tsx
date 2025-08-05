/**
 * @fileoverview MessageItem Component
 * 
 * This component renders individual messages in the chat interface,
 * handling both user and assistant messages with proper styling and functionality.
 */

import React, { memo, useMemo, useCallback } from 'react'
import { Bot, User, Download } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { cn } from '@/lib/utils'
import type { MessageItemProps } from '@/types'
import type { MessageContent } from '@/types'
import { formatFileSize } from '@/utils/file'
import { isImageReference, loadImage } from '@/utils/image'

/**
 * @component MessageItem
 * @description Renders a single message with appropriate styling and content
 * 
 * Features:
 * - Different styling for user vs assistant messages
 * - Markdown rendering for assistant messages
 * - File attachment display
 * - Generated image display with download functionality
 * - Proper timestamp formatting
 * - Optimized with React.memo and useMemo for performance
 */
export const MessageItem: React.FC<MessageItemProps> = memo(({
  message,
  onImageDownload
}) => {
  const isUser = useMemo(() => message.role === 'user', [message.role])

  // Memoize markdown components to prevent recreation on every render
  const markdownComponents = useMemo(() => ({
    // Custom components for better styling
    p: ({ children }: any) => <p className="mb-2 last:mb-0">{children}</p>,
    ul: ({ children }: any) => <ul className="mb-2 last:mb-0 pl-4">{children}</ul>,
    ol: ({ children }: any) => <ol className="mb-2 last:mb-0 pl-4">{children}</ol>,
    li: ({ children }: any) => <li className="mb-1">{children}</li>,
    code: ({ children, className }: any) => {
      const isInline = !className
      if (isInline) {
        return (
          <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm">
            {children}
          </code>
        )
      }
      return (
        <code className={cn("block bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-sm overflow-x-auto", className)}>
          {children}
        </code>
      )
    },
    pre: ({ children }: any) => (
      <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto mb-2">
        {children}
      </pre>
    ),
  }), [])

  // Memoize formatted timestamp
  const formattedTime = useMemo(() =>
    message.timestamp.toLocaleTimeString(),
    [message.timestamp]
  )

  // Memoize image download handler
  const handleImageDownload = useCallback((imageUrl: string) => {
    onImageDownload(imageUrl, `generated-image-${Date.now()}.png`)
  }, [onImageDownload])

  /**
   * Renders message content based on its type (string or structured content)
   */
  const renderContent = useMemo(() => {
    if (typeof message.content === 'string') {
      if (isUser) {
        // User messages: render as plain text with line breaks
        return (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        )
      } else {
        // Assistant messages: render as markdown
        return (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )
      }
    } else {
      // Structured content (array of MessageContent)
      return (
        <div className="space-y-2">
          {message.content.map((item: MessageContent, index: number) => (
            <div key={index}>
              {item.type === 'input_text' && item.text && (
                <div className="whitespace-pre-wrap break-words">
                  {item.text}
                </div>
              )}
              {item.type === 'input_image' && item.image_url && (
                <div className="mt-2">
                  <img
                    src={item.image_url}
                    alt="Attached image"
                    className="max-w-full h-auto rounded-lg border"
                    style={{ maxHeight: '300px' }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )
    }
  }, [message.content, isUser, markdownComponents])

  /**
   * Renders file attachments if present
   */
  const renderAttachments = useMemo(() => {
    if (!message.attachments || message.attachments.length === 0) {
      return null
    }

    return (
      <div className="mt-2 space-y-1">
        {message.attachments.map((file, index) => (
          <div
            key={index}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded"
          >
            <span>📎</span>
            <span className="truncate">{file.name}</span>
            <span className="text-xs">({formatFileSize(file.size)})</span>
          </div>
        ))}
      </div>
    )
  }, [message.attachments])

  /**
   * Renders generated images if present
   */
  const renderImages = useMemo(() => {
    if (!message.images || message.images.length === 0) {
      return null
    }

    return (
      <div className="mt-3 space-y-2">
        {message.images.map((imageUrl, index) => {
          // Handle both data URLs and image references
          let actualImageUrl = imageUrl
          if (isImageReference(imageUrl)) {
            const storedImage = loadImage(imageUrl)
            if (storedImage) {
              actualImageUrl = storedImage
            } else {
              console.error('Image reference not found:', imageUrl)
              return (
                <div key={index} className="text-sm text-red-500">
                  Image not found
                </div>
              )
            }
          }

          return (
            <div key={index} className="relative group">
              <img
                src={actualImageUrl}
                alt={`Generated image ${index + 1}`}
                className="max-w-full h-auto rounded-lg border shadow-sm"
                style={{ maxHeight: window.innerWidth < 640 ? '250px' : '400px' }}
              />
              <button
                onClick={() => handleImageDownload(imageUrl)}
                className={cn(
                  "absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-opacity touch-manipulation",
                  "p-1.5 sm:p-2", // Smaller on mobile
                  "opacity-100 sm:opacity-0 sm:group-hover:opacity-100" // Always visible on mobile
                )}
                title="Download image"
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
          )
        })}
      </div>
    )
  }, [message.images, handleImageDownload])

  return (
    <div className={cn(
      "flex gap-2 sm:gap-3 p-2 sm:p-4",
      isUser ? "justify-end" : "justify-start"
    )}>
      {!isUser && (
        <div className="flex-shrink-0">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
        </div>
      )}

      <div className={cn(
        "max-w-[85%] sm:max-w-[80%] rounded-lg px-3 py-2 sm:px-4 sm:py-2",
        isUser
          ? "bg-blue-500 text-white ml-auto"
          : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
      )}>
        <div className="text-sm sm:text-base">
          {renderContent}
        </div>
        {renderAttachments}
        {renderImages}

        <div className={cn(
          "text-xs mt-2 opacity-70",
          isUser ? "text-blue-100" : "text-gray-500 dark:text-gray-400"
        )}>
          {formattedTime}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-500 rounded-full flex items-center justify-center">
            <User className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
        </div>
      )}
    </div>
  )
})

MessageItem.displayName = 'MessageItem'