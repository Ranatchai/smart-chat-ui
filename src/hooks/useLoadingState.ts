/**
 * @fileoverview useLoadingState Hook
 * 
 * Custom hook for managing loading states, errors, and retry logic
 */

import { useState, useCallback, useRef } from 'react'

interface LoadingState {
  isLoading: boolean
  error: Error | null
  retryCount: number
}

interface UseLoadingStateOptions {
  maxRetries?: number
  retryDelay?: number
  onError?: (error: Error) => void
  onSuccess?: () => void
}

interface UseLoadingStateReturn {
  isLoading: boolean
  error: Error | null
  retryCount: number
  canRetry: boolean
  execute: <T>(operation: () => Promise<T>) => Promise<T | null>
  retry: () => Promise<void>
  reset: () => void
  setLoading: (loading: boolean) => void
  setError: (error: Error | null) => void
}

/**
 * @hook useLoadingState
 * @description Manages loading states with retry logic and error handling
 */
export const useLoadingState = (options: UseLoadingStateOptions = {}): UseLoadingStateReturn => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    onError,
    onSuccess
  } = options

  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
    retryCount: 0
  })

  const lastOperationRef = useRef<(() => Promise<any>) | null>(null)
  const retryTimeoutRef = useRef<number | null>(null)

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }))
  }, [])

  const setError = useCallback((error: Error | null) => {
    setState(prev => ({ ...prev, error }))
    if (error && onError) {
      onError(error)
    }
  }, [onError])

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      retryCount: 0
    })
    lastOperationRef.current = null
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
  }, [])

  const execute = useCallback(async <T>(operation: () => Promise<T>): Promise<T | null> => {
    lastOperationRef.current = operation
    
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }))

    try {
      const result = await operation()
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: null
      }))
      
      if (onSuccess) {
        onSuccess()
      }
      
      return result
    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error(String(error))
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorObj
      }))
      
      if (onError) {
        onError(errorObj)
      }
      
      return null
    }
  }, [onError, onSuccess])

  const retry = useCallback(async (): Promise<void> => {
    if (!lastOperationRef.current || state.retryCount >= maxRetries) {
      return
    }

    setState(prev => ({
      ...prev,
      retryCount: prev.retryCount + 1,
      error: null
    }))

    // Add delay before retry
    if (retryDelay > 0) {
      await new Promise(resolve => {
        retryTimeoutRef.current = window.setTimeout(resolve, retryDelay * (state.retryCount + 1))
      })
    }

    await execute(lastOperationRef.current)
  }, [execute, maxRetries, retryDelay, state.retryCount])

  const canRetry = state.retryCount < maxRetries && !state.isLoading && state.error !== null

  return {
    isLoading: state.isLoading,
    error: state.error,
    retryCount: state.retryCount,
    canRetry,
    execute,
    retry,
    reset,
    setLoading,
    setError
  }
}

/**
 * @hook useAsyncOperation
 * @description Simplified hook for async operations with loading states
 */
export const useAsyncOperation = <T>(
  operation: () => Promise<T>,
  dependencies: React.DependencyList = []
) => {
  const loadingState = useLoadingState()
  
  const executeOperation = useCallback(async () => {
    return await loadingState.execute(operation)
  }, [loadingState, operation])

  return {
    ...loadingState,
    execute: executeOperation
  }
}

/**
 * @hook useProgressState
 * @description Hook for managing progress-based operations
 */
export const useProgressState = () => {
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState<string>('')
  const [isComplete, setIsComplete] = useState(false)

  const updateProgress = useCallback((newProgress: number, newStage?: string) => {
    setProgress(Math.max(0, Math.min(100, newProgress)))
    if (newStage) {
      setStage(newStage)
    }
    if (newProgress >= 100) {
      setIsComplete(true)
    }
  }, [])

  const reset = useCallback(() => {
    setProgress(0)
    setStage('')
    setIsComplete(false)
  }, [])

  return {
    progress,
    stage,
    isComplete,
    updateProgress,
    setStage,
    reset
  }
}