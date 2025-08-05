/**
 * @fileoverview Advanced File Processing Utilities
 * 
 * This module provides efficient file processing utilities with streaming support,
 * chunked processing, and memory optimization for large files.
 */

/**
 * @interface FileProcessingOptions
 * @description Options for file processing operations
 */
export interface FileProcessingOptions {
  chunkSize?: number
  maxFileSize?: number
  compressionQuality?: number
  progressCallback?: (progress: number) => void
  abortSignal?: AbortSignal
}

/**
 * @interface ProcessingResult
 * @description Result of file processing operation
 */
export interface ProcessingResult {
  success: boolean
  data?: string
  error?: string
  originalSize: number
  processedSize: number
  compressionRatio?: number
}

/**
 * Default processing options
 */
const DEFAULT_OPTIONS: Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>> = {
  chunkSize: 64 * 1024, // 64KB chunks
  maxFileSize: 10 * 1024 * 1024, // 10MB max
  compressionQuality: 0.8
}

/**
 * @class FileProcessor
 * @description Advanced file processor with streaming and optimization capabilities
 */
export class FileProcessor {
  private static instance: FileProcessor

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): FileProcessor {
    if (!FileProcessor.instance) {
      FileProcessor.instance = new FileProcessor()
    }
    return FileProcessor.instance
  }

  /**
   * @method processFileToBase64
   * @description Processes a file to base64 with streaming and optimization
   * 
   * @param {File} file - File to process
   * @param {FileProcessingOptions} options - Processing options
   * @returns {Promise<ProcessingResult>} Processing result
   */
  public async processFileToBase64(
    file: File, 
    options: FileProcessingOptions = {}
  ): Promise<ProcessingResult> {
    const opts = { ...DEFAULT_OPTIONS, ...options }

    try {
      // Validate file size
      if (file.size > opts.maxFileSize) {
        return {
          success: false,
          error: `File size (${this.formatFileSize(file.size)}) exceeds maximum allowed size (${this.formatFileSize(opts.maxFileSize)})`,
          originalSize: file.size,
          processedSize: 0
        }
      }

      // Check if processing was aborted
      if (options.abortSignal?.aborted) {
        return {
          success: false,
          error: 'Processing aborted',
          originalSize: file.size,
          processedSize: 0
        }
      }

      let processedData: string

      // Use different processing strategies based on file type and size
      if (file.type.startsWith('image/') && file.size > 1024 * 1024) {
        // Large images: compress and process in chunks
        processedData = await this.processLargeImage(file, opts)
      } else if (file.size > opts.chunkSize * 10) {
        // Large files: process in chunks
        processedData = await this.processFileInChunks(file, opts)
      } else {
        // Small files: process normally
        processedData = await this.processFileNormally(file, opts)
      }

      const processedSize = processedData.length
      const compressionRatio = file.size > 0 ? processedSize / file.size : 1

      return {
        success: true,
        data: processedData,
        originalSize: file.size,
        processedSize,
        compressionRatio
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown processing error',
        originalSize: file.size,
        processedSize: 0
      }
    }
  }

  /**
   * @method processLargeImage
   * @description Processes large images with compression
   * 
   * @param {File} file - Image file to process
   * @param {Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>>} options - Processing options
   * @returns {Promise<string>} Base64 encoded image data
   */
  private async processLargeImage(
    file: File, 
    options: Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>>
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        try {
          // Calculate optimal dimensions to reduce file size
          const maxDimension = 1920 // Max width or height
          let { width, height } = img

          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height)
            width *= ratio
            height *= ratio
          }

          canvas.width = width
          canvas.height = height

          // Draw and compress
          ctx?.drawImage(img, 0, 0, width, height)
          
          const compressedDataUrl = canvas.toDataURL(file.type, options.compressionQuality)
          resolve(compressedDataUrl)

          // Cleanup
          canvas.remove()
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }

  /**
   * @method processFileInChunks
   * @description Processes files in chunks to avoid memory issues
   * 
   * @param {File} file - File to process
   * @param {Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>> & FileProcessingOptions} options - Processing options
   * @returns {Promise<string>} Base64 encoded file data
   */
  private async processFileInChunks(
    file: File, 
    options: Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>> & FileProcessingOptions
  ): Promise<string> {
    const chunks: string[] = []
    const totalChunks = Math.ceil(file.size / options.chunkSize)
    
    for (let i = 0; i < totalChunks; i++) {
      // Check for abort signal
      if (options.abortSignal?.aborted) {
        throw new Error('Processing aborted')
      }

      const start = i * options.chunkSize
      const end = Math.min(start + options.chunkSize, file.size)
      const chunk = file.slice(start, end)

      const chunkBase64 = await this.fileToBase64Chunk(chunk)
      chunks.push(chunkBase64)

      // Report progress
      const progress = ((i + 1) / totalChunks) * 100
      options.progressCallback?.(progress)

      // Yield control to prevent blocking
      await this.sleep(0)
    }

    // Combine chunks (remove data URL prefixes except for the first one)
    const firstChunk = chunks[0]
    const remainingChunks = chunks.slice(1).map(chunk => {
      const commaIndex = chunk.indexOf(',')
      return commaIndex !== -1 ? chunk.substring(commaIndex + 1) : chunk
    })

    return firstChunk + remainingChunks.join('')
  }

  /**
   * @method processFileNormally
   * @description Processes small files normally
   * 
   * @param {File} file - File to process
   * @param {Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>> & FileProcessingOptions} options - Processing options
   * @returns {Promise<string>} Base64 encoded file data
   */
  private async processFileNormally(
    file: File, 
    options: Required<Omit<FileProcessingOptions, 'progressCallback' | 'abortSignal'>> & FileProcessingOptions
  ): Promise<string> {
    const result = await this.fileToBase64Chunk(file)
    options.progressCallback?.(100)
    return result
  }

  /**
   * @method fileToBase64Chunk
   * @description Converts a file chunk to base64
   * 
   * @param {Blob} chunk - File chunk to convert
   * @returns {Promise<string>} Base64 encoded chunk
   */
  private fileToBase64Chunk(chunk: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error('Failed to read file chunk'))
        }
      }
      
      reader.onerror = () => reject(new Error('File reading error'))
      reader.readAsDataURL(chunk)
    })
  }

  /**
   * @method validateFile
   * @description Validates file before processing
   * 
   * @param {File} file - File to validate
   * @param {string[]} allowedTypes - Allowed MIME types
   * @param {number} maxSize - Maximum file size in bytes
   * @returns {boolean} True if file is valid
   */
  public validateFile(file: File, allowedTypes: string[] = [], maxSize: number = DEFAULT_OPTIONS.maxFileSize): boolean {
    // Check file size
    if (file.size > maxSize) {
      return false
    }

    // Check file type if specified
    if (allowedTypes.length > 0) {
      const isAllowed = allowedTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.slice(0, -1))
        }
        return file.type === type
      })
      
      if (!isAllowed) {
        return false
      }
    }

    return true
  }

  /**
   * @method formatFileSize
   * @description Formats file size in human-readable format
   * 
   * @param {number} bytes - Size in bytes
   * @returns {string} Formatted size string
   */
  public formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }

  /**
   * @method sleep
   * @description Utility function to yield control
   * 
   * @param {number} ms - Milliseconds to sleep
   * @returns {Promise<void>} Promise that resolves after specified time
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * @method estimateProcessingTime
   * @description Estimates processing time for a file
   * 
   * @param {File} file - File to estimate for
   * @returns {number} Estimated processing time in milliseconds
   */
  public estimateProcessingTime(file: File): number {
    const baseTime = 100 // Base processing time in ms
    const sizeMultiplier = file.size / (1024 * 1024) // Size in MB
    const typeMultiplier = file.type.startsWith('image/') ? 2 : 1 // Images take longer
    
    return Math.max(baseTime, baseTime * sizeMultiplier * typeMultiplier)
  }

  /**
   * @method createProcessingAbortController
   * @description Creates an abort controller for file processing
   * 
   * @param {number} timeoutMs - Timeout in milliseconds
   * @returns {AbortController} Abort controller
   */
  public createProcessingAbortController(timeoutMs: number = 30000): AbortController {
    const controller = new AbortController()
    
    setTimeout(() => {
      controller.abort()
    }, timeoutMs)
    
    return controller
  }
}

