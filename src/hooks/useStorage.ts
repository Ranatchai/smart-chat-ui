/**
 * @fileoverview Storage Management Hook
 * 
 * This hook provides comprehensive storage management functionality for localStorage
 * and sessionStorage operations, including automatic data persistence, retrieval,
 * quota exceeded error handling, and storage cleanup utilities.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { storageService, type StorageQuotaInfo, type StorageOperationResult } from '../services/storage'

/**
 * @interface UseStorageReturn
 * @description Return type for useStorage hook
 */
export interface UseStorageReturn {
  saveToStorage: <T>(key: string, data: T) => Promise<boolean>
  loadFromStorage: <T>(key: string) => T | null
  clearStorage: (key: string) => boolean
  handleQuotaExceeded: () => Promise<boolean>
  storageInfo: StorageQuotaInfo
  sessionStorageInfo: StorageQuotaInfo
  isStorageAvailable: boolean
  isSessionStorageAvailable: boolean
  error: string | null
  clearError: () => void
  refreshStorageInfo: () => void
  cleanupStorage: () => Promise<boolean>
  exportData: (keys?: string[]) => string
  importData: (dataJson: string) => Promise<boolean>
}

/**
 * @interface UseStorageOptions
 * @description Options for useStorage hook
 */
export interface UseStorageOptions {
  onQuotaExceeded?: () => void
  onError?: (error: string) => void
  autoCleanup?: boolean
  cleanupThreshold?: number // Percentage of storage used before triggering cleanup
  refreshInterval?: number // Milliseconds between storage info refreshes
}

/**
 * @hook useStorage
 * @description Custom hook for storage management with automatic cleanup and monitoring
 * 
 * @param {UseStorageOptions} options - Hook options
 * @returns {UseStorageReturn} Storage state and actions
 */
