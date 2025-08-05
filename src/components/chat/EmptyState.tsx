/**
 * @fileoverview EmptyState Component
 * 
 * Empty state component displayed when no chat session is selected.
 * Provides helpful information and guidance for users.
 */

import React from 'react'
import { MessageSquare, Bot } from 'lucide-react'

/**
 * @component EmptyState
 * @description Empty state when no chat session is selected
 */
export const EmptyState: React.FC = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div className="text-center max-w-md mx-auto">
        <div className="mb-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
            <MessageSquare className="w-8 h-8 sm:w-10 sm:h-10 text-muted-foreground" />
          </div>
        </div>

        <h3 className="text-lg sm:text-xl font-semibold mb-2 text-foreground">
          Welcome to Chat
        </h3>

        <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
          Select an existing chat session from the sidebar or create a new one to start chatting with the AI assistant.
        </p>

        <div className="space-y-3 text-xs sm:text-sm text-muted-foreground">
          <div className="flex items-center gap-2 justify-center">
            <Bot className="w-4 h-4" />
            <span>AI-powered conversations</span>
          </div>
          <div className="flex items-center gap-2 justify-center">
            <MessageSquare className="w-4 h-4" />
            <span>File attachments supported</span>
          </div>
        </div>

        {/* Mobile-specific hint */}
        <div className="mt-6 p-3 bg-muted/50 rounded-lg sm:hidden">
          <p className="text-xs text-muted-foreground">
            💡 Tap the menu button in the top-left to access chat sessions and settings
          </p>
        </div>
      </div>
    </div>
  )
}