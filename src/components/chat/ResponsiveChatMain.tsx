/**
 * @fileoverview ResponsiveChatMain Component
 * 
 * Main chat area component with responsive design and mobile optimizations.
 * Handles the chat messages display and input area.
 */

import React from 'react'
import { Bot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ChatMessages } from './ChatMessages'
import { ChatInput } from './ChatInput'
import { EmptyState } from './EmptyState'
import type { ChatSession, Message } from '@/types'

interface ResponsiveChatMainProps {
  currentSession: ChatSession | null
  inputMessage: string
  onInputChange: (value: string) => void
  onSendMessage: () => void
  onImageGenerate: () => void
  attachedFiles: File[]
  onFileAttach: (files: File[]) => void
  onFileRemove: (index: number) => void
  isLoading: boolean
  isGeneratingImage: boolean
}

/**
 * @component ResponsiveChatMain
 * @description Main chat area with responsive layout and mobile optimizations
 */
export const ResponsiveChatMain: React.FC<ResponsiveChatMainProps> = ({
  currentSession,
  inputMessage,
  onInputChange,
  onSendMessage,
  onImageGenerate,
  attachedFiles,
  onFileAttach,
  onFileRemove,
  isLoading,
  isGeneratingImage
}) => {
  if (!currentSession) {
    return <EmptyState />
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages Area */}
      <div className="flex-1 min-h-0">
        <ChatMessages
          messages={currentSession.messages}
          isLoading={isLoading}
          isGeneratingImage={isGeneratingImage}
        />
      </div>

      {/* Chat Input Area */}
      <div className="flex-shrink-0">
        <ChatInput
          value={inputMessage}
          onChange={onInputChange}
          onSend={onSendMessage}
          onImageGenerate={onImageGenerate}
          attachedFiles={attachedFiles}
          onFileAttach={onFileAttach}
          onFileRemove={onFileRemove}
          disabled={false}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}



/**
 * @component ChatHeader
 * @description Optional header component for chat sessions
 */
export const ChatHeader: React.FC<{
  session: ChatSession
  className?: string
}> = ({ session, className }) => {
  return (
    <div className={cn(
      "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      "p-3 sm:p-4",
      className
    )}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm sm:text-base truncate">
            {session.title}
          </h2>
          <p className="text-xs text-muted-foreground">
            {session.messages.length} messages
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * @component MobileChatContainer
 * @description Container component optimized for mobile chat experience
 */
export const MobileChatContainer: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div className={cn(
      "flex flex-col h-full",
      // Mobile-specific optimizations
      "overscroll-behavior-none", // Prevent pull-to-refresh
      "touch-manipulation", // Optimize touch interactions
      className
    )}>
      {children}
    </div>
  )
}