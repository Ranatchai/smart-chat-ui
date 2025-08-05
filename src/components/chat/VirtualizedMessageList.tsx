/**
 * @fileoverview VirtualizedMessageList Component
 * 
 * This component provides efficient rendering for large message lists using virtualization.
 * It only renders messages that are currently visible in the viewport.
 */

import React, { memo, useMemo, useCallback, useRef, useEffect, useState } from 'react'
import { FixedSizeList as List } from 'react-window'
import { Loader2, Bot } from 'lucide-react'

import type { ChatMessagesProps } from '@/types'
import type { Message } from '@/types'
import { UserMessage } from './UserMessage'
import { AssistantMessage } from './AssistantMessage'
import { downloadImage } from '@/utils/image'

/**
 * @interface VirtualizedMessageListProps
 * @description Props for VirtualizedMessageList component
 */
interface VirtualizedMessageListProps extends ChatMessagesProps {
  height?: number
  itemHeight?: number
  overscan?: number
}

/**
 * @interface MessageItemData
 * @description Data passed to each virtualized message item
 */
interface MessageItemData {
  messages: Message[]
  onImageDownload: (imageUrl: string, filename: string) => void
}

/**
 * @component MessageItemRenderer
 * @description Renders individual message items in the virtualized list
 */
const MessageItemRenderer = memo(({ index, style, data }: {
  index: number
  style: React.CSSProperties
  data: MessageItemData
}) => {
  const { messages, onImageDownload } = data
  const message = messages[index]

  if (!message) return null

  return (
    <div style={style}>
      {message.role === 'user' ? (
        <UserMessage
          message={message}
          onImageDownload={onImageDownload}
        />
      ) : (
        <AssistantMessage
          message={message}
          onImageDownload={onImageDownload}
        />
      )}
    </div>
  )
})

MessageItemRenderer.displayName = 'MessageItemRenderer'

/**
 * @component VirtualizedMessageList
 * @description Efficiently renders large message lists using virtualization
 * 
 * Features:
 * - Only renders visible messages for better performance
 * - Auto-scrolls to bottom on new messages
 * - Configurable item height and overscan
 * - Loading and empty states
 */
export const VirtualizedMessageList: React.FC<VirtualizedMessageListProps> = memo(({
  messages,
  isLoading,
  isGeneratingImage,
  height = 400,
  itemHeight = 120,
  overscan = 5
}) => {
  const listRef = useRef<List>(null)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)

  /**
   * Handles image download functionality - memoized to prevent recreation
   */
  const handleImageDownload = useCallback((imageUrl: string, filename: string) => {
    downloadImage(imageUrl, filename)
  }, [])

  /**
   * Memoize item data to prevent unnecessary re-renders
   */
  const itemData = useMemo((): MessageItemData => ({
    messages,
    onImageDownload: handleImageDownload
  }), [messages, handleImageDownload])

  /**
   * Auto-scroll to bottom when new messages arrive
   */
  useEffect(() => {
    if (shouldAutoScroll && messages.length > 0) {
      listRef.current?.scrollToItem(messages.length - 1, 'end')
    }
  }, [messages, shouldAutoScroll])

  /**
   * Handle scroll events to determine if auto-scroll should be enabled
   */
  const handleScroll = useCallback(({ scrollOffset, scrollUpdateWasRequested }: {
    scrollOffset: number
    scrollUpdateWasRequested: boolean
  }) => {
    if (!scrollUpdateWasRequested) {
      // User manually scrolled - check if they're near the bottom
      const maxScrollOffset = Math.max(0, (messages.length * itemHeight) - height)
      const isNearBottom = scrollOffset >= maxScrollOffset - 100 // 100px threshold
      setShouldAutoScroll(isNearBottom)
    }
  }, [messages.length, itemHeight, height])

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

  // If no messages, show empty state
  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-hidden">
        {renderEmptyState}
        {renderLoadingIndicator}
        {renderImageGenerationIndicator}
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-hidden">
      <List
        ref={listRef}
        height={height}
        itemCount={messages.length}
        itemSize={itemHeight}
        itemData={itemData}
        overscanCount={overscan}
        onScroll={handleScroll}
        className="scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600"
      >
        {MessageItemRenderer}
      </List>

      {/* Loading indicators outside the virtualized list */}
      {renderLoadingIndicator}
      {renderImageGenerationIndicator}
    </div>
  )
})

VirtualizedMessageList.displayName = 'VirtualizedMessageList'

/**
 * @component LazyImage
 * @description Lazy-loaded image component for better performance
 */
export const LazyImage = memo(({
  src,
  alt,
  className,
  style,
  onLoad,
  onError
}: {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
  onLoad?: () => void
  onError?: () => void
}) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const img = imgRef.current
    if (!img) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isLoaded && !hasError) {
            // Start loading the image
            const image = new Image()
            image.onload = () => {
              setIsLoaded(true)
              onLoad?.()
            }
            image.onerror = () => {
              setHasError(true)
              onError?.()
            }
            image.src = src
          }
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(img)

    return () => {
      observer.disconnect()
    }
  }, [src, isLoaded, hasError, onLoad, onError])

  if (hasError) {
    return (
      <div className={`bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center ${className}`} style={style}>
        <span className="text-gray-500 text-sm">Failed to load image</span>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div
        ref={imgRef}
        className={`bg-gray-100 dark:bg-gray-800 rounded-lg p-4 animate-pulse ${className}`}
        style={style}
      >
        <div className="w-full h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    )
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
    />
  )
})

LazyImage.displayName = 'LazyImage'