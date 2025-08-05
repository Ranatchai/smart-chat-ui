/**
 * @fileoverview Storage Service
 * 
 * This module provides a comprehensive storage service for managing localStorage
 * and sessionStorage operations with quota exceeded error handling, automatic
 * cleanup functions, and storage usage monitoring.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import type { ChatSession } from '../types'
import type { AppSettings } from '../types'

/**
 * Storage quota information interface
 */
export interface StorageQuotaInfo {
  used: number
  available: number
  total: number
  percentage: number
}

/**
 * Storage operation result interface
 */
export interface StorageOperationResult {
  success: boolean
  error?: string
  quotaExceeded?: boolean
}

/**
 * Storage cleanup options interface
 */
export interface StorageCleanupOptions {
  maxSessions?: number
  maxImages?: number
  maxAge?: number // in milliseconds
  maxMessageHistory?: number // Maximum messages per session
  compressionEnabled?: boolean
  autoCleanupThreshold?: number // Percentage of storage used before triggering cleanup
}

/**
 * Default storage cleanup options
 */
const DEFAULT_CLEANUP_OPTIONS: StorageCleanupOptions = {
  maxSessions: 20,
  maxImages: 100,
  maxAge: 14 * 24 * 60 * 60 * 1000, // 14 days
  maxMessageHistory: 100, // Limit messages per session
  compressionEnabled: true,
  autoCleanupThreshold: 80 // 80% storage usage
}

/**
 * Storage keys constants
 */
export const STORAGE_KEYS = {
  API_KEY: 'openai-api-key',
  CHAT_SESSIONS: 'chat-sessions',
  APP_SETTINGS: 'app-settings',
  IMAGE_PREFIX: 'img_'
} as const

/**
 * @class StorageService
 * @description Comprehensive storage service for localStorage and sessionStorage operations
 */
export class StorageService {
  private static instance: StorageService
  private cleanupOptions: StorageCleanupOptions

  private constructor(options: StorageCleanupOptions = DEFAULT_CLEANUP_OPTIONS) {
    this.cleanupOptions = { ...DEFAULT_CLEANUP_OPTIONS, ...options }
  }

