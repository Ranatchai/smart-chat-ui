/**
 * @fileoverview ChatApp Component
 * 
 * Main chat application component that uses the ChatContext for state management
 * and integrates all major components with proper error handling.
 */

import React, { useEffect, useState } from 'react'
import { ChatLayout } from './layout/ChatLayout'
import { ResponsiveChatSidebar } from './chat/ResponsiveChatSidebar'
import { ResponsiveChatMain } from './chat/ResponsiveChatMain'
import { StorageMonitor } from './common/StorageMonitor'
import { AsyncErrorBoundary } from './common/ErrorBoundary'
import { useChatContext } from '@/contexts/ChatContext'

/**
 * @component ChatApp
 * @description Main chat application with context integration
 */
export const ChatApp: React.FC = () => {
  const {
    sessions,
    currentSession,
    isLoading,
    isGeneratingImage,
    settings,
    models,
    isApiKeyValid,
    inputMessage,
    attachedFiles,
    actions
  } = useChatContext()

  const [isInitialized, setIsInitialized] = useState(false)

  // Application initialization
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing chat application...')

        // Validate API key if it exists
        if (settings.apiKey) {
          await actions.validateApiKey()
        }

        setIsInitialized(true)
        console.log('Chat application initialized successfully')
      } catch (error) {
        console.error('Failed to initialize application:', error)
        setIsInitialized(true) // Still show the app even if initialization fails
      }
    }

    initializeApp()
  }, [settings.apiKey, actions])

  // Show loading state during initialization
  if (!isInitialized) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Initializing application...</p>
        </div>
      </div>
    )
  }

  // Sidebar component with error boundary
  const sidebarComponent = (
    <AsyncErrorBoundary
      onError={(error) => {
        console.error('Sidebar error:', error)
      }}
    >
      <ResponsiveChatSidebar
        sessions={sessions}
        currentSession={currentSession}
        onSessionSelect={actions.selectSession}
        onNewChat={actions.createSession}
        onDeleteSession={actions.deleteSession}
        apiKey={settings.apiKey}
        onApiKeyChange={(key) => actions.updateSettings({ apiKey: key })}
        model={settings.model}
        onModelChange={(model) => actions.updateSettings({ model })}
        temperature={settings.temperature}
        onTemperatureChange={(temperature) => actions.updateSettings({ temperature })}
        enableWebSearch={settings.enableWebSearch}
        onWebSearchToggle={(enabled) => actions.updateSettings({ enableWebSearch: enabled })}
        models={models}
        isApiKeyValid={isApiKeyValid}
        onValidateApiKey={actions.validateApiKey}
        onClearApiKey={actions.clearApiKey}
      />
    </AsyncErrorBoundary>
  )

  // Main chat component with error boundary
  const mainComponent = (
    <AsyncErrorBoundary
      onError={(error) => {
        console.error('Main chat error:', error)
      }}
    >
      <ResponsiveChatMain
        currentSession={currentSession}
        inputMessage={inputMessage}
        onInputChange={actions.setInputMessage}
        onSendMessage={() => actions.sendMessage(inputMessage, attachedFiles)}
        onImageGenerate={() => actions.generateImage(inputMessage)}
        attachedFiles={attachedFiles}
        onFileAttach={actions.attachFiles}
        onFileRemove={actions.removeFile}
        isLoading={isLoading}
        isGeneratingImage={isGeneratingImage}
      />
    </AsyncErrorBoundary>
  )

  return (
    <div className="app h-screen">
      <ChatLayout
        sidebar={sidebarComponent}
        main={mainComponent}
        className="h-full"
      />

      {/* Storage monitoring */}
      <StorageMonitor />

      {/* Development status indicator */}
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-green-100 border border-green-300 rounded-lg p-3 shadow-lg">
            <div className="text-green-800 text-sm font-medium">
              ✅ Application Integration Complete
            </div>
            <div className="text-green-700 text-xs mt-1">
              Sessions: {sessions.length} | Current: {currentSession?.title || 'None'}
            </div>
            <div className="text-green-700 text-xs">
              API Key: {isApiKeyValid ? '✅ Valid' : '❌ Invalid'} | Model: {settings.model}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * @component AppInitializer
 * @description Handles application initialization and loading states
 */
export const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const initialize = async () => {
      try {
        // Simulate initialization delay
        await new Promise(resolve => setTimeout(resolve, 500))

        // Check for required browser features
        if (!window.localStorage) {
          throw new Error('LocalStorage is not supported in this browser')
        }

        if (!window.sessionStorage) {
          throw new Error('SessionStorage is not supported in this browser')
        }

        setIsLoading(false)
      } catch (err) {
        setError(err as Error)
        setIsLoading(false)
      }
    }

    initialize()
  }, [])

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading application...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-4">
          <div className="text-destructive text-xl mb-4">⚠️</div>
          <h2 className="text-lg font-semibold mb-2">Initialization Failed</h2>
          <p className="text-muted-foreground mb-4">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Reload Application
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}