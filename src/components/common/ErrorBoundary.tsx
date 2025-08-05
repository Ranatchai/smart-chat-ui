/**
 * @fileoverview ErrorBoundary Component
 * 
 * React error boundary component for catching and displaying component errors gracefully.
 * Provides error recovery mechanisms and user-friendly error messages.
 */

import React, { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Bug, Copy, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Error logging service
interface ErrorLog {
  timestamp: Date
  error: Error
  errorInfo: ErrorInfo
  userAgent: string
  url: string
}

class ErrorLogger {
  private static logs: ErrorLog[] = []

  static log(error: Error, errorInfo: ErrorInfo): void {
    const errorLog: ErrorLog = {
      timestamp: new Date(),
      error,
      errorInfo,
      userAgent: navigator.userAgent,
      url: window.location.href
    }

    this.logs.push(errorLog)

    // Keep only last 10 errors to prevent memory issues
    if (this.logs.length > 10) {
      this.logs = this.logs.slice(-10)
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      console.group('🐛 Error Boundary Caught Error')
      console.error('Error:', error)
      console.error('Error Info:', errorInfo)
      console.error('Component Stack:', errorInfo.componentStack)
      console.error('Full Log:', errorLog)
      console.groupEnd()
    }

    // In production, you could send to error reporting service
    // Example: Sentry, LogRocket, etc.
    if (import.meta.env.PROD) {
      // sendToErrorReportingService(errorLog)
    }
  }

  static getLogs(): ErrorLog[] {
    return [...this.logs]
  }

  static clearLogs(): void {
    this.logs = []
  }
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
  retryCount: number
  copied: boolean
}

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  maxRetries?: number
  resetOnPropsChange?: boolean
  resetKeys?: Array<string | number>
}