/**
 * Default file processor instance
 */
export const fileProcessor = FileProcessor.getInstance()

/**
 * Utility functions for direct file processing
 */

/**
 * @function processFileToBase64
 * @description Utility function to process a file to base64
 * 
 * @param {File} file - File to process
 * @param {FileProcessingOptions} options - Processing options
 * @returns {Promise<ProcessingResult>} Processing result
 */
export const processFileToBase64 = (
  file: File, 
  options?: FileProcessingOptions
): Promise<ProcessingResult> => {
  return fileProcessor.processFileToBase64(file, options)
}

/**
 * @function validateFile
 * @description Utility function to validate a file
 * 
 * @param {File} file - File to validate
 * @param {string[]} allowedTypes - Allowed MIME types
 * @param {number} maxSize - Maximum file size
 * @returns {boolean} True if file is valid
 */
export const validateFile = (
  file: File, 
  allowedTypes?: string[], 
  maxSize?: number
): boolean => {
  return fileProcessor.validateFile(file, allowedTypes, maxSize)
}

/**
 * @function formatFileSize
 * @description Utility function to format file size
 * 
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
export const formatFileSize = (bytes: number): string => {
  return fileProcessor.formatFileSize(bytes)
}

/**
 * @function estimateProcessingTime
 * @description Utility function to estimate processing time
 * 
 * @param {File} file - File to estimate for
 * @returns {number} Estimated processing time in milliseconds
 */
export const estimateProcessingTime = (file: File): number => {
  return fileProcessor.estimateProcessingTime(file)
}