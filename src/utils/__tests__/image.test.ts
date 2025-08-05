import { describe, it, expect, vi } from 'vitest'
import { downloadImage, generateImageId, isImageReference } from '../image'

describe('image utilities', () => {
  describe('downloadImage', () => {
    it('should create download link and trigger download', () => {
      const mockLink = {
        href: '',
        download: '',
        click: vi.fn(),
      }
      
      const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any)
      const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockLink as any)
      const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockLink as any)
      
      downloadImage('https://example.com/image.png', 'test-image.png')
      
      expect(createElementSpy).toHaveBeenCalledWith('a')
      expect(mockLink.href).toBe('https://example.com/image.png')
      expect(mockLink.download).toBe('test-image.png')
      expect(appendChildSpy).toHaveBeenCalledWith(mockLink)
      expect(mockLink.click).toHaveBeenCalled()
      expect(removeChildSpy).toHaveBeenCalledWith(mockLink)
    })
  })

  describe('generateImageId', () => {
    it('should generate unique image IDs', () => {
      const id1 = generateImageId()
      const id2 = generateImageId()
      
      expect(id1).toMatch(/^img_\d+_[a-z0-9]{9}$/)
      expect(id2).toMatch(/^img_\d+_[a-z0-9]{9}$/)
      expect(id1).not.toBe(id2)
    })

    it('should include timestamp in ID', () => {
      const mockDate = new Date('2024-01-01T00:00:00Z')
      vi.spyOn(Date, 'now').mockReturnValue(mockDate.getTime())
      
      const id = generateImageId()
      expect(id).toContain('1704067200000')
    })
  })

  describe('isImageReference', () => {
    it('should identify image reference URLs', () => {
      expect(isImageReference('img_1234567890_abcdef12')).toBe(true)
      expect(isImageReference('img_9876543210_fedcba98')).toBe(true)
    })

    it('should reject non-image reference URLs', () => {
      expect(isImageReference('https://example.com/image.png')).toBe(false)
      expect(isImageReference('data:image/png;base64,abc123')).toBe(false)
      expect(isImageReference('not-an-image-ref')).toBe(false)
      expect(isImageReference('')).toBe(false)
    })

    it('should handle edge cases', () => {
      expect(isImageReference('img_')).toBe(true) // Still starts with img_
      expect(isImageReference('img_123')).toBe(true) // Still starts with img_
      expect(isImageReference('img_123_')).toBe(true) // Still starts with img_
      expect(isImageReference('image_123_abc')).toBe(false) // Doesn't start with img_
    })
  })
})