export function useStorage(options: UseStorageOptions = {}): UseStorageReturn {
  const {
    onQuotaExceeded,
    onError,
    autoCleanup = true,
    cleanupThreshold = 80,
    refreshInterval = 30000 // 30 seconds
  } = options

  // State
  const [storageInfo, setStorageInfo] = useState<StorageQuotaInfo>({
    used: 0,
    available: 0,
    total: 0,
    percentage: 0
  })
  const [sessionStorageInfo, setSessionStorageInfo] = useState<StorageQuotaInfo>({
    used: 0,
    available: 0,
    total: 0,
    percentage: 0
  })
  const [isStorageAvailable, setIsStorageAvailable] = useState(true)
  const [isSessionStorageAvailable, setIsSessionStorageAvailable] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Refs for cleanup
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null)

  /**
   * Check if storage is available
   */
  const checkStorageAvailability = useCallback(() => {
    try {
      const testKey = '__storage_test__'
      localStorage.setItem(testKey, 'test')
      localStorage.removeItem(testKey)
      setIsStorageAvailable(true)
    } catch (error) {
      setIsStorageAvailable(false)
      handleError('localStorage is not available')
    }

    try {
      const testKey = '__session_storage_test__'
      sessionStorage.setItem(testKey, 'test')
      sessionStorage.removeItem(testKey)
      setIsSessionStorageAvailable(true)
    } catch (error) {
      setIsSessionStorageAvailable(false)
      handleError('sessionStorage is not available')
    }
  }, [])

  /**
   * Refresh storage information
   */
  const refreshStorageInfo = useCallback(() => {
    try {
      const localStorageInfo = storageService.getStorageUsage()
      const sessionStorageInfo = storageService.getSessionStorageUsage()
      
      setStorageInfo(localStorageInfo)
      setSessionStorageInfo(sessionStorageInfo)

      // Auto cleanup if threshold exceeded
      if (autoCleanup && localStorageInfo.percentage > cleanupThreshold) {
        console.log(`Storage usage (${localStorageInfo.percentage.toFixed(1)}%) exceeds threshold (${cleanupThreshold}%), triggering cleanup`)
        handleQuotaExceeded()
      }
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to refresh storage info')
    }
  }, [autoCleanup, cleanupThreshold])

  // Initialize and set up refresh interval
  useEffect(() => {
    checkStorageAvailability()
    refreshStorageInfo()

    // Set up periodic refresh
    if (refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(refreshStorageInfo, refreshInterval)
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
    }
  }, [checkStorageAvailability, refreshStorageInfo, refreshInterval])

  /**
   * Handle errors consistently
   */
  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage)
    onError?.(errorMessage)
    console.error('Storage error:', errorMessage)
  }, [onError])

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  /**
   * Save data to localStorage with error handling
   */
  const saveToStorage = useCallback(async <T>(key: string, data: T): Promise<boolean> => {
    if (!isStorageAvailable) {
      handleError('localStorage is not available')
      return false
    }

    try {
      clearError()
      const result = storageService.setItem(key, data)
      
      if (!result.success) {
        if (result.quotaExceeded) {
          onQuotaExceeded?.()
          const cleanupSuccess = await handleQuotaExceeded()
          
          if (cleanupSuccess) {
            // Retry after cleanup
            const retryResult = storageService.setItem(key, data)
            if (retryResult.success) {
              refreshStorageInfo()
              return true
            } else {
              handleError(`Failed to save after cleanup: ${retryResult.error}`)
              return false
            }
          } else {
            handleError('Storage quota exceeded and cleanup failed')
            return false
          }
        } else {
          handleError(`Failed to save to storage: ${result.error}`)
          return false
        }
      }

      refreshStorageInfo()
      return true
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Unknown storage error')
      return false
    }
  }, [isStorageAvailable, onQuotaExceeded, handleError, clearError, refreshStorageInfo])

  /**
   * Load data from localStorage
   */
  const loadFromStorage = useCallback(<T>(key: string): T | null => {
    if (!isStorageAvailable) {
      return null
    }

    try {
      return storageService.getItem<T>(key)
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to load from storage')
      return null
    }
  }, [isStorageAvailable, handleError])

  /**
   * Clear data from localStorage
   */
  const clearStorage = useCallback((key: string): boolean => {
    if (!isStorageAvailable) {
      return false
    }

    try {
      const success = storageService.removeItem(key)
      if (success) {
        refreshStorageInfo()
      }
      return success
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to clear storage')
      return false
    }
  }, [isStorageAvailable, handleError, refreshStorageInfo])

  /**
   * Handle quota exceeded errors with cleanup
   */
  const handleQuotaExceeded = useCallback(async (): Promise<boolean> => {
    try {
      clearError()
      const result = storageService.handleQuotaExceeded()
      
      if (result.success) {
        refreshStorageInfo()
        return true
      } else {
        handleError(`Cleanup failed: ${result.error}`)
        return false
      }
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to handle quota exceeded')
      return false
    }
  }, [handleError, clearError, refreshStorageInfo])

  /**
   * Perform comprehensive storage cleanup
   */
  const cleanupStorage = useCallback(async (): Promise<boolean> => {
    try {
      clearError()
      
      // Clean up old sessions
      const sessionCleanup = storageService.cleanupOldSessions()
      
      // Clean up session storage images
      storageService.cleanupSessionStorage()
      
      refreshStorageInfo()
      
      return sessionCleanup.success
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to cleanup storage')
      return false
    }
  }, [handleError, clearError, refreshStorageInfo])

  /**
   * Export storage data as JSON
   */
  const exportData = useCallback((keys?: string[]): string => {
    try {
      const exportData: Record<string, any> = {}
      
      if (keys) {
        // Export specific keys
        for (const key of keys) {
          const data = loadFromStorage(key)
          if (data !== null) {
            exportData[key] = data
          }
        }
      } else {
        // Export all data (be careful with this)
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key) {
            const data = loadFromStorage(key)
            if (data !== null) {
              exportData[key] = data
            }
          }
        }
      }
      
      return JSON.stringify({
        data: exportData,
        exportedAt: new Date().toISOString(),
        version: '1.0'
      }, null, 2)
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to export data')
      return '{}'
    }
  }, [loadFromStorage, handleError])

  /**
   * Import storage data from JSON
   */
  const importData = useCallback(async (dataJson: string): Promise<boolean> => {
    try {
      clearError()
      
      const importedData = JSON.parse(dataJson)
      
      if (!importedData.data || typeof importedData.data !== 'object') {
        handleError('Invalid import data format')
        return false
      }
      
      let successCount = 0
      let totalCount = 0
      
      for (const [key, value] of Object.entries(importedData.data)) {
        totalCount++
        const success = await saveToStorage(key, value)
        if (success) {
          successCount++
        }
      }
      
      if (successCount === totalCount) {
        return true
      } else if (successCount > 0) {
        handleError(`Partially imported: ${successCount}/${totalCount} items`)
        return false
      } else {
        handleError('Failed to import any data')
        return false
      }
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to import data. Invalid JSON format.')
      return false
    }
  }, [saveToStorage, handleError, clearError])

  return {
    saveToStorage,
    loadFromStorage,
    clearStorage,
    handleQuotaExceeded,
    storageInfo,
    sessionStorageInfo,
    isStorageAvailable,
    isSessionStorageAvailable,
    error,
    clearError,
    refreshStorageInfo,
    cleanupStorage,
    exportData,
    importData
  }
}

/**
 * Utility functions for storage management
 */

/**
 * @function formatStorageSize
 * @description Format storage size in bytes to human-readable format
 * 
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
export function formatStorageSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

/**
 * @function getStorageHealthStatus
 * @description Get storage health status based on usage percentage
 * 
 * @param {number} percentage - Storage usage percentage
 * @returns {'healthy' | 'warning' | 'critical'} Health status
 */
export function getStorageHealthStatus(percentage: number): 'healthy' | 'warning' | 'critical' {
  if (percentage < 60) return 'healthy'
  if (percentage < 85) return 'warning'
  return 'critical'
}

/**
 * @function isStorageQuotaError
 * @description Check if an error is related to storage quota
 * 
 * @param {unknown} error - Error to check
 * @returns {boolean} True if quota-related error
 */
export function isStorageQuotaError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    return (
      message.includes('quota') ||
      message.includes('storage') ||
      error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
    )
  }
  return false
}