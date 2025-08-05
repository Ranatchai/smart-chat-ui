/**
 * @fileoverview ChatMain Component
 * 
 * Main chat area component that handles the chat messages display and input area.
 * This is a simpler version compared to ResponsiveChatMain, focused on core functionality.
 */

import React from 'react'
import { ChatMessages } from './ChatMessages'
import { ChatInput } from './ChatInput'
import { EmptyState } from './EmptyState'
import type { ChatSession } from '@/types'

interface ChatMainProps {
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
 * @component ChatMain
 * @description Main chat area component for message display and input
 */
export const ChatMain: React.FC<ChatMainProps> = ({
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