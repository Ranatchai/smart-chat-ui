/**
 * @fileoverview Main Application Component
 * 
 * This is the root component that integrates all chat functionality with proper
 * error boundaries, context providers, and application initialization.
 */

import { Suspense } from 'react'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { ChatProvider } from './contexts/ChatContext'
import { ChatApp } from './components/ChatApp'
import { LoadingIndicator } from './components/chat/LoadingIndicator'
import './App.css'

/**
 * @component App
 * @description Main application component with error boundaries and providers
 */
function App() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Log error to console and potentially to error reporting service
        console.error('Application error:', error, errorInfo)

        // In production, you might want to send this to an error reporting service
        if (import.meta.env.PROD) {
          // Example: Sentry.captureException(error, { extra: errorInfo })
        }
      }}
    >
      <ChatProvider>
        <Suspense
          fallback={
            <div className="h-screen flex items-center justify-center">
              <LoadingIndicator isLoading={true} message="Loading application..." />
            </div>
          }
        >
          <ChatApp />
        </Suspense>
      </ChatProvider>
    </ErrorBoundary>
  )
}

export default App