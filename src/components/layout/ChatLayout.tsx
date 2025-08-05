/**
 * @fileoverview ChatLayout Component
 * 
 * Main layout component that provides responsive structure for the chat application.
 * Handles mobile sidebar collapsing and responsive breakpoints.
 */

import React, { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ChatLayoutProps {
  sidebar: React.ReactNode
  main: React.ReactNode
  className?: string
}

/**
 * @component ChatLayout
 * @description Responsive layout with collapsible sidebar for mobile devices
 */
export const ChatLayout: React.FC<ChatLayoutProps> = ({
  sidebar,
  main,
  className
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Check if we're on mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768) // md breakpoint
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobile && isSidebarOpen) {
        const target = event.target as Element
        if (!target.closest('[data-sidebar]') && !target.closest('[data-sidebar-trigger]')) {
          setIsSidebarOpen(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMobile, isSidebarOpen])

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isSidebarOpen])

  return (
    <div className={cn('flex h-screen bg-background', className)}>
      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        data-sidebar
        className={cn(
          'flex flex-col bg-muted/50 border-r transition-all duration-300 ease-in-out z-50',
          // Desktop: always visible, fixed width
          'md:relative md:translate-x-0 md:w-80',
          // Mobile: overlay when open, hidden when closed
          'fixed inset-y-0 left-0 w-80 max-w-[85vw]',
          isMobile && !isSidebarOpen && '-translate-x-full',
          isMobile && isSidebarOpen && 'translate-x-0'
        )}
      >
        {/* Mobile header with close button */}
        {isMobile && (
          <div className="flex items-center justify-between p-4 border-b md:hidden">
            <h2 className="font-semibold">Chat Sessions</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(false)}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Sidebar content */}
        <div className="flex-1 overflow-hidden">
          {sidebar}
        </div>
      </aside>

      {/* Main content area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile header with menu button */}
        {isMobile && (
          <header className="flex items-center gap-3 p-4 border-b bg-background md:hidden">
            <Button
              data-sidebar-trigger
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(true)}
              className="h-8 w-8 p-0"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <h1 className="font-semibold truncate">Chat</h1>
          </header>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-0">
          {main}
        </div>
      </main>
    </div>
  )
}

/**
 * @component MobileHeader
 * @description Mobile-specific header component
 */
export const MobileHeader: React.FC<{
  title: string
  onMenuClick: () => void
  actions?: React.ReactNode
}> = ({ title, onMenuClick, actions }) => {
  return (
    <header className="flex items-center gap-3 p-4 border-b bg-background md:hidden">
      <Button
        variant="ghost"
        size="sm"
        onClick={onMenuClick}
        className="h-8 w-8 p-0 touch-manipulation"
      >
        <Menu className="h-4 w-4" />
      </Button>
      <h1 className="font-semibold truncate flex-1">{title}</h1>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  )
}