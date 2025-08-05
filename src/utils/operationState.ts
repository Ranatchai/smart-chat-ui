/**
 * @fileoverview Operation State Utilities
 * 
 * Utilities for managing disabled states and user feedback during operations
 */

/**
 * @interface OperationState
 * @description Represents the state of an ongoing operation
 */
export interface OperationState {
  isLoading: boolean
  isDisabled: boolean
  error: Error | null
  progress?: number
  stage?: string
}

/**
 * @function createOperationState
 * @description Creates an initial operation state
 */
export const createOperationState = (overrides: Partial<OperationState> = {}): OperationState => ({
  isLoading: false,
  isDisabled: false,
  error: null,
  progress: undefined,
  stage: undefined,
  ...overrides
})

/**
 * @function shouldDisableInput
 * @description Determines if inputs should be disabled based on operation state
 */
export const shouldDisableInput = (
  operationState: OperationState,
  additionalConditions: boolean[] = []
): boolean => {
  return operationState.isLoading || 
         operationState.isDisabled || 
         additionalConditions.some(condition => condition)
}

/**
 * @function shouldDisableButton
 * @description Determines if buttons should be disabled based on operation state
 */
export const shouldDisableButton = (
  operationState: OperationState,
  hasRequiredData: boolean = true,
  additionalConditions: boolean[] = []
): boolean => {
  return operationState.isLoading || 
         operationState.isDisabled || 
         !hasRequiredData ||
         additionalConditions.some(condition => condition)
}

/**
 * @function getButtonText
 * @description Gets appropriate button text based on operation state
 */
export const getButtonText = (
  defaultText: string,
  loadingText: string,
  operationState: OperationState
): string => {
  if (operationState.isLoading) {
    return operationState.stage || loadingText
  }
  return defaultText
}

/**
 * @function getInputPlaceholder
 * @description Gets appropriate input placeholder based on operation state
 */
export const getInputPlaceholder = (
  defaultPlaceholder: string,
  loadingPlaceholder: string,
  operationState: OperationState
): string => {
  if (operationState.isLoading) {
    return loadingPlaceholder
  }
  return defaultPlaceholder
}

/**
 * @class OperationManager
 * @description Manages multiple concurrent operations
 */
export class OperationManager {
  private operations = new Map<string, OperationState>()
  private listeners = new Set<(operations: Map<string, OperationState>) => void>()

  /**
   * @method startOperation
   * @description Starts a new operation
   */
  startOperation(id: string, initialState: Partial<OperationState> = {}): void {
    this.operations.set(id, createOperationState({
      isLoading: true,
      ...initialState
    }))
    this.notifyListeners()
  }

  /**
   * @method updateOperation
   * @description Updates an existing operation
   */
  updateOperation(id: string, updates: Partial<OperationState>): void {
    const current = this.operations.get(id)
    if (current) {
      this.operations.set(id, { ...current, ...updates })
      this.notifyListeners()
    }
  }

  /**
   * @method completeOperation
   * @description Completes an operation
   */
  completeOperation(id: string): void {
    this.operations.set(id, createOperationState({
      isLoading: false,
      isDisabled: false
    }))
    this.notifyListeners()
  }

  /**
   * @method failOperation
   * @description Marks an operation as failed
   */
  failOperation(id: string, error: Error): void {
    this.operations.set(id, createOperationState({
      isLoading: false,
      error
    }))
    this.notifyListeners()
  }

  /**
   * @method removeOperation
   * @description Removes an operation
   */
  removeOperation(id: string): void {
    this.operations.delete(id)
    this.notifyListeners()
  }

  /**
   * @method getOperation
   * @description Gets an operation by ID
   */
  getOperation(id: string): OperationState | undefined {
    return this.operations.get(id)
  }

  /**
   * @method hasActiveOperations
   * @description Checks if there are any active operations
   */
  hasActiveOperations(): boolean {
    return Array.from(this.operations.values()).some(op => op.isLoading)
  }

  /**
   * @method getActiveOperationCount
   * @description Gets the number of active operations
   */
  getActiveOperationCount(): number {
    return Array.from(this.operations.values()).filter(op => op.isLoading).length
  }

  /**
   * @method subscribe
   * @description Subscribes to operation changes
   */
  subscribe(listener: (operations: Map<string, OperationState>) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * @method notifyListeners
   * @description Notifies all listeners of changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(new Map(this.operations)))
  }

  /**
   * @method clear
   * @description Clears all operations
   */
  clear(): void {
    this.operations.clear()
    this.notifyListeners()
  }
}

/**
 * @function createRetryableOperation
 * @description Creates a retryable operation with exponential backoff
 */
export const createRetryableOperation = <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
) => {
  return async (onProgress?: (attempt: number, maxRetries: number) => void): Promise<T> => {
    let lastError: Error

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (onProgress) {
          onProgress(attempt, maxRetries)
        }
        return await operation()
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))
        
        if (attempt === maxRetries) {
          throw lastError
        }

        // Exponential backoff
        const delay = baseDelay * Math.pow(2, attempt - 1)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }

    throw lastError!
  }
}

/**
 * @function withTimeout
 * @description Wraps an operation with a timeout
 */
export const withTimeout = <T>(
  operation: () => Promise<T>,
  timeoutMs: number,
  timeoutMessage: string = 'Operation timed out'
): Promise<T> => {
  return Promise.race([
    operation(),
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)
    })
  ])
}

/**
 * @function debounceOperation
 * @description Debounces an operation to prevent rapid successive calls
 */
export const debounceOperation = <T extends any[], R>(
  operation: (...args: T) => Promise<R>,
  delay: number
): ((...args: T) => Promise<R>) => {
  let timeoutId: number | null = null
  let latestResolve: ((value: R) => void) | null = null
  let latestReject: ((error: any) => void) | null = null

  return (...args: T): Promise<R> => {
    return new Promise<R>((resolve, reject) => {
      // Cancel previous timeout
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
      }

      // Reject previous promise if it exists
      if (latestReject) {
        latestReject(new Error('Operation cancelled by newer call'))
      }

      latestResolve = resolve
      latestReject = reject

      timeoutId = window.setTimeout(async () => {
        try {
          const result = await operation(...args)
          if (latestResolve === resolve) {
            resolve(result)
          }
        } catch (error) {
          if (latestReject === reject) {
            reject(error)
          }
        } finally {
          if (latestResolve === resolve) {
            latestResolve = null
            latestReject = null
          }
        }
      }, delay)
    })
  }
}