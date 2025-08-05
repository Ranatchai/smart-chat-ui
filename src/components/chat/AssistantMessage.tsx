/**
 * @fileoverview AssistantMessage Component
 * 
 * This component renders assistant messages with markdown support and image display.
 */

import React, { memo, useMemo, useCallback } from 'react'
import { Bot, Download } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { cn } from '@/lib/utils'
import type { MessageItemProps } from '@/types'
import { isImageReference, loadImage } from '@/utils/image'

/**
 * @component AssistantMessage
 * @description Renders assistant messages with markdown formatting and image support
 * Optimized with React.memo and useMemo for performance
 */
export const AssistantMessage: React.FC<MessageItemProps> = memo(({
  message,
  onImageDownload
}) => {
  // Memoize formatted timestamp
  const formattedTime = useMemo(() =>
    message.timestamp.toLocaleTimeString(),
    [message.timestamp]
  )

  // Memoize image download handler
  const handleImageDownload = useCallback((imageUrl: string) => {
    onImageDownload(imageUrl, `generated-image-${Date.now()}.png`)
  }, [onImageDownload])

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
          <code className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-sm">
            {children}
          </code>
        )
      }
      return (
        <code className={cn("block bg-gray-200 dark:bg-gray-700 p-3 rounded-lg text-sm overflow-x-auto", className)}>
          {children}
        </code>
      )
    },
    pre: ({ children }: any) => (
      <pre className="bg-gray-200 dark:bg-gray-700 p-3 rounded-lg overflow-x-auto mb-2">
        {children}
      </pre>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic">
        {children}
      </blockquote>
    ),
    table: ({ children }: any) => (
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
          {children}
        </table>
      </div>
    ),
    th: ({ children }: any) => (
      <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 bg-gray-100 dark:bg-gray-700 font-semibold text-left">
        {children}
      </th>
    ),
    td: ({ children }: any) => (
      <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
        {children}
      </td>
    ),
  }), [])

  /**
   * Renders message content with markdown support - memoized for performance
   */
  const renderContent = useMemo(() => {
    if (typeof message.content === 'string') {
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
    } else {
      // This shouldn't happen for assistant messages, but handle it gracefully
      return (
        <div className="text-gray-500 italic">
          Unsupported message format
        </div>
      )
    }
  }, [message.content, markdownComponents])

  /**
   * Renders generated images if present - memoized for performance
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
                <div key={index} className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded">
                  ⚠️ Image not found (may have been cleared from storage)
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
                style={{ maxHeight: '400px' }}
                onError={(e) => {
                  console.error('Failed to load image:', imageUrl)
                  e.currentTarget.style.display = 'none'
                }}
              />
              <button
                onClick={() => handleImageDownload(imageUrl)}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                title="Download image"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    )
  }, [message.images, handleImageDownload])

  return (
    <div className="flex gap-3 p-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>

      <div className="max-w-[80%] bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg px-4 py-2">
        {renderContent}
        {renderImages}

        <div className="text-xs mt-2 text-gray-500 dark:text-gray-400 opacity-70">
          {formattedTime}
        </div>
      </div>
    </div>
  )
})

AssistantMessage.displayName = 'AssistantMessage'