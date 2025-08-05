import { describe, it, expect, vi, beforeEach } from 'vitest'
import { StorageService } from '../storage'
import { createMockChatSession, createMockAppSettings, mockLocalStorage } from '../../test/utils'

describe('storage service', () => {
  let mockStorage: ReturnType<typeof mockLocalStorage>
  let mockSessionStorage: ReturnType<typeof mockLocalStorage>
  let storageService: StorageService

  beforeEach(() => {
    mockStorage = mockLocalStorage()
    mockSessionStorage = mockLocalStorage()
    
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    })
    
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    })

    storageService = StorageService.getInstance()
  })

  describe('saveSessions and loadSessions', () => {
    it('should save and load chat sessions', () => {
      const sessions = [
        createMockChatSession({ id: '1', title: 'Session 1' }),
        createMockChatSession({ id: '2', title: 'Session 2' }),
      ]

      const result = storageService.saveSessions(sessions)
      
      expect(result.success).toBe(true)
      expect(mockStorage.setItem).toHaveBeenCalled()

      mockStorage.getItem.mockReturnValue(JSON.stringify(sessions))
      const loadedSessions = storageService.loadSessions()
      
      expect(loadedSessions).toHaveLength(2)
      expect(loadedSessions[0].title).toBe('Session 1')
      expect(loadedSessions[1].title).toBe('Session 2')
    })

    it('should return empty array when no sessions exist', () => {
      mockStorage.getItem.mockReturnValue(null)
      const sessions = storageService.loadSessions()
      expect(sessions).toEqual([])
    })

    it('should handle corrupted session data', () => {
      mockStorage.getItem.mockReturnValue('invalid json')
      const sessions = storageService.loadSessions()
      expect(sessions).toEqual([])
    })

    it('should handle quota exceeded error when saving', () => {
      const sessions = [createMockChatSession()]
      const quotaError = new Error('QuotaExceededError')
      quotaError.name = 'QuotaExceededError'
      
      mockStorage.setItem.mockImplementation(() => {
        throw quotaError
      })

      const result = storageService.saveSessions(sessions)
      expect(result.success).toBe(false)
      expect(result.quotaExceeded).toBe(true)
    })
  })

  describe('saveImage and loadImage', () => {
    it('should save and load images', () => {
      const imageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=='
      
      const imageId = storageService.saveImage(imageData)
      
      expect(imageId).toMatch(/^img_\d+_[a-z0-9]{9}$/)
      expect(mockSessionStorage.setItem).toHaveBeenCalledWith(imageId, imageData)

      mockSessionStorage.getItem.mockReturnValue(imageData)
      const loadedImage = storageService.loadImage(imageId)
      
      expect(loadedImage).toBe(imageData)
    })

    it('should return null for non-existent image', () => {
      mockSessionStorage.getItem.mockReturnValue(null)
      const image = storageService.loadImage('img_nonexistent_id')
      expect(image).toBeNull()
    })

    it('should handle quota exceeded when saving image', () => {
      const imageData = 'data:image/png;base64,test'
      const quotaError = new Error('QuotaExceededError')
      quotaError.name = 'QuotaExceededError'
      
      mockSessionStorage.setItem.mockImplementation(() => {
        throw quotaError
      })

      const imageId = storageService.saveImage(imageData)
      expect(imageId).toMatch(/^img_\d+_[a-z0-9]{9}$/)
      // Should still return an ID even if save fails
    })
  })

  describe('cleanupSessionStorage', () => {
    it('should remove old images from sessionStorage', () => {
      // Mock Object.keys to return image keys
      vi.spyOn(Object, 'keys').mockReturnValue(['img_1234_abc', 'img_5678_def', 'other_key'])

      storageService.cleanupSessionStorage()

      // Should attempt to remove image keys (exact behavior depends on implementation)
      expect(mockSessionStorage.removeItem).toHaveBeenCalled()
    })
  })

  describe('saveSettings and loadSettings', () => {
    it('should save and load app settings', () => {
      const settings = createMockAppSettings({
        apiKey: 'test-key',
        model: 'gpt-4',
        temperature: 0.8,
      })

      const result = storageService.saveSettings(settings)
      
      expect(result.success).toBe(true)
      expect(mockStorage.setItem).toHaveBeenCalled()

      mockStorage.getItem.mockReturnValue(JSON.stringify(settings))
      const loadedSettings = storageService.loadSettings()
      
      expect(loadedSettings).toEqual(settings)
    })

    it('should return null when no settings exist', () => {
      mockStorage.getItem.mockReturnValue(null)
      const settings = storageService.loadSettings()
      expect(settings).toBeNull()
    })

    it('should handle corrupted settings data', () => {
      mockStorage.getItem.mockReturnValue('invalid json')
      const settings = storageService.loadSettings()
      expect(settings).toBeNull()
    })
  })

  describe('clear', () => {
    it('should clear all storage data', () => {
      const result = storageService.clear()
      
      expect(result).toBe(true)
      expect(mockStorage.clear).toHaveBeenCalled()
    })
  })

  describe('getStorageUsage', () => {
    it('should calculate storage usage', () => {
      // Mock localStorage to have some data
      Object.defineProperty(mockStorage, 'hasOwnProperty', {
        value: vi.fn().mockReturnValue(true)
      })
      
      vi.spyOn(Object, 'keys').mockReturnValue(['chat-sessions', 'app-settings'])
      mockStorage.getItem
        .mockReturnValueOnce('{"test": "data"}')
        .mockReturnValueOnce('{"api": "key"}')

      const usage = storageService.getStorageUsage()
      
      expect(usage).toHaveProperty('used')
      expect(usage).toHaveProperty('available')
      expect(usage).toHaveProperty('total')
      expect(usage).toHaveProperty('percentage')
      expect(typeof usage.used).toBe('number')
    })

    it('should handle missing data gracefully', () => {
      vi.spyOn(Object, 'keys').mockReturnValue([])
      
      const usage = storageService.getStorageUsage()
      
      expect(usage.used).toBe(0)
      expect(usage.percentage).toBe(0)
    })
  })
})