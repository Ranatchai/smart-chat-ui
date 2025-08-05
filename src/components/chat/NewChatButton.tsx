/**
 * @fileoverview New Chat Button Component
 * 
 * This component provides a button for creating new chat conversations
 * with appropriate loading states and accessibility features.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'

/**
 * @interface NewChatButtonProps
 * @description Props for the NewChatButton component
 */
export interface NewChatButtonProps {
  /** Callback when the button is clicked */
  onClick: () => void
  /** Whether the button is disabled */
  disabled?: boolean
  /** Whether a new chat is being created */
  isLoading?: boolean
  /** Additional CSS classes */
  className?: string
  /** Button variant */
  variant?: 'default' | 'outline' | 'ghost'
  /** Button size */
  size?: 'sm' | 'md' | 'lg'
}

/**
 * @component NewChatButton
 * @description Button component for creating new chat conversations
 * 
 * @param {NewChatButtonProps} props - Component props
 * @returns {JSX.Element} Rendered NewChatButton component
 */
export function NewChatButton({
  onClick,
  disabled = false,
  isLoading = false,
  className,
  variant = 'default',
  size = 'md'
}: NewChatButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || isLoading}
      variant={variant}
      size={size}
      className={cn(
        'flex items-center gap-2 font-medium transition-all duration-200',
        'focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        className
      )}
      aria-label="Start new chat conversation"
    >
      {isLoading ? (
        <>
          {/* Loading spinner */}
          <svg
            className="w-4 h-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Creating...</span>
        </>
      ) : (
        <>
          {/* Plus icon */}
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>New Chat</span>
        </>
      )}
    </Button>
  )
}

/**
 * @component CompactNewChatButton
 * @description Compact version of the new chat button for mobile/small spaces
 * 
 * @param {Omit<NewChatButtonProps, 'size' | 'variant'>} props - Component props
 * @returns {JSX.Element} Rendered compact NewChatButton component
 */
export function CompactNewChatButton({
  onClick,
  disabled = false,
  isLoading = false,
  className
}: Omit<NewChatButtonProps, 'size' | 'variant'>) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || isLoading}
      variant="ghost"
      size="sm"
      className={cn(
        'w-8 h-8 p-0 rounded-full',
        'hover:bg-gray-100 focus:ring-2 focus:ring-blue-500',
        className
      )}
      aria-label="Start new chat conversation"
    >
      {isLoading ? (
        <svg
          className="w-4 h-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      )}
    </Button>
  )
}