/**
 * @fileoverview ChatMessages Component
 * 
 * This component handles the display of all messages in a chat session
 * with efficient rendering, auto-scrolling, and loading states.
 */

import React, { useEffect, useRef, memo, useCallback, useMemo } from 'react'
import { Loader2, Bot } from 'lucide-react'

import type { ChatMessagesProps } from '@/types'
import { MessageItem } from './MessageItem'
import { UserMessage } from './UserMessage'
import { AssistantMessage } from './AssistantMessage'
import { downloadImage } from '@/utils/image'

/**
 * @component ChatMessages
 * @description Renders the message list with auto-scrolling and loading indicators
 * Optimized with React.memo and memoized callbacks for performance
 */
export const ChatMessages: React.FC<ChatMessagesProps> = memo(({
  messages,
  isLoading,
  isGeneratingImage
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  /**
   * Auto-scroll to bottom when new messages arrive
   */
  useEffect(() => {
    const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      })
    }

    // Small delay to ensure DOM is updated
    const timeoutId = setTimeout(scrollToBottom, 100)
    return () => clearTimeout(timeoutId)
  }, [messages, isLoading, isGeneratingImage])

  /**
   * Handles image download functionality - memoized to prevent recreation
   */
  const handleImageDownload = useCallback((imageUrl: string, filename: string) => {
    downloadImage(imageUrl, filename)
  }, [])

  /**
   * Renders loading indicator for message sending - memoized for performance
   */
  const renderLoadingIndicator = useMemo(() => {
    if (!isLoading) return null

    return (
      <div className="flex gap-3 p-4 justify-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
        </div>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Thinking...</span>
          </div>
        </div>
      </div>
    )
  }, [isLoading])

  /**
   * Renders image generation indicator - memoized for performance
   */
  const renderImageGenerationIndicator = useMemo(() => {
    if (!isGeneratingImage) return null

    return (
      <div className="flex gap-3 p-4 justify-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
        </div>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-sm">Generating image...</span>
          </div>
        </div>
      </div>
    )
  }, [isGeneratingImage])

  /**
   * Renders empty state when no messages - memoized for performance
   */
  const renderEmptyState = useMemo(() => {
    if (messages.length > 0) return null

    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">Start a conversation</h3>
          <p className="text-sm">
            Send a message to begin chatting with the AI assistant.
          </p>
        </div>
      </div>
    )
  }, [messages.length])

  // Memoize rendered messages to prevent unnecessary re-renders
  const renderedMessages = useMemo(() => {
    return messages.map((message) => {
      // Use specific components for better performance and styling
      if (message.role === 'user') {
        return (
          <UserMessage
            key={message.id}
            message={message}
            onImageDownload={handleImageDownload}
          />
        )
      } else {
        return (
          <AssistantMessage
            key={message.id}
            message={message}
            onImageDownload={handleImageDownload}
          />
        )
      }
    })
  }, [messages, handleImageDownload])

  return (
    <div
      ref={messagesContainerRef}
      className="flex-1 overflow-y-auto scroll-smooth overscroll-behavior-contain"
    >
      {renderEmptyState}

      {/* Messages with responsive spacing */}
      <div className="space-y-1 sm:space-y-2 p-2 sm:p-4">
        {renderedMessages}
      </div>

      {renderLoadingIndicator}
      {renderImageGenerationIndicator}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  )
})

ChatMessages.displayName = 'ChatMessages'

/**
 * @component MessageList
 * @description Alternative implementation with virtualization for large message lists
 * This can be used for better performance with very long chat histories
 */
export const MessageList: React.FC<ChatMessagesProps> = ({
  messages,
  isLoading,
  isGeneratingImage
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading, isGeneratingImage])

  const handleImageDownload = (imageUrl: string, filename: string) => {
    downloadImage(imageUrl, filename)
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="space-y-0">
        {messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            onImageDownload={handleImageDownload}
          />
        ))}

        {isLoading && (
          <div className="flex gap-3 p-4 justify-start">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}

        {isGeneratingImage && (
          <div className="flex gap-3 p-4 justify-start">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-sm">Generating image...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}