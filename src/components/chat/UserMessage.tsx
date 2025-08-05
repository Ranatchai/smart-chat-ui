/**
 * @fileoverview UserMessage Component
 * 
 * This component renders user messages with specific styling and layout.
 */

import React, { memo, useMemo } from 'react'
import { User } from 'lucide-react'

import type { MessageItemProps } from '@/types'
import type { MessageContent } from '@/types'
import { formatFileSize } from '@/utils/file'

/**
 * @component UserMessage
 * @description Renders user messages with right-aligned layout and blue styling
 * Optimized with React.memo and useMemo for performance
 */
export const UserMessage: React.FC<MessageItemProps> = memo(({ message }) => {
  // Memoize formatted timestamp
  const formattedTime = useMemo(() =>
    message.timestamp.toLocaleTimeString(),
    [message.timestamp]
  )

  /**
   * Renders message content based on its type - memoized for performance
   */
  const renderContent = useMemo(() => {
    if (typeof message.content === 'string') {
      return (
        <div className="whitespace-pre-wrap break-words">
          {message.content}
        </div>
      )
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
                    className="max-w-full h-auto rounded-lg border border-blue-300"
                    style={{ maxHeight: '300px' }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )
    }
  }, [message.content])

  /**
   * Renders file attachments if present - memoized for performance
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
            className="flex items-center gap-2 text-sm text-blue-100 bg-blue-600/50 px-2 py-1 rounded"
          >
            <span>📎</span>
            <span className="truncate">{file.name}</span>
            <span className="text-xs">({formatFileSize(file.size)})</span>
          </div>
        ))}
      </div>
    )
  }, [message.attachments])

  return (
    <div className="flex gap-3 p-4 justify-end">
      <div className="max-w-[80%] bg-blue-500 text-white rounded-lg px-4 py-2 ml-auto">
        {renderContent}
        {renderAttachments}

        <div className="text-xs mt-2 text-blue-100 opacity-70">
          {formattedTime}
        </div>
      </div>

      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
      </div>
    </div>
  )
})

UserMessage.displayName = 'UserMessage'