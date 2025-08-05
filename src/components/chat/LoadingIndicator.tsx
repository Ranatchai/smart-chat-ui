/**
 * @fileoverview LoadingIndicator Component
 * 
 * This component provides various loading indicators for different states
 * in the chat application.
 */

import React, { useState, useEffect } from 'react'
import { Loader2, Bot, AlertCircle, RefreshCw, Upload, Download, Image as ImageIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { LoadingIndicatorProps } from '@/types'

/**
 * @component LoadingIndicator
 * @description Displays loading indicators with different styles and messages
 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  isLoading,
  message = 'Loading...',
  type = 'spinner'
}) => {
  if (!isLoading) return null

  const renderSpinner = () => (
    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span className="text-sm">{message}</span>
    </div>
  )

  const renderDots = () => (
    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
      <span className="text-sm">{message}</span>
    </div>
  )

  const renderPulse = () => (
    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
      <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse"></div>
      <span className="text-sm">{message}</span>
    </div>
  )

  const getContent = () => {
    switch (type) {
      case 'dots':
        return renderDots()
      case 'pulse':
        return renderPulse()
      default:
        return renderSpinner()
    }
  }

  return (
    <div className="flex gap-3 p-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
        {getContent()}
      </div>
    </div>
  )
}

/**
 * @component TypingIndicator
 * @description Shows a typing indicator for assistant responses
 */
export const TypingIndicator: React.FC<{ isVisible: boolean }> = ({ isVisible }) => {
  if (!isVisible) return null

  return (
    <div className="flex gap-3 p-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * @component ImageGenerationIndicator
 * @description Shows a specific indicator for image generation
 */
export const ImageGenerationIndicator: React.FC<{ isVisible: boolean }> = ({ isVisible }) => {
  if (!isVisible) return null

  return (
    <div className="flex gap-3 p-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>

      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg px-4 py-2">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span className="text-sm font-medium">Generating image...</span>
        </div>
      </div>
    </div>
  )
}

/**
 * @component InlineLoadingSpinner
 * @description Small inline loading spinner for buttons and inputs
 */
export const InlineLoadingSpinner: React.FC<{
  size?: 'sm' | 'md' | 'lg'
  className?: string
}> = ({ size = 'md', className }) => {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  }

  return (
    <Loader2 className={cn('animate-spin', sizeClasses[size], className)} />
  )
}

/**
 * @component ProgressIndicator
 * @description Progress bar for file uploads and long operations
 */
export const ProgressIndicator: React.FC<{
  progress: number
  message?: string
  showPercentage?: boolean
  variant?: 'default' | 'success' | 'error'
}> = ({ progress, message, showPercentage = true, variant = 'default' }) => {
  const clampedProgress = Math.max(0, Math.min(100, progress))

  const variantClasses = {
    default: 'bg-blue-500',
    success: 'bg-green-500',
    error: 'bg-red-500'
  }

  return (
    <div className="w-full">
      {message && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-muted-foreground">{message}</span>
          {showPercentage && (
            <span className="text-sm font-medium">{Math.round(clampedProgress)}%</span>
          )}
        </div>
      )}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className={cn('h-2 rounded-full transition-all duration-300', variantClasses[variant])}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  )
}

/**
 * @component FileUploadProgress
 * @description Specialized progress indicator for file uploads
 */
export const FileUploadProgress: React.FC<{
  fileName: string
  progress: number
  status: 'uploading' | 'processing' | 'complete' | 'error'
  onCancel?: () => void
  onRetry?: () => void
}> = ({ fileName, progress, status, onCancel, onRetry }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
        return <Upload className="w-4 h-4 text-blue-500" />
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
      case 'complete':
        return <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full" />
        </div>
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />
    }
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading...'
      case 'processing':
        return 'Processing...'
      case 'complete':
        return 'Complete'
      case 'error':
        return 'Failed'
    }
  }

  return (
    <div className="border rounded-lg p-3 bg-background">
      <div className="flex items-center gap-3 mb-2">
        {getStatusIcon()}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{fileName}</p>
          <p className="text-xs text-muted-foreground">{getStatusMessage()}</p>
        </div>
        <div className="flex gap-1">
          {status === 'error' && onRetry && (
            <Button
              onClick={onRetry}
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
          )}
          {(status === 'uploading' || status === 'processing') && onCancel && (
            <Button
              onClick={onCancel}
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          )}
        </div>
      </div>
      {status !== 'complete' && status !== 'error' && (
        <ProgressIndicator
          progress={progress}
          showPercentage={false}
          variant={status === 'error' ? 'error' : 'default'}
        />
      )}
    </div>
  )
}

/**
 * @component ImageGenerationProgress
 * @description Progress indicator specifically for image generation
 */