/**
 * @component ErrorBoundary
 * @description Catches and displays component errors gracefully
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private resetTimeoutId: number | null = null

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      retryCount: 0,
      copied: false
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error
    }
  }

  override componentDidUpdate(prevProps: ErrorBoundaryProps) {
    const { resetOnPropsChange, resetKeys } = this.props
    const { hasError } = this.state

    // Reset error boundary when resetKeys change
    if (hasError && resetOnPropsChange && resetKeys) {
      const prevResetKeys = prevProps.resetKeys || []
      const hasResetKeyChanged = resetKeys.some((key, index) =>
        key !== prevResetKeys[index]
      )

      if (hasResetKeyChanged) {
        this.setState({ hasError: false, retryCount: 0 })
      }
    }
  }

  override componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId)
    }
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error using our error logger
    ErrorLogger.log(error, errorInfo)

    this.setState({
      error,
      errorInfo
    })

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  handleRetry = () => {
    const { maxRetries = 3 } = this.props
    const { retryCount } = this.state

    if (retryCount < maxRetries) {
      this.setState({
        hasError: false,
        retryCount: retryCount + 1,
        copied: false
      })
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleCopyError = async () => {
    const { error, errorInfo } = this.state
    if (!error) return

    const errorText = `Error: ${error.message}\n\nStack: ${error.stack}\n\nComponent Stack: ${errorInfo?.componentStack || 'N/A'}\n\nURL: ${window.location.href}\nUser Agent: ${navigator.userAgent}\nTimestamp: ${new Date().toISOString()}`

    try {
      await navigator.clipboard.writeText(errorText)
      this.setState({ copied: true })

      // Reset copied state after 2 seconds
      this.resetTimeoutId = window.setTimeout(() => {
        this.setState({ copied: false })
      }, 2000)
    } catch (err) {
      console.error('Failed to copy error to clipboard:', err)
    }
  }

  override render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      const { maxRetries = 3 } = this.props
      const { retryCount, copied } = this.state
      const canRetry = retryCount < maxRetries

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
          <div className="max-w-md w-full text-center">
            <div className="mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
            </div>

            <h1 className="text-xl font-semibold mb-2 text-foreground">
              Something went wrong
            </h1>

            <p className="text-muted-foreground mb-6 leading-relaxed">
              An unexpected error occurred while loading the application.
              {canRetry ? ' You can try again or reload the page.' : ' Please reload the page or contact support.'}
            </p>

            {/* Retry count indicator */}
            {retryCount > 0 && (
              <div className="mb-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Retry attempt {retryCount} of {maxRetries}
                </p>
              </div>
            )}

            {/* Error details in development */}
            {import.meta.env.DEV && this.state.error && (
              <div className="mb-6 p-4 bg-muted rounded-lg text-left">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-sm flex items-center gap-2">
                    <Bug className="w-4 h-4" />
                    Error Details
                  </h3>
                  <Button
                    onClick={this.handleCopyError}
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <pre className="text-xs text-muted-foreground overflow-auto max-h-32">
                  {this.state.error.message}
                </pre>
                {this.state.errorInfo && (
                  <details className="mt-2">
                    <summary className="text-xs cursor-pointer hover:text-foreground">
                      Component Stack Trace
                    </summary>
                    <pre className="text-xs text-muted-foreground mt-2 overflow-auto max-h-32">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {canRetry && (
                <Button
                  onClick={this.handleRetry}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
              )}
              <Button
                onClick={this.handleReload}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Page
              </Button>
            </div>

            {/* Support information */}
            <div className="mt-6 p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground">
                If this error persists, please check the browser console for more details
                or contact support with the error information above.
              </p>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * @component AsyncErrorBoundary
 * @description Error boundary specifically for async operations
 */
export const AsyncErrorBoundary: React.FC<{
  children: ReactNode
  onError?: (error: Error) => void
  fallback?: ReactNode
}> = ({ children, onError, fallback }) => {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        ErrorLogger.log(error, errorInfo)
        if (onError) {
          onError(error)
        }
      }}
      fallback={fallback || <AsyncErrorFallback />}
      maxRetries={2}
    >
      {children}
    </ErrorBoundary>
  )
}

/**
 * @component AsyncErrorFallback
 * @description Fallback UI for async operations
 */
const AsyncErrorFallback: React.FC = () => (
  <div className="flex items-center justify-center p-8">
    <div className="text-center max-w-sm">
      <div className="w-12 h-12 mx-auto mb-3 bg-destructive/10 rounded-full flex items-center justify-center">
        <AlertTriangle className="w-6 h-6 text-destructive" />
      </div>
      <h3 className="font-medium mb-2">Failed to load content</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Something went wrong while loading this section. Please try refreshing the page.
      </p>
      <Button
        onClick={() => window.location.reload()}
        variant="outline"
        size="sm"
        className="flex items-center gap-2 mx-auto"
      >
        <RefreshCw className="w-4 h-4" />
        Refresh
      </Button>
    </div>
  </div>
)

/**
 * @component ComponentErrorFallback
 * @description Fallback UI for individual component errors
 */
export const ComponentErrorFallback: React.FC<{
  error?: Error
  resetError?: () => void
  componentName?: string
}> = ({ error, resetError, componentName = 'Component' }) => (
  <div className="border border-destructive/20 rounded-lg p-4 bg-destructive/5">
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 bg-destructive/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
        <AlertTriangle className="w-4 h-4 text-destructive" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm mb-1">
          {componentName} Error
        </h4>
        <p className="text-sm text-muted-foreground mb-3">
          This component encountered an error and couldn't render properly.
        </p>
        {import.meta.env.DEV && error && (
          <details className="mb-3">
            <summary className="text-xs cursor-pointer text-muted-foreground hover:text-foreground">
              Error Details
            </summary>
            <pre className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded overflow-auto max-h-24">
              {error.message}
            </pre>
          </details>
        )}
        {resetError && (
          <Button
            onClick={resetError}
            variant="outline"
            size="sm"
            className="h-7 px-3 text-xs"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Retry
          </Button>
        )}
      </div>
    </div>
  </div>
)

/**
 * @component ChunkErrorFallback
 * @description Fallback UI for code splitting/chunk loading errors
 */
export const ChunkErrorFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center p-4 bg-background">
    <div className="max-w-md w-full text-center">
      <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-blue-600 dark:text-blue-400" />
      </div>
      <h1 className="text-xl font-semibold mb-2">Update Available</h1>
      <p className="text-muted-foreground mb-6 leading-relaxed">
        A new version of the application is available. Please refresh the page to load the latest version.
      </p>
      <Button
        onClick={() => window.location.reload()}
        className="flex items-center gap-2 mx-auto"
      >
        <RefreshCw className="w-4 h-4" />
        Refresh Page
      </Button>
    </div>
  </div>
)

/**
 * @hook useErrorHandler
 * @description Hook for handling errors in functional components
 */
export const useErrorHandler = () => {
  const [error, setError] = React.useState<Error | null>(null)

  const resetError = React.useCallback(() => {
    setError(null)
  }, [])

  const handleError = React.useCallback((error: Error) => {
    ErrorLogger.log(error, { componentStack: 'Functional component error' } as ErrorInfo)
    setError(error)
  }, [])

  // Throw error to be caught by error boundary
  if (error) {
    throw error
  }

  return { handleError, resetError }
}

// Export error logger for external use
export { ErrorLogger }