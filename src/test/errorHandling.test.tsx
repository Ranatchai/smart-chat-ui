/**
 * @fileoverview Error Handling Tests
 * 
 * Tests for error boundaries, loading states, and retry mechanisms
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

import {
  ErrorBoundary,
  AsyncErrorBoundary,
  ComponentErrorFallback,
  ChunkErrorFallback,
  useErrorHandler,
  ErrorLogger
} from '../components/common/ErrorBoundary'
import {
  LoadingIndicator,
  ProgressIndicator,
  FileUploadProgress,
  ImageGenerationProgress,
  RetryableOperation,
  OperationFeedback
} from '../components/chat/LoadingIndicator'
import { useLoadingState, useAsyncOperation, useProgressState } from '../hooks/useLoadingState'

// Mock component that throws an error
const ErrorThrowingComponent: React.FC<{ shouldThrow?: boolean }> = ({ shouldThrow = true }) => {
  if (shouldThrow) {
    throw new Error('Test error')
  }
  return <div>No error</div>
}

// Mock component that uses error handler hook
const ComponentWithErrorHandler: React.FC = () => {
  const { handleError } = useErrorHandler()

  return (
    <div>
      <button onClick={() => handleError(new Error('Hook error'))}>
        Trigger Error
      </button>
    </div>
  )
}

// Mock component that uses loading state
const ComponentWithLoadingState: React.FC = () => {
  const { isLoading, error, execute, retry, canRetry } = useLoadingState({ maxRetries: 2 })

  const handleOperation = async () => {
    await execute(async () => {
      await new Promise(resolve => setTimeout(resolve, 100))
      if (Math.random() > 0.5) {
        throw new Error('Random error')
      }
      return 'success'
    })
  }

  return (
    <div>
      <button onClick={handleOperation} disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Execute Operation'}
      </button>
      {error && (
        <div>
          <span>Error: {error.message}</span>
          {canRetry && <button onClick={retry}>Retry</button>}
        </div>
      )}
    </div>
  )
}

// Mock component that uses progress state
const ComponentWithProgressState: React.FC = () => {
  const { progress, stage, updateProgress, reset } = useProgressState()

  const handleProgress = () => {
    updateProgress(25, 'Starting...')
    setTimeout(() => updateProgress(50, 'Processing...'), 100)
    setTimeout(() => updateProgress(75, 'Finalizing...'), 200)
    setTimeout(() => updateProgress(100, 'Complete'), 300)
  }

  return (
    <div>
      <button onClick={handleProgress}>Start Progress</button>
      <button onClick={reset}>Reset</button>
      <div>Progress: {progress}%</div>
      <div>Stage: {stage}</div>
    </div>
  )
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ErrorLogger.clearLogs()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('catches and displays errors', () => {
    const onError = vi.fn()

    render(
      <ErrorBoundary onError={onError}>
        <ErrorThrowingComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        componentStack: expect.any(String)
      })
    )
  })

  it('allows retry functionality', async () => {
    const onError = vi.fn()

    render(
      <ErrorBoundary onError={onError} maxRetries={2}>
        <ErrorThrowingComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()

    const retryButton = screen.getByText('Try Again')
    expect(retryButton).toBeInTheDocument()

    fireEvent.click(retryButton)

    // Should still show error since component still throws
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('Retry attempt 1 of 2')).toBeInTheDocument()
  })

  it('disables retry after max attempts', () => {
    render(
      <ErrorBoundary maxRetries={1}>
        <ErrorThrowingComponent />
      </ErrorBoundary>
    )

    const retryButton = screen.getByText('Try Again')
    fireEvent.click(retryButton)

    // After max retries, should not show retry button
    expect(screen.queryByText('Try Again')).not.toBeInTheDocument()
  })

  it('logs errors properly', () => {
    const consoleSpy = vi.spyOn(console, 'group').mockImplementation(() => { })

    render(
      <ErrorBoundary>
        <ErrorThrowingComponent />
      </ErrorBoundary>
    )

    const logs = ErrorLogger.getLogs()
    expect(logs).toHaveLength(1)
    expect(logs[0].error.message).toBe('Test error')

    consoleSpy.mockRestore()
  })

  it('resets on props change when configured', () => {
    const { rerender } = render(
      <ErrorBoundary resetOnPropsChange resetKeys={['key1']}>
        <ErrorThrowingComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()

    // Change reset key
    rerender(
      <ErrorBoundary resetOnPropsChange resetKeys={['key2']}>
        <ErrorThrowingComponent shouldThrow={false} />
      </ErrorBoundary>
    )

    expect(screen.getByText('No error')).toBeInTheDocument()
  })
})

describe('AsyncErrorBoundary', () => {
  it('renders custom fallback for async errors', () => {
    const onError = vi.fn()

    render(
      <AsyncErrorBoundary onError={onError}>
        <ErrorThrowingComponent />
      </AsyncErrorBoundary>
    )

    expect(screen.getByText('Failed to load content')).toBeInTheDocument()
    expect(onError).toHaveBeenCalledWith(expect.any(Error))
  })
})

describe('ComponentErrorFallback', () => {
  it('renders component-specific error UI', () => {
    const resetError = vi.fn()
    const error = new Error('Component error')

    render(
      <ComponentErrorFallback
        error={error}
        resetError={resetError}
        componentName="TestComponent"
      />
    )

    expect(screen.getByText('TestComponent Error')).toBeInTheDocument()
    expect(screen.getByText('This component encountered an error and couldn\'t render properly.')).toBeInTheDocument()

    const retryButton = screen.getByText('Retry')
    fireEvent.click(retryButton)

    expect(resetError).toHaveBeenCalled()
  })
})

describe('ChunkErrorFallback', () => {
  it('renders chunk loading error UI', () => {
    const reloadSpy = vi.fn()
    Object.defineProperty(window, 'location', {
      value: { reload: reloadSpy },
      writable: true
    })

    render(<ChunkErrorFallback />)

    expect(screen.getByText('Update Available')).toBeInTheDocument()
    expect(screen.getByText('A new version of the application is available. Please refresh the page to load the latest version.')).toBeInTheDocument()

    const refreshButton = screen.getByText('Refresh Page')
    fireEvent.click(refreshButton)

    expect(reloadSpy).toHaveBeenCalled()
  })
})

describe('useErrorHandler', () => {
  it('throws error to be caught by error boundary', () => {
    const onError = vi.fn()

    render(
      <ErrorBoundary onError={onError}>
        <ComponentWithErrorHandler />
      </ErrorBoundary>
    )

    const triggerButton = screen.getByText('Trigger Error')
    fireEvent.click(triggerButton)

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Hook error' }),
      expect.any(Object)
    )
  })
})

describe('LoadingIndicator', () => {
  it('renders loading spinner', () => {
    render(<LoadingIndicator isLoading={true} message="Loading test..." />)

    expect(screen.getByText('Loading test...')).toBeInTheDocument()
  })

  it('renders nothing when not loading', () => {
    const { container } = render(<LoadingIndicator isLoading={false} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders different types of indicators', () => {
    const { rerender } = render(
      <LoadingIndicator isLoading={true} type="dots" message="Loading..." />
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()

    rerender(<LoadingIndicator isLoading={true} type="pulse" message="Loading..." />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })
})

describe('ProgressIndicator', () => {
  it('renders progress bar with percentage', () => {
    render(<ProgressIndicator progress={75} message="Uploading..." />)

    expect(screen.getByText('Uploading...')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('clamps progress values', () => {
    render(<ProgressIndicator progress={150} showPercentage={true} />)
    expect(screen.getByText('100%')).toBeInTheDocument()
  })
})

describe('FileUploadProgress', () => {
  it('renders file upload progress', () => {
    const onCancel = vi.fn()
    const onRetry = vi.fn()

    render(
      <FileUploadProgress
        fileName="test.txt"
        progress={50}
        status="uploading"
        onCancel={onCancel}
        onRetry={onRetry}
      />
    )

    expect(screen.getByText('test.txt')).toBeInTheDocument()
    expect(screen.getByText('Uploading...')).toBeInTheDocument()
  })

  it('shows retry button on error', () => {
    const onRetry = vi.fn()

    render(
      <FileUploadProgress
        fileName="test.txt"
        progress={0}
        status="error"
        onRetry={onRetry}
      />
    )

    expect(screen.getByText('Failed')).toBeInTheDocument()

    const retryButton = screen.getByRole('button')
    fireEvent.click(retryButton)

    expect(onRetry).toHaveBeenCalled()
  })
})

describe('RetryableOperation', () => {
  it('shows loading state', () => {
    render(
      <RetryableOperation
        isLoading={true}
        error={null}
        onRetry={vi.fn()}
        loadingMessage="Processing..."
      >
        <div>Content</div>
      </RetryableOperation>
    )

    expect(screen.getByText('Processing...')).toBeInTheDocument()
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('shows error state with retry', () => {
    const onRetry = vi.fn()
    const error = new Error('Test error')

    render(
      <RetryableOperation
        isLoading={false}
        error={error}
        onRetry={onRetry}
        currentRetry={1}
        maxRetries={3}
      >
        <div>Content</div>
      </RetryableOperation>
    )

    expect(screen.getByText('Operation Failed')).toBeInTheDocument()
    expect(screen.getByText('Try Again (2 attempts left)')).toBeInTheDocument()

    const retryButton = screen.getByText('Try Again (2 attempts left)')
    fireEvent.click(retryButton)

    expect(onRetry).toHaveBeenCalled()
  })

  it('shows content when no loading or error', () => {
    render(
      <RetryableOperation
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      >
        <div>Content</div>
      </RetryableOperation>
    )

    expect(screen.getByText('Content')).toBeInTheDocument()
  })
})

describe('useLoadingState', () => {
  it('manages loading state correctly', async () => {
    render(<ComponentWithLoadingState />)

    const button = screen.getByText('Execute Operation')
    expect(button).not.toBeDisabled()

    fireEvent.click(button)

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText('Loading...')).toBeInTheDocument()
    })
  })
})

describe('useProgressState', () => {
  it('manages progress state correctly', async () => {
    render(<ComponentWithProgressState />)

    const startButton = screen.getByText('Start Progress')
    fireEvent.click(startButton)

    expect(screen.getByText('Progress: 25%')).toBeInTheDocument()
    expect(screen.getByText('Stage: Starting...')).toBeInTheDocument()

    // Wait for progress to complete
    await waitFor(() => {
      expect(screen.getByText('Progress: 100%')).toBeInTheDocument()
    }, { timeout: 500 })

    const resetButton = screen.getByText('Reset')
    fireEvent.click(resetButton)

    expect(screen.getByText('Progress: 0%')).toBeInTheDocument()
    expect(screen.getByText('Stage:')).toBeInTheDocument()
  })
})

describe('OperationFeedback', () => {
  it('renders success feedback', () => {
    render(
      <OperationFeedback
        type="success"
        message="Operation completed successfully"
      />
    )

    expect(screen.getByText('Operation completed successfully')).toBeInTheDocument()
  })

  it('renders error feedback with retry', () => {
    const onRetry = vi.fn()

    render(
      <OperationFeedback
        type="error"
        message="Operation failed"
        onRetry={onRetry}
      />
    )

    expect(screen.getByText('Operation failed')).toBeInTheDocument()

    const retryButton = screen.getByRole('button')
    fireEvent.click(retryButton)

    expect(onRetry).toHaveBeenCalled()
  })

  it('auto-hides after duration', async () => {
    const onDismiss = vi.fn()

    render(
      <OperationFeedback
        type="info"
        message="Auto-hide message"
        onDismiss={onDismiss}
        autoHide={true}
        duration={100}
      />
    )

    expect(screen.getByText('Auto-hide message')).toBeInTheDocument()

    await waitFor(() => {
      expect(onDismiss).toHaveBeenCalled()
    }, { timeout: 200 })
  })
})