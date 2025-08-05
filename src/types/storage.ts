/**
 * @fileoverview Storage-related type definitions
 * 
 * This file contains TypeScript interfaces for storage operations,
 * including localStorage and sessionStorage utilities.
 */

import { ChatSession } from './chat'
import { AppSettings } from './settings'

/**
 * @interface StorageQuotaInfo
 * @description Information about storage quota usage
 */
export interface StorageQuotaInfo {
  used: number
  available: number
  total: number
  percentage: number
}

/**
 * @interface StorageError
 * @description Storage operation error information
 */
export interface StorageError {
  name: string
  message: string
  isQuotaExceeded: boolean
}

/**
 * @interface SessionStorageData
 * @description Structure for session data stored in localStorage
 */
export interface SessionStorageData {
  sessions: ChatSession[]
  lastUpdated: Date
}

/**
 * @interface ImageStorageData
 * @description Structure for image data stored in sessionStorage
 */
export interface ImageStorageData {
  imageId: string
  dataUrl: string
  timestamp: Date
  size: number
}

/**
 * @interface StorageService
 * @description Interface for storage service operations
 */
export interface StorageService {
  // Session management
  saveSessions: (sessions: ChatSession[]) => void
  loadSessions: () => ChatSession[]
  
  // Settings management
  saveSettings: (settings: AppSettings) => void
  loadSettings: () => AppSettings | null
  
  // Image management
  saveImage: (imageData: string) => string
  loadImage: (imageId: string) => string | null
  cleanupImages: () => void
  
  // Storage utilities
  getQuotaInfo: () => StorageQuotaInfo
  handleQuotaExceeded: () => void
  clearStorage: (key: string) => void
}

/**
 * @interface StorageKeys
 * @description Constants for storage keys
 */
export interface StorageKeys {
  readonly SESSIONS: 'chat-sessions'
  readonly SETTINGS: 'chat-settings'
  readonly API_KEY: 'openai-api-key'
  readonly USER_PREFERENCES: 'user-preferences'
}

/**
 * @type StorageType
 * @description Union type for storage types
 */
export type StorageType = 'localStorage' | 'sessionStorage'

/**
 * @type StorageOperation
 * @description Union type for storage operations
 */
export type StorageOperation = 'get' | 'set' | 'remove' | 'clear'