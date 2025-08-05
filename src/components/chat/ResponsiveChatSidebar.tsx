/**
 * @fileoverview ResponsiveChatSidebar Component
 * 
 * Responsive sidebar component that adapts to different screen sizes
 * with collapsible behavior on mobile devices.
 */

import React, { useState, useEffect } from 'react'
import { Plus, MessageSquare, Trash2, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { MobileSettingsDialog } from './MobileSettingsDialog'

interface ChatSession {
  id: string
  title: string
  messages: any[]
  createdAt: Date
  previousResponseId?: string
}

interface ResponsiveChatSidebarProps {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onSessionSelect: (session: ChatSession) => void
  onNewChat: () => void
  onDeleteSession: (sessionId: string) => void
  // Settings props
  apiKey: string
  onApiKeyChange: (key: string) => void
  model: string
  onModelChange: (model: string) => void
  temperature: number
  onTemperatureChange: (temp: number) => void
  enableWebSearch: boolean
  onWebSearchToggle: (enabled: boolean) => void
  models: Array<{
    id: string
    name: string
    description: string
    supportsTemperature: boolean
  }>
  isApiKeyValid: boolean
  onValidateApiKey: () => void
  onClearApiKey: () => void
}

/**
 * @component ResponsiveChatSidebar
 * @description Sidebar with responsive behavior and touch-friendly controls
 */
export const ResponsiveChatSidebar: React.FC<ResponsiveChatSidebarProps> = ({
  sessions,
  currentSession,
  onSessionSelect,
  onNewChat,
  onDeleteSession,
  apiKey,
  onApiKeyChange,
  model,
  onModelChange,
  temperature,
  onTemperatureChange,
  enableWebSearch,
  onWebSearchToggle,
  models,
  isApiKeyValid,
  onValidateApiKey,
  onClearApiKey
}) => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm sm:text-base">Chat Sessions</h2>
          <MobileSettingsDialog
            apiKey={apiKey}
            onApiKeyChange={onApiKeyChange}
            model={model}
            onModelChange={onModelChange}
            temperature={temperature}
            onTemperatureChange={onTemperatureChange}
            enableWebSearch={enableWebSearch}
            onWebSearchToggle={onWebSearchToggle}
            models={models}
            isApiKeyValid={isApiKeyValid}
            onValidateApiKey={onValidateApiKey}
            onClearApiKey={onClearApiKey}
          />
        </div>

        {/* New Chat Button */}
        <Button
          onClick={onNewChat}
          className={cn(
            "w-full justify-start gap-2 touch-manipulation",
            "min-h-[44px] sm:min-h-0 sm:h-10" // Touch-friendly height
          )}
          size="sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </Button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No chat sessions yet</p>
            <p className="text-xs mt-1">Create a new chat to get started</p>
          </div>
        ) : (
          <div className="p-2 sm:p-3 space-y-1">
            {sessions.map((session) => (
              <SessionItem
                key={session.id}
                session={session}
                isActive={currentSession?.id === session.id}
                onSelect={() => onSessionSelect(session)}
                onDelete={() => onDeleteSession(session.id)}
                isMobile={isMobile}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer - API Key Status */}
      <div className="p-3 sm:p-4 border-t">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <div className={cn(
            "w-2 h-2 rounded-full",
            isApiKeyValid ? "bg-green-500" : "bg-red-500"
          )} />
          <span>
            {isApiKeyValid ? "API Key Valid" : "API Key Required"}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * @component SessionItem
 * @description Individual session item with responsive design
 */
const SessionItem: React.FC<{
  session: ChatSession
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
  isMobile: boolean
}> = ({ session, isActive, onSelect, onDelete, isMobile }) => {
  const [showDeleteButton, setShowDeleteButton] = useState(false)

  const handleLongPress = () => {
    if (isMobile) {
      setShowDeleteButton(true)
    }
  }

  return (
    <div
      className={cn(
        "group relative rounded-lg transition-colors",
        "min-h-[44px] sm:min-h-0", // Touch-friendly height
        isActive
          ? "bg-primary/10 border border-primary/20"
          : "hover:bg-muted/50"
      )}
    >
      <button
        onClick={onSelect}
        onTouchStart={handleLongPress}
        className={cn(
          "w-full text-left p-3 sm:p-2 rounded-lg transition-colors touch-manipulation",
          "flex items-center gap-2"
        )}
      >
        <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-60" />
        <div className="flex-1 min-w-0">
          <div className={cn(
            "font-medium truncate text-sm",
            isActive ? "text-primary" : "text-foreground"
          )}>
            {session.title}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {session.messages.length} messages
          </div>
        </div>
      </button>

      {/* Delete button - always visible on mobile when activated, hover on desktop */}
      <Button
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        variant="ghost"
        size="sm"
        className={cn(
          "absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 touch-manipulation",
          "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20",
          isMobile && showDeleteButton ? "opacity-100" : "opacity-0 group-hover:opacity-100",
          "transition-opacity"
        )}
        title="Delete session"
      >
        <Trash2 className="w-3 h-3" />
      </Button>

      {/* Mobile: tap outside to hide delete button */}
      {isMobile && showDeleteButton && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowDeleteButton(false)}
        />
      )}
    </div>
  )
}