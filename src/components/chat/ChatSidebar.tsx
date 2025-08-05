/**
 * @fileoverview Chat Sidebar Component
 * 
 * This component provides the main sidebar interface for chat session management,
 * including session navigation, new chat creation, and settings access.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import type { ChatSession } from '../../types'
import type { AppSettings } from '../../types'
import { SessionList } from './SessionList'
import { NewChatButton } from './NewChatButton'
import { cn } from '../../lib/utils'

/**
 * @interface ChatSidebarProps
 * @description Props for the ChatSidebar component
 */
export interface ChatSidebarProps {
  /** Array of chat sessions */
  sessions: ChatSession[]
  /** Currently selected session */
  currentSession: ChatSession | null
  /** Callback when a session is selected */
  onSessionSelect: (session: ChatSession) => void
  /** Callback to create a new chat */
  onNewChat: () => void
  /** Callback to delete a session */
  onDeleteSession: (sessionId: string) => void
  /** Current application settings */
  settings: AppSettings
  /** Callback when settings change */
  onSettingsChange: (settings: Partial<AppSettings>) => void
  /** Whether the sidebar is collapsed (mobile) */
  isCollapsed?: boolean
  /** Callback to toggle sidebar visibility */
  onToggle?: () => void
  /** Additional CSS classes */
  className?: string
  /** Loading state */
  isLoading?: boolean
}

/**
 * @component ChatSidebar
 * @description Main sidebar component for chat session management
 * 
 * @param {ChatSidebarProps} props - Component props
 * @returns {JSX.Element} Rendered ChatSidebar component
 */
export function ChatSidebar({
  sessions,
  currentSession,
  onSessionSelect,
  onNewChat,
  onDeleteSession,
  settings: _settings,
  onSettingsChange: _onSettingsChange,
  isCollapsed = false,
  onToggle,
  className,
  isLoading = false
}: ChatSidebarProps) {
  return (
    <div
      className={cn(
        'flex flex-col h-full bg-gray-50 border-r border-gray-200',
        'transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-0 overflow-hidden' : 'w-80',
        'sm:w-80 sm:block', // Always show on desktop
        className
      )}
      role="navigation"
      aria-label="Chat sessions"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          Chats
        </h2>
        {onToggle && (
          <button
            onClick={onToggle}
            className="sm:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label={isCollapsed ? 'Open sidebar' : 'Close sidebar'}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isCollapsed ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              )}
            </svg>
          </button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <NewChatButton
          onClick={onNewChat}
          disabled={isLoading}
          className="w-full"
        />
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-hidden">
        <SessionList
          sessions={sessions}
          currentSession={currentSession}
          onSessionSelect={onSessionSelect}
          onDeleteSession={onDeleteSession}
          isLoading={isLoading}
        />
      </div>

      {/* Settings Section */}
      <div className="p-4 border-t border-gray-200">
        <button
          className={cn(
            'w-full flex items-center gap-3 p-3 rounded-lg',
            'text-left text-gray-700 hover:bg-gray-100',
            'transition-colors duration-200',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
          )}
          onClick={() => {
            // This will be handled by the parent component
            // For now, we'll just log to indicate settings should open
            console.log('Settings clicked')
          }}
          aria-label="Open settings"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="text-sm font-medium">Settings</span>
        </button>
      </div>
    </div>
  )
}