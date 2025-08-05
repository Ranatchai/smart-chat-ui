/**
 * @fileoverview Utility type definitions
 * 
 * This file contains TypeScript interfaces and types for utility functions
 * including file operations, image processing, and general helpers.
 */

/**
 * @interface FileProcessingResult
 * @description Result of file processing operations
 */
export interface FileProcessingResult {
  success: boolean
  data?: string
  error?: string
  fileInfo?: {
    name: string
    size: number
    type: string
  }
}

/**
 * @interface ImageProcessingOptions
 * @description Options for image processing operations
 */
export interface ImageProcessingOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
  format?: 'jpeg' | 'png' | 'webp'
}

/**
 * @interface FileValidationOptions
 * @description Options for file validation
 */
export interface FileValidationOptions {
  allowedTypes?: string[]
  maxSize?: number
  minSize?: number
}

/**
 * @interface FileValidationResult
 * @description Result of file validation
 */
export interface FileValidationResult {
  isValid: boolean
  errors: string[]
}

/**
 * @interface DownloadOptions
 * @description Options for file download operations
 */
export interface DownloadOptions {
  filename?: string
  mimeType?: string
}

/**
 * @interface CleanupOptions
 * @description Options for cleanup operations
 */
export interface CleanupOptions {
  maxItems?: number
  maxAge?: number // in milliseconds
  pattern?: RegExp
}

/**
 * @interface UtilityFunctions
 * @description Interface for utility function collections
 */
export interface UtilityFunctions {
  // File operations
  fileToBase64: (file: File) => Promise<string>
  formatFileSize: (bytes: number) => string
  validateFile: (file: File, options?: FileValidationOptions) => FileValidationResult
  
  // Image operations
  downloadImage: (imageUrl: string, filename: string) => void
  generateImageId: () => string
  isImageReference: (url: string) => boolean
  
  // Storage cleanup
  cleanupStorage: (options?: CleanupOptions) => void
  
  // General utilities
  generateId: () => string
  formatDate: (date: Date) => string
  debounce: <T extends (...args: any[]) => any>(func: T, delay: number) => T
  throttle: <T extends (...args: any[]) => any>(func: T, delay: number) => T
}

/**
 * @type FileType
 * @description Union type for supported file types
 */
export type FileType = 'image' | 'document' | 'text' | 'video' | 'audio' | 'other'

/**
 * @type ImageFormat
 * @description Union type for supported image formats
 */
export type ImageFormat = 'jpeg' | 'jpg' | 'png' | 'gif' | 'webp' | 'svg'

/**
 * @type SizeUnit
 * @description Union type for file size units
 */
export type SizeUnit = 'Bytes' | 'KB' | 'MB' | 'GB' | 'TB'