  /**
   * Get singleton instance of StorageService
   */
  public static getInstance(options?: StorageCleanupOptions): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService(options)
    }
    return StorageService.instance
  }

  /**
   * @method setItem
   * @description Safely sets an item in localStorage with quota handling
   * 
   * @param {string} key - Storage key
   * @param {any} value - Value to store (will be JSON stringified)
   * @returns {StorageOperationResult} Operation result
   */
  public setItem(key: string, value: any): StorageOperationResult {
    try {
      const serializedValue = JSON.stringify(value)
      localStorage.setItem(key, serializedValue)
      
      return { success: true }
    } catch (error) {
      if (this.isQuotaExceededError(error)) {
        // Attempt cleanup and retry
        const cleanupResult = this.handleQuotaExceeded()
        
        if (cleanupResult.success) {
          try {
            const serializedValue = JSON.stringify(value)
            localStorage.setItem(key, serializedValue)
            return { success: true }
          } catch (retryError) {
            return {
              success: false,
              error: 'Storage quota exceeded even after cleanup',
              quotaExceeded: true
            }
          }
        }
        
        return {
          success: false,
          error: 'Storage quota exceeded',
          quotaExceeded: true
        }
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown storage error'
      }
    }
  }

  /**
   * @method getItem
   * @description Safely gets an item from localStorage
   * 
   * @param {string} key - Storage key
   * @returns {T | null} Parsed value or null if not found
   */
  public getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key)
      if (item === null) {
        return null
      }
      return JSON.parse(item) as T
    } catch (error) {
      console.warn(`Failed to parse localStorage item '${key}':`, error)
      return null
    }
  }

  /**
   * @method removeItem
   * @description Removes an item from localStorage
   * 
   * @param {string} key - Storage key
   * @returns {boolean} True if successful
   */
  public removeItem(key: string): boolean {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.warn(`Failed to remove localStorage item '${key}':`, error)
      return false
    }
  }

  /**
   * @method clear
   * @description Clears all localStorage data
   * 
   * @returns {boolean} True if successful
   */
  public clear(): boolean {
    try {
      localStorage.clear()
      return true
    } catch (error) {
      console.warn('Failed to clear localStorage:', error)
      return false
    }
  }

  /**
   * @method setSessionItem
   * @description Safely sets an item in sessionStorage
   * 
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   * @returns {StorageOperationResult} Operation result
   */
  public setSessionItem(key: string, value: string): StorageOperationResult {
    try {
      sessionStorage.setItem(key, value)
      return { success: true }
    } catch (error) {
      if (this.isQuotaExceededError(error)) {
        // Attempt cleanup and retry
        this.cleanupSessionStorage()
        
        try {
          sessionStorage.setItem(key, value)
          return { success: true }
        } catch (retryError) {
          return {
            success: false,
            error: 'Session storage quota exceeded even after cleanup',
            quotaExceeded: true
          }
        }
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown session storage error'
      }
    }
  }

  /**
   * @method getSessionItem
   * @description Gets an item from sessionStorage
   * 
   * @param {string} key - Storage key
   * @returns {string | null} Value or null if not found
   */
  public getSessionItem(key: string): string | null {
    try {
      return sessionStorage.getItem(key)
    } catch (error) {
      console.warn(`Failed to get sessionStorage item '${key}':`, error)
      return null
    }
  }

  /**
   * @method removeSessionItem
   * @description Removes an item from sessionStorage
   * 
   * @param {string} key - Storage key
   * @returns {boolean} True if successful
   */
  public removeSessionItem(key: string): boolean {
    try {
      sessionStorage.removeItem(key)
      return true
    } catch (error) {
      console.warn(`Failed to remove sessionStorage item '${key}':`, error)
      return false
    }
  }

  /**
   * @method saveSessions
   * @description Saves chat sessions to localStorage with advanced optimization
   * 
   * @param {ChatSession[]} sessions - Sessions to save
   * @returns {StorageOperationResult} Operation result
   */
  public saveSessions(sessions: ChatSession[]): StorageOperationResult {
    try {
      // Sort sessions by creation date (newest first)
      const sortedSessions = sessions.sort((a, b) => 
        b.createdAt.getTime() - a.createdAt.getTime()
      )

      // Limit number of sessions
      const limitedSessions = sortedSessions.slice(0, this.cleanupOptions.maxSessions || 20)

      // Prepare sessions for storage with optimization
      const sessionsForStorage = limitedSessions.map((session) => {
        // Limit message history per session
        const maxMessages = this.cleanupOptions.maxMessageHistory || 100
        const limitedMessages = session.messages.slice(-maxMessages)

        return {
          ...session,
          messages: limitedMessages.map((message) => ({
            ...message,
            // Don't store large base64 image data in localStorage
            images: message.images ? message.images.map(() => 'stored-separately') : undefined,
            // Compress content if enabled
            content: this.cleanupOptions.compressionEnabled && typeof message.content === 'string' 
              ? this.compressText(message.content) 
              : message.content,
          })),
        }
      })

      const result = this.setItem(STORAGE_KEYS.CHAT_SESSIONS, sessionsForStorage)
      
      if (!result.success && result.quotaExceeded) {
        // Progressive reduction strategy
        const reductionSteps = [
          () => sessionsForStorage.slice(0, Math.floor(sessionsForStorage.length * 0.8)),
          () => sessionsForStorage.slice(0, Math.floor(sessionsForStorage.length * 0.6)),
          () => sessionsForStorage.slice(0, Math.floor(sessionsForStorage.length * 0.4)),
          () => sessionsForStorage.slice(0, 5), // Minimum viable sessions
        ]

        for (const reductionStep of reductionSteps) {
          const reducedSessions = reductionStep()
          const retryResult = this.setItem(STORAGE_KEYS.CHAT_SESSIONS, reducedSessions)
          if (retryResult.success) {
            return retryResult
          }
        }
      }
      
      return result
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save sessions'
      }
    }
  }

  /**
   * @method loadSessions
   * @description Loads chat sessions from localStorage with decompression
   * 
   * @returns {ChatSession[]} Array of chat sessions
   */
  public loadSessions(): ChatSession[] {
    const sessions = this.getItem<any[]>(STORAGE_KEYS.CHAT_SESSIONS)
    
    if (!sessions || !Array.isArray(sessions)) {
      return []
    }

    try {
      // Convert timestamp strings back to Date objects and decompress content
      return sessions.map((session) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        messages: session.messages.map((message: any) => ({
          ...message,
          timestamp: new Date(message.timestamp),
          // Decompress content if it was compressed
          content: this.cleanupOptions.compressionEnabled && typeof message.content === 'string'
            ? this.decompressText(message.content)
            : message.content,
          // Clear images that were stored separately to avoid localStorage quota issues
          images: undefined,
        })),
      }))
    } catch (error) {
      console.warn('Failed to load sessions, returning empty array:', error)
      return []
    }
  }

  /**
   * @method saveImage
   * @description Saves an image to sessionStorage with automatic cleanup
   * 
   * @param {string} imageData - Base64 image data
   * @returns {string} Image reference ID
   */
  public saveImage(imageData: string): string {
    const imageId = this.generateImageId()
    const result = this.setSessionItem(imageId, imageData)
    
    if (result.success) {
      this.cleanupSessionStorage()
      return imageId
    } else {
      console.warn('Failed to save image to sessionStorage:', result.error)
      // Return the original data as fallback
      return imageData
    }
  }

  /**
   * @method loadImage
   * @description Loads an image from sessionStorage
   * 
   * @param {string} imageId - Image reference ID
   * @returns {string | null} Image data or null if not found
   */
  public loadImage(imageId: string): string | null {
    if (!imageId.startsWith(STORAGE_KEYS.IMAGE_PREFIX)) {
      // If it's not a reference ID, return as-is (might be a data URL)
      return imageId
    }
    
    return this.getSessionItem(imageId)
  }

  /**
   * @method saveSettings
   * @description Saves application settings to localStorage
   * 
   * @param {AppSettings} settings - Settings to save
   * @returns {StorageOperationResult} Operation result
   */
  public saveSettings(settings: AppSettings): StorageOperationResult {
    return this.setItem(STORAGE_KEYS.APP_SETTINGS, settings)
  }

  /**
   * @method loadSettings
   * @description Loads application settings from localStorage
   * 
   * @returns {AppSettings | null} Settings or null if not found
   */
  public loadSettings(): AppSettings | null {
    return this.getItem<AppSettings>(STORAGE_KEYS.APP_SETTINGS)
  }

  /**
   * @method saveApiKey
   * @description Saves API key to localStorage
   * 
   * @param {string} apiKey - API key to save
   * @returns {StorageOperationResult} Operation result
   */
  public saveApiKey(apiKey: string): StorageOperationResult {
    return this.setItem(STORAGE_KEYS.API_KEY, apiKey)
  }

  /**
   * @method loadApiKey
   * @description Loads API key from localStorage
   * 
   * @returns {string | null} API key or null if not found
   */
  public loadApiKey(): string | null {
    return this.getItem<string>(STORAGE_KEYS.API_KEY)
  }

  /**
   * @method clearApiKey
   * @description Removes API key from localStorage
   * 
   * @returns {boolean} True if successful
   */
  public clearApiKey(): boolean {
    return this.removeItem(STORAGE_KEYS.API_KEY)
  }

  /**
   * @method cleanupSessionStorage
   * @description Advanced cleanup of sessionStorage with size-based optimization
   * 
   * Monitors both the number of stored images and their total size,
   * removing old ones when limits are exceeded.
   */
  public cleanupSessionStorage(): void {
    try {
      const keys = Object.keys(sessionStorage)
      const imageKeys = keys.filter((key) => key.startsWith(STORAGE_KEYS.IMAGE_PREFIX))
      const maxImages = this.cleanupOptions.maxImages || 100

      // Calculate total size of images
      let totalSize = 0
      const imageData = imageKeys.map((key) => {
        const data = sessionStorage.getItem(key) || ''
        const size = data.length
        totalSize += size
        
        const timestamp = parseInt(key.split('_')[1] || '0')
        return { key, size, timestamp }
      })

      // Sort by timestamp (newest first)
      imageData.sort((a, b) => b.timestamp - a.timestamp)

      // Remove images if count exceeds limit
      if (imageData.length > maxImages) {
        imageData.slice(maxImages).forEach(({ key }) => {
          sessionStorage.removeItem(key)
        })
      }

      // Remove images if total size exceeds 8MB (leaving 2MB buffer)
      const maxTotalSize = 8 * 1024 * 1024 // 8MB
      if (totalSize > maxTotalSize) {
        let currentSize = 0
        const imagesToKeep = []
        
        for (const image of imageData) {
          if (currentSize + image.size <= maxTotalSize) {
            imagesToKeep.push(image.key)
            currentSize += image.size
          } else {
            sessionStorage.removeItem(image.key)
          }
        }
      }

      // Remove images older than 24 hours
      const maxAge = 24 * 60 * 60 * 1000 // 24 hours
      const now = Date.now()
      
      imageData.forEach(({ key, timestamp }) => {
        if (now - timestamp > maxAge) {
          sessionStorage.removeItem(key)
        }
      })

    } catch (error) {
      console.warn('Failed to cleanup sessionStorage:', error)
    }
  }

  /**
   * @method cleanupOldSessions
   * @description Advanced session cleanup with intelligent archiving
   * 
   * @returns {StorageOperationResult} Cleanup result
   */
  public cleanupOldSessions(): StorageOperationResult {
    try {
      const sessions = this.loadSessions()
      const maxAge = this.cleanupOptions.maxAge || (14 * 24 * 60 * 60 * 1000)
      const maxSessions = this.cleanupOptions.maxSessions || 20
      const now = Date.now()

      // Categorize sessions by importance
      const categorizedSessions = sessions.map((session) => {
        const age = now - session.createdAt.getTime()
        const messageCount = session.messages.length
        const hasImages = session.messages.some(msg => msg.images && msg.images.length > 0)
        
        // Calculate importance score
        let importance = 0
        importance += Math.max(0, 100 - (age / (24 * 60 * 60 * 1000))) // Newer = more important
        importance += Math.min(messageCount * 2, 50) // More messages = more important
        importance += hasImages ? 25 : 0 // Images = more important
        
        return {
          session,
          age,
          importance,
          messageCount
        }
      })

      // Sort by importance (highest first)
      categorizedSessions.sort((a, b) => b.importance - a.importance)

      // Filter out sessions that are too old (unless they're very important)
      const filteredSessions = categorizedSessions.filter(({ age, importance }) => {
        return age < maxAge || importance > 150 // Keep important old sessions
      })

      // Keep only the most important sessions within limits
      const limitedSessions = filteredSessions
        .slice(0, maxSessions)
        .map(({ session }) => session)

      // Archive sessions that are being removed (store minimal metadata)
      const removedSessions = sessions.filter(session => 
        !limitedSessions.find(kept => kept.id === session.id)
      )
      
      if (removedSessions.length > 0) {
        this.archiveSessionMetadata(removedSessions)
      }

      return this.saveSessions(limitedSessions)
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown cleanup error'
      }
    }
  }

  /**
   * @method handleQuotaExceeded
   * @description Handles quota exceeded errors by performing cleanup
   * 
   * @returns {StorageOperationResult} Cleanup result
   */
  public handleQuotaExceeded(): StorageOperationResult {
    try {
      // Clean up old sessions first
      const sessionCleanup = this.cleanupOldSessions()
      
      // Clean up session storage images
      this.cleanupSessionStorage()
      
      return sessionCleanup
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Cleanup failed'
      }
    }
  }

  /**
   * @method getStorageUsage
   * @description Gets storage usage information
   * 
   * @returns {StorageQuotaInfo} Storage usage information
   */
  public getStorageUsage(): StorageQuotaInfo {
    try {
      let used = 0
      
      // Calculate localStorage usage
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length
        }
      }

      // Estimate available space (most browsers have ~5-10MB limit)
      const estimated_total = 5 * 1024 * 1024 // 5MB estimate
      const available = Math.max(0, estimated_total - used)
      const percentage = (used / estimated_total) * 100

      return {
        used,
        available,
        total: estimated_total,
        percentage: Math.min(100, percentage)
      }
    } catch (error) {
      console.warn('Failed to calculate storage usage:', error)
      return {
        used: 0,
        available: 0,
        total: 0,
        percentage: 0
      }
    }
  }

  /**
   * @method getSessionStorageUsage
   * @description Gets sessionStorage usage information
   * 
   * @returns {StorageQuotaInfo} Session storage usage information
   */
  public getSessionStorageUsage(): StorageQuotaInfo {
    try {
      let used = 0
      
      // Calculate sessionStorage usage
      for (const key in sessionStorage) {
        if (sessionStorage.hasOwnProperty(key)) {
          used += sessionStorage[key].length + key.length
        }
      }

      // Estimate available space (sessionStorage typically has more space)
      const estimated_total = 10 * 1024 * 1024 // 10MB estimate
      const available = Math.max(0, estimated_total - used)
      const percentage = (used / estimated_total) * 100

      return {
        used,
        available,
        total: estimated_total,
        percentage: Math.min(100, percentage)
      }
    } catch (error) {
      console.warn('Failed to calculate session storage usage:', error)
      return {
        used: 0,
        available: 0,
        total: 0,
        percentage: 0
      }
    }
  }

  /**
   * @method isQuotaExceededError
   * @description Checks if an error is a quota exceeded error
   * 
   * @param {unknown} error - Error to check
   * @returns {boolean} True if quota exceeded error
   */
  private isQuotaExceededError(error: unknown): boolean {
    return (
      error instanceof Error &&
      (error.name === 'QuotaExceededError' ||
        error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        error.message.includes('quota') ||
        error.message.includes('storage'))
    )
  }

  /**
   * @method generateImageId
   * @description Generates a unique image ID for sessionStorage
   * 
   * @returns {string} Unique image ID
   */
  private generateImageId(): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substr(2, 9)
    return `${STORAGE_KEYS.IMAGE_PREFIX}${timestamp}_${random}`
  }

  /**
   * @method compressText
   * @description Simple text compression using LZ-string-like algorithm
   * 
   * @param {string} text - Text to compress
   * @returns {string} Compressed text
   */
  private compressText(text: string): string {
    if (!text || text.length < 100) {
      return text // Don't compress short texts
    }

    try {
      // Simple compression: replace common patterns
      let compressed = text
        .replace(/\s+/g, ' ') // Normalize whitespace
        .replace(/\n\s*\n/g, '\n') // Remove empty lines
        .trim()

      // If compression didn't help much, return original
      if (compressed.length > text.length * 0.9) {
        return text
      }

      return `__COMPRESSED__${compressed}`
    } catch (error) {
      console.warn('Text compression failed:', error)
      return text
    }
  }

  /**
   * @method decompressText
   * @description Decompresses text compressed by compressText
   * 
   * @param {string} text - Text to decompress
   * @returns {string} Decompressed text
   */
  private decompressText(text: string): string {
    if (!text.startsWith('__COMPRESSED__')) {
      return text
    }

    try {
      return text.substring('__COMPRESSED__'.length)
    } catch (error) {
      console.warn('Text decompression failed:', error)
      return text
    }
  }

  /**
   * @method archiveSessionMetadata
   * @description Archives minimal session metadata for removed sessions
   * 
   * @param {ChatSession[]} sessions - Sessions to archive
   */
  private archiveSessionMetadata(sessions: ChatSession[]): void {
    try {
      const existingArchive = this.getItem<any[]>('archived-sessions') || []
      
      const newArchiveEntries = sessions.map(session => ({
        id: session.id,
        title: session.title,
        createdAt: session.createdAt,
        messageCount: session.messages.length,
        archivedAt: new Date()
      }))

      const updatedArchive = [...existingArchive, ...newArchiveEntries]
        .slice(-50) // Keep only last 50 archived sessions

      this.setItem('archived-sessions', updatedArchive)
    } catch (error) {
      console.warn('Failed to archive session metadata:', error)
    }
  }

  /**
   * @method getArchivedSessions
   * @description Gets list of archived session metadata
   * 
   * @returns {any[]} Array of archived session metadata
   */
  public getArchivedSessions(): any[] {
    return this.getItem<any[]>('archived-sessions') || []
  }

  /**
   * @method performMaintenanceCleanup
   * @description Performs comprehensive maintenance cleanup
   * 
   * @returns {StorageOperationResult} Cleanup result
   */
  public performMaintenanceCleanup(): StorageOperationResult {
    try {
      const results = {
        sessionsCleanedUp: false,
        imagesCleanedUp: false,
        storageOptimized: false
      }

      // Check if cleanup is needed
      const storageInfo = this.getStorageUsage()
      const sessionStorageInfo = this.getSessionStorageUsage()
      
      const needsCleanup = storageInfo.percentage > (this.cleanupOptions.autoCleanupThreshold || 80) ||
                          sessionStorageInfo.percentage > 70

      if (needsCleanup) {
        // Clean up sessions
        const sessionCleanup = this.cleanupOldSessions()
        results.sessionsCleanedUp = sessionCleanup.success

        // Clean up images
        this.cleanupSessionStorage()
        results.imagesCleanedUp = true

        // Optimize storage by removing orphaned data
        this.removeOrphanedData()
        results.storageOptimized = true
      }

      return {
        success: true,
        error: undefined,
        metadata: results
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Maintenance cleanup failed'
      }
    }
  }

  /**
   * @method removeOrphanedData
   * @description Removes orphaned data from storage
   */
  private removeOrphanedData(): void {
    try {
      // Remove any keys that don't match expected patterns
      const validPrefixes = Object.values(STORAGE_KEYS)
      const allKeys = Object.keys(localStorage)

      allKeys.forEach(key => {
        const isValidKey = validPrefixes.some(prefix => 
          key === prefix || key.startsWith(prefix)
        ) || key === 'archived-sessions'

        if (!isValidKey && key.startsWith('chat-') || key.startsWith('openai-')) {
          // Remove old or orphaned keys
          localStorage.removeItem(key)
        }
      })
    } catch (error) {
      console.warn('Failed to remove orphaned data:', error)
    }
  }

  /**
   * @method getDetailedStorageInfo
   * @description Gets detailed storage information including breakdown by category
   * 
   * @returns {object} Detailed storage information
   */
  public getDetailedStorageInfo(): {
    localStorage: StorageQuotaInfo & { breakdown: Record<string, number> }
    sessionStorage: StorageQuotaInfo & { breakdown: Record<string, number> }
  } {
    const localStorageInfo = this.getStorageUsage()
    const sessionStorageInfo = this.getSessionStorageUsage()

    // Calculate breakdown for localStorage
    const localBreakdown: Record<string, number> = {}
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const item = localStorage.getItem(key)
      localBreakdown[name] = item ? item.length : 0
    })

    // Calculate breakdown for sessionStorage
    const sessionBreakdown: Record<string, number> = {
      images: 0,
      other: 0
    }

    Object.keys(sessionStorage).forEach(key => {
      const item = sessionStorage.getItem(key) || ''
      if (key.startsWith(STORAGE_KEYS.IMAGE_PREFIX)) {
        sessionBreakdown.images += item.length
      } else {
        sessionBreakdown.other += item.length
      }
    })

    return {
      localStorage: { ...localStorageInfo, breakdown: localBreakdown },
      sessionStorage: { ...sessionStorageInfo, breakdown: sessionBreakdown }
    }
  }
}

