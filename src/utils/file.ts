/**
 * @fileoverview File Processing Utilities
 * 
 * This module provides utility functions for file operations including
 * base64 conversion, file size formatting, and file type validation.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

/**
 * @function fileToBase64
 * @description Converts a File object to base64 string
 *
 * Uses FileReader API to read file as data URL and extracts
 * the base64 portion for API transmission.
 *
 * @param {File} file - The file to convert
 * @returns {Promise<string>} Base64 string representation of the file
 * @throws {Error} When file reading fails or file is invalid
 *
 * @example
 * const base64 = await fileToBase64(fileInput.files[0])
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'))
      return
    }

    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      const result = reader.result as string
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1]
      if (base64) {
        resolve(base64)
      } else {
        reject(new Error('Failed to convert file to base64'))
      }
    }
    reader.onerror = (error) => reject(new Error(`File reading failed: ${error}`))
  })
}

/**
 * @function formatFileSize
 * @description Formats file size in bytes to human-readable format
 *
 * Converts bytes to appropriate units (Bytes, KB, MB, GB) with
 * proper decimal formatting.
 *
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size string
 *
 * @example
 * formatFileSize(1024) // "1 KB"
 * formatFileSize(1048576) // "1 MB"
 * formatFileSize(0) // "0 Bytes"
 */
export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes === 0 || isNaN(bytes)) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * @function validateFileType
 * @description Validates if a file matches allowed MIME types
 *
 * Checks the file's MIME type against a list of allowed types.
 * Supports wildcard matching (e.g., "image/*").
 *
 * @param {File} file - The file to validate
 * @param {string[]} allowedTypes - Array of allowed MIME types
 * @returns {boolean} True if file type is allowed, false otherwise
 *
 * @example
 * validateFileType(file, ['image/*', 'application/pdf']) // true for images and PDFs
 * validateFileType(file, ['image/jpeg', 'image/png']) // true only for JPEG and PNG
 */
export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  if (!file || !file.type) return false
  
  return allowedTypes.some(allowedType => {
    if (allowedType.endsWith('/*')) {
      // Handle wildcard types like "image/*"
      const baseType = allowedType.slice(0, -2)
      return file.type.startsWith(baseType + '/')
    }
    return file.type === allowedType
  })
}

/**
 * @function validateFileSize
 * @description Validates if a file size is within allowed limits
 *
 * @param {File} file - The file to validate
 * @param {number} maxSizeBytes - Maximum allowed file size in bytes
 * @returns {boolean} True if file size is within limits, false otherwise
 *
 * @example
 * validateFileSize(file, 5 * 1024 * 1024) // true if file is under 5MB
 */
export const validateFileSize = (file: File, maxSizeBytes: number): boolean => {
  if (!file) return false
  return file.size <= maxSizeBytes
}

/**
 * @function getFileExtension
 * @description Extracts file extension from filename
 *
 * @param {string} filename - The filename to extract extension from
 * @returns {string} File extension (without dot) or empty string if none
 *
 * @example
 * getFileExtension('document.pdf') // 'pdf'
 * getFileExtension('image.jpeg') // 'jpeg'
 * getFileExtension('noextension') // ''
 */
export const getFileExtension = (filename: string): string => {
  if (!filename) return ''
  const lastDotIndex = filename.lastIndexOf('.')
  return lastDotIndex > 0 ? filename.slice(lastDotIndex + 1).toLowerCase() : ''
}

/**
 * @function isImageFile
 * @description Checks if a file is an image based on MIME type
 *
 * @param {File} file - The file to check
 * @returns {boolean} True if file is an image, false otherwise
 *
 * @example
 * isImageFile(file) // true for image files
 */
export const isImageFile = (file: File): boolean => {
  return file.type.startsWith('image/')
}