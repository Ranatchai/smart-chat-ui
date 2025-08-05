/**
 * @fileoverview Image Processing Utilities
 * 
 * This module provides utility functions for image operations including
 * storage management, download functionality, and image reference handling.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

/**
 * @function downloadImage
 * @description Downloads an image from a URL or image reference
 *
 * Handles both data URLs and image references stored in sessionStorage.
 * Creates a temporary download link and triggers the download.
 *
 * @param {string} imageUrl - Image URL or reference ID
 * @param {string} filename - Desired filename for the download
 * @returns {void}
 *
 * @example
 * downloadImage('data:image/png;base64,...', 'my-image.png')
 * downloadImage('img_123456789_abc', 'generated-image.png')
 */
export const downloadImage = (imageUrl: string, filename: string): void => {
  // Handle both data URLs and image references
  let actualImageUrl = imageUrl
  if (imageUrl.startsWith('img_')) {
    const storedImage = sessionStorage.getItem(imageUrl)
    if (storedImage) {
      actualImageUrl = storedImage
    } else {
      console.error('Image reference not found in storage:', imageUrl)
      return
    }
  }

  try {
    const link = document.createElement('a')
    link.href = actualImageUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (error) {
    console.error('Failed to download image:', error)
  }
}

/**
 * @function generateImageId
 * @description Generates a unique image reference ID
 *
 * Creates a unique identifier for storing images in sessionStorage.
 * Format: img_{timestamp}_{randomString}
 *
 * @returns {string} Unique image reference ID
 *
 * @example
 * const imageId = generateImageId() // 'img_1234567890_abc123def'
 */
export const generateImageId = (): string => {
  const timestamp = Date.now()
  const randomString = Math.random().toString(36).substr(2, 9)
  return `img_${timestamp}_${randomString}`
}

/**
 * @function isImageReference
 * @description Checks if a string is an image reference ID
 *
 * Validates if the provided string follows the image reference format.
 *
 * @param {string} url - String to validate
 * @returns {boolean} True if string is an image reference, false otherwise
 *
 * @example
 * isImageReference('img_1234567890_abc') // true
 * isImageReference('data:image/png;base64,...') // false
 * isImageReference('https://example.com/image.jpg') // false
 */
export const isImageReference = (url: string): boolean => {
  return typeof url === 'string' && url.startsWith('img_')
}

/**
 * @function storeImage
 * @description Stores an image in sessionStorage with automatic cleanup
 *
 * Stores image data in sessionStorage using a generated reference ID.
 * Automatically triggers cleanup to prevent storage quota issues.
 *
 * @param {string} imageData - Base64 image data or data URL
 * @returns {string} Image reference ID for retrieval
 * @throws {Error} When storage fails
 *
 * @example
 * const imageId = storeImage('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...')
 */
export const storeImage = (imageData: string): string => {
  const imageId = generateImageId()
  
  try {
    // Ensure data URL format
    const fullImageUrl = imageData.startsWith('data:') 
      ? imageData 
      : `data:image/png;base64,${imageData}`
    
    sessionStorage.setItem(imageId, fullImageUrl)
    cleanupImages()
    return imageId
  } catch (error) {
    console.error('Failed to store image in sessionStorage:', error)
    throw new Error('Failed to store image: storage quota may be exceeded')
  }
}

/**
 * @function loadImage
 * @description Retrieves an image from sessionStorage
 *
 * Loads image data using the provided reference ID.
 *
 * @param {string} imageId - Image reference ID
 * @returns {string | null} Image data URL or null if not found
 *
 * @example
 * const imageData = loadImage('img_1234567890_abc')
 */
export const loadImage = (imageId: string): string | null => {
  if (!isImageReference(imageId)) {
    return null
  }
  
  return sessionStorage.getItem(imageId)
}

/**
 * @function cleanupImages
 * @description Cleans up old images from sessionStorage to prevent quota issues
 *
 * Monitors the number of stored images and removes old ones when
 * the count exceeds the limit. Images are sorted by timestamp to keep
 * the most recent ones.
 *
 * @param {number} maxImages - Maximum number of images to keep (default: 50)
 * @returns {void}
 *
 * @example
 * cleanupImages() // Keep 50 most recent images
 * cleanupImages(100) // Keep 100 most recent images
 */
export const cleanupImages = (maxImages: number = 50): void => {
  try {
    // Get all keys from sessionStorage
    const keys = Object.keys(sessionStorage)
    const imageKeys = keys.filter(key => key.startsWith('img_'))

    if (imageKeys.length > maxImages) {
      // Sort by timestamp (newest first) and remove old ones
      const sortedKeys = imageKeys.sort((a, b) => {
        const timestampA = parseInt(a.split('_')[1] || '0')
        const timestampB = parseInt(b.split('_')[1] || '0')
        return timestampB - timestampA
      })

      // Remove old images
      sortedKeys.slice(maxImages).forEach(key => {
        sessionStorage.removeItem(key)
      })
      
      console.log(`Cleaned up ${sortedKeys.length - maxImages} old images from storage`)
    }
  } catch (error) {
    console.error('Failed to cleanup images:', error)
  }
}

/**
 * @function getStoredImageCount
 * @description Gets the count of images currently stored in sessionStorage
 *
 * @returns {number} Number of stored images
 *
 * @example
 * const count = getStoredImageCount() // 25
 */
export const getStoredImageCount = (): number => {
  try {
    const keys = Object.keys(sessionStorage)
    return keys.filter(key => key.startsWith('img_')).length
  } catch (error) {
    console.error('Failed to get stored image count:', error)
    return 0
  }
}

/**
 * @function clearAllImages
 * @description Removes all stored images from sessionStorage
 *
 * @returns {void}
 *
 * @example
 * clearAllImages() // Removes all stored images
 */
export const clearAllImages = (): void => {
  try {
    const keys = Object.keys(sessionStorage)
    const imageKeys = keys.filter(key => key.startsWith('img_'))
    
    imageKeys.forEach(key => {
      sessionStorage.removeItem(key)
    })
    
    console.log(`Cleared ${imageKeys.length} images from storage`)
  } catch (error) {
    console.error('Failed to clear images:', error)
  }
}

/**
 * @function validateImageData
 * @description Validates if a string contains valid image data
 *
 * @param {string} imageData - Image data to validate
 * @returns {boolean} True if valid image data, false otherwise
 *
 * @example
 * validateImageData('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...') // true
 * validateImageData('invalid-data') // false
 */
export const validateImageData = (imageData: string): boolean => {
  if (!imageData || typeof imageData !== 'string') {
    return false
  }
  
  // Check for data URL format
  const dataUrlPattern = /^data:image\/(png|jpeg|jpg|gif|webp);base64,/
  return dataUrlPattern.test(imageData)
}