/**
 * Default storage service instance
 */
export const storageService = StorageService.getInstance()

/**
 * Utility functions for direct storage operations
 */

/**
 * @function saveToLocalStorage
 * @description Utility function to save data to localStorage
 * 
 * @param {string} key - Storage key
 * @param {any} data - Data to save
 * @returns {StorageOperationResult} Operation result
 */
export const saveToLocalStorage = (key: string, data: any): StorageOperationResult => {
  return storageService.setItem(key, data)
}

/**
 * @function loadFromLocalStorage
 * @description Utility function to load data from localStorage
 * 
 * @param {string} key - Storage key
 * @returns {T | null} Loaded data or null
 */
export const loadFromLocalStorage = <T>(key: string): T | null => {
  return storageService.getItem<T>(key)
}

/**
 * @function clearLocalStorage
 * @description Utility function to clear localStorage
 * 
 * @param {string} key - Storage key to remove
 * @returns {boolean} True if successful
 */
export const clearLocalStorage = (key: string): boolean => {
  return storageService.removeItem(key)
}

/**
 * @function handleStorageQuotaExceeded
 * @description Utility function to handle storage quota exceeded errors
 * 
 * @returns {StorageOperationResult} Cleanup result
 */
export const handleStorageQuotaExceeded = (): StorageOperationResult => {
  return storageService.handleQuotaExceeded()
}

/**
 * @function getStorageInfo
 * @description Utility function to get storage usage information
 * 
 * @returns {StorageQuotaInfo} Storage usage information
 */
export const getStorageInfo = (): StorageQuotaInfo => {
  return storageService.getStorageUsage()
}