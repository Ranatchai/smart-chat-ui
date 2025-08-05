/**
 * @fileoverview Session List Component
 * 
 * This component displays a list of chat sessions with selection and deletion functionality.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { useState } from 'react'
import type { ChatSession } from '../../types'
import { SessionItem } from './SessionItem'
import { cn } from '../../lib/utils'

/**
 * @interface SessionListProps
 * @description Props for the SessionList component
 */
export interface SessionListProps {
  /** Array of chat sessions */
  sessions: ChatSession[]
  /** Currently selected session */
  currentSession: ChatSession | null
  /** Callback when a session is selected */
  onSessionSelect: (session: ChatSession) => void
  /** Callback to delete a session */
  onDeleteSession: (sessionId: string) => void
  /** Loading state */
  isLoading?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * @component SessionList
 * @description Displays a scrollable list of chat sessions
 * 
 * @param {SessionListProps} props - Component props
 * @returns {JSX.Element} Rendered SessionList component
 */
export function SessionList({
  sessions,
  currentSession,
  onSessionSelect,
  onDeleteSession,
  isLoading = false,
  className
}: SessionListProps) {
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null)

  /**
   * Handle session deletion with loading state
   */
  const handleDeleteSession = async (sessionId: string) => {
    setDeletingSessionId(sessionId)
    try {
      await onDeleteSession(sessionId)
    } finally {
      setDeletingSessionId(null)
    }
  }

  // Show empty state if no sessions
  if (sessions.length === 0) {
    return (
      <div className={cn('flex-1 flex items-center justify-center p-8', className)}>
        <div className="text-center text-gray-500">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <p className="text-sm font-medium">No conversations yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Start a new chat to begin
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn('flex-1 overflow-y-auto', className)}
      role="list"
      aria-label="Chat sessions"
    >
      <div className="p-2 space-y-1">
        {sessions.map((session) => (
          <SessionItem
            key={session.id}
            session={session}
            isSelected={currentSession?.id === session.id}
            onSelect={() => onSessionSelect(session)}
            onDelete={() => handleDeleteSession(session.id)}
            isDeleting={deletingSessionId === session.id}
            disabled={isLoading}
          />
        ))}
      </div>
    </div>
  )
}