export const ImageGenerationProgress: React.FC<{
  stage: 'initializing' | 'generating' | 'processing' | 'complete' | 'error'
  onCancel?: () => void
  onRetry?: () => void
  estimatedTime?: number
}> = ({ stage, onCancel, onRetry, estimatedTime }) => {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (stage === 'generating' || stage === 'processing') {
      const interval = setInterval(() => {
        setElapsed(prev => prev + 1)
      }, 1000)
      return () => clearInterval(interval)
    } else {
      setElapsed(0)
    }
  }, [stage])

  const getStageMessage = () => {
    switch (stage) {
      case 'initializing':
        return 'Preparing image generation...'
      case 'generating':
        return 'Generating image...'
      case 'processing':
        return 'Processing image...'
      case 'complete':
        return 'Image generated successfully'
      case 'error':
        return 'Failed to generate image'
    }
  }

  const getProgress = () => {
    switch (stage) {
      case 'initializing':
        return 10
      case 'generating':
        return 50
      case 'processing':
        return 80
      case 'complete':
        return 100
      case 'error':
        return 0
    }
  }

  return (
    <div className="flex gap-3 p-4 justify-start">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
          {stage === 'error' ? (
            <AlertCircle className="w-4 h-4 text-white" />
          ) : stage === 'complete' ? (
            <ImageIcon className="w-4 h-4 text-white" />
          ) : (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          )}
        </div>
      </div>

      <div className={cn(
        'rounded-lg px-4 py-3 flex-1',
        stage === 'error'
          ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
          : stage === 'complete'
            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
            : 'bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800'
      )}>
        <div className="flex items-center justify-between mb-2">
          <span className={cn(
            'text-sm font-medium',
            stage === 'error'
              ? 'text-red-700 dark:text-red-300'
              : stage === 'complete'
                ? 'text-green-700 dark:text-green-300'
                : 'text-purple-700 dark:text-purple-300'
          )}>
            {getStageMessage()}
          </span>
          <div className="flex gap-1">
            {stage === 'error' && onRetry && (
              <Button
                onClick={onRetry}
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                <RefreshCw className="w-3 h-3" />
              </Button>
            )}
            {(stage === 'generating' || stage === 'processing') && onCancel && (
              <Button
                onClick={onCancel}
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                ×
              </Button>
            )}
          </div>
        </div>

        {stage !== 'complete' && stage !== 'error' && (
          <div className="mb-2">
            <ProgressIndicator
              progress={getProgress()}
              showPercentage={false}
              variant={stage === 'error' ? 'error' : 'default'}
            />
          </div>
        )}

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {elapsed > 0 && `${elapsed}s elapsed`}
          </span>
          {estimatedTime && stage !== 'complete' && stage !== 'error' && (
            <span>
              ~{estimatedTime}s remaining
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * @component RetryableOperation
 * @description Wrapper component for operations that can be retried
 */
export const RetryableOperation: React.FC<{
  children: React.ReactNode
  isLoading: boolean
  error: Error | null
  onRetry: () => void
  maxRetries?: number
  currentRetry?: number
  loadingMessage?: string
  errorMessage?: string
}> = ({
  children,
  isLoading,
  error,
  onRetry,
  maxRetries = 3,
  currentRetry = 0,
  loadingMessage = 'Loading...',
  errorMessage
}) => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
            <p className="text-sm text-muted-foreground">{loadingMessage}</p>
            {currentRetry > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Retry {currentRetry} of {maxRetries}
              </p>
            )}
          </div>
        </div>
      )
    }

    if (error) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-center max-w-sm">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
            <h3 className="font-medium mb-2">Operation Failed</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {errorMessage || error.message}
            </p>
            {currentRetry < maxRetries && (
              <Button
                onClick={onRetry}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again ({maxRetries - currentRetry} attempts left)
              </Button>
            )}
            {currentRetry >= maxRetries && (
              <p className="text-xs text-muted-foreground">
                Maximum retry attempts reached. Please refresh the page.
              </p>
            )}
          </div>
        </div>
      )
    }

    return <>{children}</>
  }

/**
 * @component OperationFeedback
 * @description Shows feedback for completed operations
 */
export const OperationFeedback: React.FC<{
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  details?: string
  onDismiss?: () => void
  onRetry?: () => void
  autoHide?: boolean
  duration?: number
}> = ({ type, message, details, onDismiss, onRetry, autoHide = false, duration = 5000 }) => {
  useEffect(() => {
    if (autoHide && onDismiss) {
      const timer = setTimeout(onDismiss, duration)
      return () => clearTimeout(timer)
    }
  }, [autoHide, onDismiss, duration])

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full" />
        </div>
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      case 'info':
        return <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full" />
        </div>
    }
  }

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
      case 'warning':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200'
      case 'info':
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
    }
  }

  return (
    <div className={cn('border rounded-lg p-3', getStyles())}>
      <div className="flex items-start gap-3">
        {getIcon()}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{message}</p>
          {details && (
            <p className="text-xs opacity-80 mt-1">{details}</p>
          )}
        </div>
        <div className="flex gap-1">
          {onRetry && type === 'error' && (
            <Button
              onClick={onRetry}
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
          )}
          {onDismiss && (
            <Button
              onClick={onDismiss}
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}