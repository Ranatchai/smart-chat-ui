/**
 * @fileoverview ResponsiveApp Component
 * 
 * Main application component with comprehensive responsive design,
 * keyboard navigation, and cross-device compatibility.
 */

import React, { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { ChatLayout } from './ChatLayout'
import { ResponsiveChatSidebar } from '../chat/ResponsiveChatSidebar'
import { ResponsiveChatMain } from '../chat/ResponsiveChatMain'
import { PrintButton } from '../common/PrintButton'
import { useKeyboardNavigation, useFocusManagement } from '@/hooks/useKeyboardNavigation'
import type { ChatSession } from '@/types'

interface ResponsiveAppProps {
  // Chat state
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onSessionSelect: (session: ChatSession) => void
  onNewChat: () => void
  onDeleteSession: (sessionId: string) => void

  // Message handling
  inputMessage: string
  onInputChange: (value: string) => void
  onSendMessage: () => void
  onImageGenerate: () => void
  attachedFiles: File[]
  onFileAttach: (files: File[]) => void
  onFileRemove: (index: number) => void
  isLoading: boolean
  isGeneratingImage: boolean

  // Settings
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
 * @component ResponsiveApp
 * @description Main application component with responsive design and keyboard navigation
 */
export const ResponsiveApp: React.FC<ResponsiveAppProps> = ({
  sessions,
  currentSession,
  onSessionSelect,
  onNewChat,
  onDeleteSession,
  inputMessage,
  onInputChange,
  onSendMessage,
  onImageGenerate,
  attachedFiles,
  onFileAttach,
  onFileRemove,
  isLoading,
  isGeneratingImage,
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { focusInput } = useFocusManagement()

  // Detect device type
  useEffect(() => {
    const updateDeviceType = () => {
      const width = window.innerWidth
      if (width < 768) {
        setDeviceType('mobile')
      } else if (width < 1024) {
        setDeviceType('tablet')
      } else {
        setDeviceType('desktop')
      }
    }

    updateDeviceType()
    window.addEventListener('resize', updateDeviceType)
    return () => window.removeEventListener('resize', updateDeviceType)
  }, [])

  // Session navigation helpers
  const selectPreviousSession = () => {
    if (!currentSession || sessions.length === 0) return
    const currentIndex = sessions.findIndex(s => s.id === currentSession.id)
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : sessions.length - 1
    onSessionSelect(sessions[previousIndex])
  }

  const selectNextSession = () => {
    if (!currentSession || sessions.length === 0) return
    const currentIndex = sessions.findIndex(s => s.id === currentSession.id)
    const nextIndex = currentIndex < sessions.length - 1 ? currentIndex + 1 : 0
    onSessionSelect(sessions[nextIndex])
  }

  // Keyboard navigation
  useKeyboardNavigation({
    onNewChat,
    onToggleSidebar: () => setIsSidebarOpen(!isSidebarOpen),
    onFocusInput: focusInput,
    onSendMessage: () => {
      if (inputMessage.trim() && !isLoading) {
        onSendMessage()
      }
    },
    onEscape: () => {
      if (isSidebarOpen && deviceType === 'mobile') {
        setIsSidebarOpen(false)
      }
    },
    onSelectPreviousSession: selectPreviousSession,
    onSelectNextSession: selectNextSession,
    enabled: true
  })

  // Handle session selection and close mobile sidebar
  const handleSessionSelect = (session: ChatSession) => {
    onSessionSelect(session)
    if (deviceType === 'mobile') {
      setIsSidebarOpen(false)
    }
  }

  // Sidebar component
  const sidebarComponent = (
    <ResponsiveChatSidebar
      sessions={sessions}
      currentSession={currentSession}
      onSessionSelect={handleSessionSelect}
      onNewChat={onNewChat}
      onDeleteSession={onDeleteSession}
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
  )

  // Main chat component
  const mainComponent = (
    <div className="flex flex-col h-full relative">
      <ResponsiveChatMain
        currentSession={currentSession}
        inputMessage={inputMessage}
        onInputChange={onInputChange}
        onSendMessage={onSendMessage}
        onImageGenerate={onImageGenerate}
        attachedFiles={attachedFiles}
        onFileAttach={onFileAttach}
        onFileRemove={onFileRemove}
        isLoading={isLoading}
        isGeneratingImage={isGeneratingImage}
      />

      {/* Print button - positioned for different device types */}
      {currentSession && currentSession.messages.length > 0 && (
        <div className={cn(
          "absolute z-10",
          deviceType === 'mobile'
            ? "bottom-20 right-4"
            : "bottom-4 right-4"
        )}>
          <PrintButton
            session={currentSession}
            className="shadow-lg"
          />
        </div>
      )}
    </div>
  )

  return (
    <div className={cn(
      "h-screen bg-background",
      // Prevent overscroll on mobile
      "overscroll-behavior-none",
      // Optimize for touch
      "touch-manipulation"
    )}>
      <ChatLayout
        sidebar={sidebarComponent}
        main={mainComponent}
        className="h-full"
      />

      {/* Keyboard shortcuts help - desktop only */}
      {deviceType === 'desktop' && (
        <KeyboardShortcutsHelp />
      )}

      {/* Device-specific optimizations */}
      <DeviceOptimizations deviceType={deviceType} />
    </div>
  )
}

/**
 * @component KeyboardShortcutsHelp
 * @description Shows keyboard shortcuts for desktop users
 */
const KeyboardShortcutsHelp: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const target = e.target as HTMLElement
        const isInputElement = target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.contentEditable === 'true'

        if (!isInputElement) {
          e.preventDefault()
          setIsVisible(!isVisible)
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isVisible])

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 left-4 text-xs text-muted-foreground">
        Press <kbd className="px-1 py-0.5 bg-muted rounded">?</kbd> for shortcuts
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border rounded-lg p-6 max-w-md mx-4">
        <h3 className="font-semibold mb-4">Keyboard Shortcuts</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>New chat</span>
            <kbd className="px-2 py-1 bg-muted rounded">Ctrl+N</kbd>
          </div>
          <div className="flex justify-between">
            <span>Toggle sidebar</span>
            <kbd className="px-2 py-1 bg-muted rounded">Ctrl+B</kbd>
          </div>
          <div className="flex justify-between">
            <span>Focus input</span>
            <kbd className="px-2 py-1 bg-muted rounded">/</kbd>
          </div>
          <div className="flex justify-between">
            <span>Send message</span>
            <kbd className="px-2 py-1 bg-muted rounded">Ctrl+Enter</kbd>
          </div>
          <div className="flex justify-between">
            <span>Previous session</span>
            <kbd className="px-2 py-1 bg-muted rounded">Shift+↑</kbd>
          </div>
          <div className="flex justify-between">
            <span>Next session</span>
            <kbd className="px-2 py-1 bg-muted rounded">Shift+↓</kbd>
          </div>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="mt-4 w-full py-2 bg-primary text-primary-foreground rounded"
        >
          Close
        </button>
      </div>
    </div>
  )
}

/**
 * @component DeviceOptimizations
 * @description Applies device-specific optimizations
 */
const DeviceOptimizations: React.FC<{ deviceType: 'mobile' | 'tablet' | 'desktop' }> = ({ deviceType }) => {
  useEffect(() => {
    // Mobile-specific optimizations
    if (deviceType === 'mobile') {
      // Prevent zoom on input focus (iOS)
      const viewport = document.querySelector('meta[name="viewport"]')
      if (viewport) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
      }

      // Prevent pull-to-refresh
      document.body.style.overscrollBehavior = 'none'

      // Optimize scrolling
      document.body.style.webkitOverflowScrolling = 'touch'
    } else {
      // Reset viewport for desktop/tablet
      const viewport = document.querySelector('meta[name="viewport"]')
      if (viewport) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1')
      }
    }

    return () => {
      // Cleanup
      document.body.style.overscrollBehavior = ''
      document.body.style.webkitOverflowScrolling = ''
    }
  }, [deviceType])

  return null
}