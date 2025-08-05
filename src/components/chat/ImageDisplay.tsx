/**
 * @fileoverview ImageDisplay Component
 * 
 * This component handles the display of images with download functionality
 * and proper error handling for both data URLs and image references.
 */

import React, { useState } from 'react'
import { Download, Eye, AlertCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { ImageDisplayProps } from '@/types'
import { isImageReference, loadImage } from '@/utils/image'

/**
 * @component ImageDisplay
 * @description Displays images with download functionality and error handling
 */
export const ImageDisplay: React.FC<ImageDisplayProps> = ({
  imageUrl,
  alt = 'Image',
  onDownload
}) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Handle both data URLs and image references
  let actualImageUrl = imageUrl
  if (isImageReference(imageUrl)) {
    const storedImage = loadImage(imageUrl)
    if (storedImage) {
      actualImageUrl = storedImage
    } else {
      console.error('Image reference not found:', imageUrl)
      return (
        <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>Image not found (may have been cleared from storage)</span>
        </div>
      )
    }
  }

  const handleImageLoad = () => {
    setIsLoading(false)
    setHasError(false)
  }

  const handleImageError = () => {
    setIsLoading(false)
    setHasError(true)
    console.error('Failed to load image:', imageUrl)
  }

  const handleDownload = () => {
    if (onDownload) {
      const filename = `image-${Date.now()}.png`
      onDownload(imageUrl, filename)
    }
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  if (hasError) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <span>Failed to load image</span>
      </div>
    )
  }

  return (
    <>
      <div className="relative group inline-block">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}

        <img
          src={actualImageUrl}
          alt={alt}
          className={cn(
            "max-w-full h-auto rounded-lg border shadow-sm cursor-pointer transition-opacity",
            "object-contain", // Maintain aspect ratio
            isLoading ? "opacity-0" : "opacity-100"
          )}
          style={{
            maxHeight: window.innerWidth < 640 ? '250px' :
              window.innerWidth < 1024 ? '350px' : '400px',
            maxWidth: '100%'
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          onClick={toggleFullscreen}
        />

        {/* Overlay buttons - responsive */}
        <div className={cn(
          "absolute top-2 right-2 flex gap-1 sm:gap-2 transition-opacity",
          "opacity-100 sm:opacity-0 sm:group-hover:opacity-100" // Always visible on mobile
        )}>
          <button
            onClick={toggleFullscreen}
            className={cn(
              "bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors touch-manipulation",
              "p-1.5 sm:p-2" // Smaller on mobile
            )}
            title="View fullscreen"
          >
            <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>

          {onDownload && (
            <button
              onClick={handleDownload}
              className={cn(
                "bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors touch-manipulation",
                "p-1.5 sm:p-2" // Smaller on mobile
              )}
              title="Download image"
            >
              <Download className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Fullscreen modal - responsive */}
      {isFullscreen && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-2 sm:p-4"
          onClick={toggleFullscreen}
        >
          <div className="relative max-w-full max-h-full">
            <img
              src={actualImageUrl}
              alt={alt}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex gap-1 sm:gap-2">
              {onDownload && (
                <button
                  onClick={handleDownload}
                  className={cn(
                    "bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors touch-manipulation",
                    "p-2 sm:p-3"
                  )}
                  title="Download image"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}

              <button
                onClick={toggleFullscreen}
                className={cn(
                  "bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors touch-manipulation",
                  "p-2 sm:p-3 text-sm sm:text-base"
                )}
                title="Close fullscreen"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/**
 * @component ImageGallery
 * @description Displays multiple images in a grid layout
 */
export const ImageGallery: React.FC<{
  images: string[]
  onImageDownload?: (imageUrl: string, filename: string) => void
}> = ({ images, onImageDownload }) => {
  if (!images || images.length === 0) {
    return null
  }

  return (
    <div className={cn(
      "grid gap-2 mt-3",
      images.length === 1 ? "grid-cols-1" :
        images.length === 2 ? "grid-cols-2" :
          "grid-cols-2 md:grid-cols-3"
    )}>
      {images.map((imageUrl, index) => (
        <ImageDisplay
          key={index}
          imageUrl={imageUrl}
          alt={`Generated image ${index + 1}`}
          onDownload={onImageDownload}
        />
      ))}
    </div>
  )
}