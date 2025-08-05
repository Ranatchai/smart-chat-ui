/**
 * @fileoverview Session Item Component
 * 
 * This component represents a single chat session in the session list,
 * with selection and deletion functionality.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import React, { useState } from 'react'
import type { ChatSession } from '../../types'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'

/**
 * @interface SessionItemProps
 * @description Props for the SessionItem component
 */
export interface SessionItemProps {
  /** The chat session to display */
  session: ChatSession
  /** Whether this session is currently selected */
  isSelected: boolean
  /** Callback when the session is selected */
  onSelect: () => void
  /** Callback when the session should be deleted */
  onDelete: () => void
  /** Whether the session is being deleted */
  isDeleting?: boolean
  /** Whether the item is disabled */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * @component SessionItem
 * @description Individual session item with hover actions
 * 
 * @param {SessionItemProps} props - Component props
 * @returns {JSX.Element} Rendered SessionItem component
 */
export function SessionItem({
  session,
  isSelected,
  onSelect,
  onDelete,
  isDeleting = false,
  disabled = false,
  className
}: SessionItemProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  /**
   * Handle delete button click
   */
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (showDeleteConfirm) {
      onDelete()
      setShowDeleteConfirm(false)
    } else {
      setShowDeleteConfirm(true)
    }
  }

  /**
   * Handle cancel delete
   */
  const handleCancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowDeleteConfirm(false)
  }

  /**
   * Format the session date for display
   */
  const formatDate = (date: Date): string => {
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' })
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
    }
  }

  /**
   * Get preview text from the last message
   */
  const getPreviewText = (): string => {
    if (session.messages.length === 0) {
      return 'New conversation'
    }

    const lastMessage = session.messages[session.messages.length - 1]
    if (!lastMessage) {
      return 'No messages'
    }

    if (typeof lastMessage.content === 'string') {
      return lastMessage.content.slice(0, 60) + (lastMessage.content.length > 60 ? '...' : '')
    } else if (Array.isArray(lastMessage.content)) {
      const textContent = lastMessage.content.find(c => c.type === 'input_text')
      if (textContent?.text) {
        return textContent.text.slice(0, 60) + (textContent.text.length > 60 ? '...' : '')
      }
    }

    return 'No messages'
  }

  return (
    <div
      className={cn(
        'group relative rounded-lg p-3 cursor-pointer transition-all duration-200',
        'border border-transparent hover:border-gray-200',
        isSelected
          ? 'bg-blue-50 border-blue-200 shadow-sm'
          : 'hover:bg-gray-50',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onClick={disabled ? undefined : onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setShowDeleteConfirm(false)
      }}
      role="listitem"
      aria-selected={isSelected}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (!disabled) onSelect()
        }
      }}
    >
      {/* Main content */}
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className={cn(
              'text-sm font-medium truncate',
              isSelected ? 'text-blue-900' : 'text-gray-900'
            )}>
              {session.title}
            </h3>
            <span className={cn(
              'text-xs ml-2 flex-shrink-0',
              isSelected ? 'text-blue-600' : 'text-gray-500'
            )}>
              {formatDate(session.createdAt)}
            </span>
          </div>

          <p className={cn(
            'text-xs truncate',
            isSelected ? 'text-blue-700' : 'text-gray-600'
          )}>
            {getPreviewText()}
          </p>

          {/* Message count indicator */}
          {session.messages.length > 0 && (
            <div className="flex items-center mt-2">
              <span className={cn(
                'text-xs px-2 py-1 rounded-full',
                isSelected
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600'
              )}>
                {session.messages.length} message{session.messages.length !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        {/* Delete button */}
        {(isHovered || showDeleteConfirm) && !disabled && (
          <div className="ml-2 flex items-center gap-1">
            {showDeleteConfirm ? (
              <>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteClick}
                  disabled={isDeleting}
                  className="h-6 px-2 text-xs"
                  aria-label="Confirm delete"
                >
                  {isDeleting ? (
                    <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    '✓'
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelDelete}
                  className="h-6 px-2 text-xs"
                  aria-label="Cancel delete"
                >
                  ✕
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDeleteClick}
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Delete session"
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}