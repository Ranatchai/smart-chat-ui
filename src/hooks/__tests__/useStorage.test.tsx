import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useStorage } from '../useStorage'
import { StorageService } from '../../services/storage'
import { mockLocalStorage } from '../../test/utils'

// Mock the storage service
vi.mock('../../services/storage')

describe('useStorage hook', () => {
  let mockStorage: ReturnType<typeof mockLocalStorage>
  const mockStorageService = {
    setItem: vi.fn(),
    getItem: vi.fn(),
    removeItem: vi.fn(),
    handleQuotaExceeded: vi.fn(),
    cleanupOldSessions: vi.fn(),
    cleanupSessionStorage: vi.fn(),
    getStorageUsage: vi.fn(),
    getSessionStorageUsage: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockStorage = mockLocalStorage()

    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    })

    Object.defineProperty(window, 'sessionStorage', {
      value: mockStorage,
      writable: true,
    })

    // Mock the singleton instance
    vi.mocked(StorageService.getInstance).mockReturnValue(mockStorageService as any)

    // Default mock returns
    mockStorageService.setItem.mockReturnValue({ success: true })
    mockStorageService.getItem.mockReturnValue(null)
    mockStorageService.removeItem.mockReturnValue(true)
    mockStorageService.handleQuotaExceeded.mockReturnValue({ success: true })
    mockStorageService.cleanupOldSessions.mockReturnValue({ success: true })
    mockStorageService.getStorageUsage.mockReturnValue({
      used: 1000,
      available: 4000,
      total: 5000,
      percentage: 20
    })
    mockStorageService.getSessionStorageUsage.mockReturnValue({
      used: 500,
      available: 9500,
      total: 10000,
      percentage: 5
    })
  })

  it('should save data to storage', async () => {
    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.saveToStorage('test-key', { data: 'test-value' })
    })

    expect(success!).toBe(true)
    expect(mockStorageService.setItem).toHaveBeenCalledWith('test-key', { data: 'test-value' })
  })

  it('should load data from storage', () => {
    const testData = { data: 'test-value' }
    mockStorageService.getItem.mockReturnValue(testData)

    const { result } = renderHook(() => useStorage())

    const loadedData = result.current.loadFromStorage('test-key')

    expect(mockStorageService.getItem).toHaveBeenCalledWith('test-key')
    expect(loadedData).toEqual(testData)
  })

  it('should return null for non-existent key', () => {
    mockStorageService.getItem.mockReturnValue(null)

    const { result } = renderHook(() => useStorage())

    const loadedData = result.current.loadFromStorage('non-existent-key')

    expect(loadedData).toBeNull()
  })

  it('should clear data from storage', () => {
    const { result } = renderHook(() => useStorage())

    const success = result.current.clearStorage('test-key')

    expect(success).toBe(true)
    expect(mockStorageService.removeItem).toHaveBeenCalledWith('test-key')
  })

  it('should handle quota exceeded error', async () => {
    mockStorageService.setItem.mockReturnValue({
      success: false,
      quotaExceeded: true,
      error: 'Storage quota exceeded'
    })

    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.saveToStorage('test-key', { large: 'data' })
    })

    expect(mockStorageService.handleQuotaExceeded).toHaveBeenCalled()
  })

  it('should handle quota exceeded by cleaning up storage', async () => {
    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.handleQuotaExceeded()
    })

    expect(success!).toBe(true)
    expect(mockStorageService.handleQuotaExceeded).toHaveBeenCalled()
  })

  it('should get storage usage information', () => {
    const { result } = renderHook(() => useStorage())

    expect(result.current.storageInfo).toEqual({
      used: 1000,
      available: 4000,
      total: 5000,
      percentage: 20
    })
    expect(result.current.sessionStorageInfo).toEqual({
      used: 500,
      available: 9500,
      total: 10000,
      percentage: 5
    })
  })

  it('should handle storage errors gracefully', async () => {
    mockStorageService.setItem.mockReturnValue({
      success: false,
      error: 'Storage error'
    })

    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.saveToStorage('test-key', { data: 'test' })
    })

    expect(success!).toBe(false)
    expect(result.current.error).toBeTruthy()
  })

  it('should handle getItem errors gracefully', () => {
    mockStorageService.getItem.mockImplementation(() => {
      throw new Error('Storage error')
    })

    const { result } = renderHook(() => useStorage())

    const loadedData = result.current.loadFromStorage('test-key')

    expect(loadedData).toBeNull()
    expect(result.current.error).toBeTruthy()
  })

  it('should handle removeItem errors gracefully', () => {
    mockStorageService.removeItem.mockReturnValue(false)

    const { result } = renderHook(() => useStorage())

    const success = result.current.clearStorage('test-key')

    expect(success).toBe(false)
  })

  it('should cleanup storage', async () => {
    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.cleanupStorage()
    })

    expect(success!).toBe(true)
    expect(mockStorageService.cleanupOldSessions).toHaveBeenCalled()
    expect(mockStorageService.cleanupSessionStorage).toHaveBeenCalled()
  })

  it('should export data', () => {
    mockStorageService.getItem
      .mockReturnValueOnce({ test: 'data1' })
      .mockReturnValueOnce({ test: 'data2' })

    // Mock localStorage.key and length
    Object.defineProperty(mockStorage, 'length', { value: 2 })
    mockStorage.key = vi.fn()
      .mockReturnValueOnce('key1')
      .mockReturnValueOnce('key2')

    const { result } = renderHook(() => useStorage())

    const exported = result.current.exportData(['key1', 'key2'])
    const parsed = JSON.parse(exported)

    expect(parsed.data).toHaveProperty('key1')
    expect(parsed.data).toHaveProperty('key2')
    expect(parsed.exportedAt).toBeTruthy()
    expect(parsed.version).toBe('1.0')
  })

  it('should import data', async () => {
    const importData = JSON.stringify({
      data: {
        'key1': { test: 'data1' },
        'key2': { test: 'data2' }
      },
      exportedAt: new Date().toISOString(),
      version: '1.0'
    })

    const { result } = renderHook(() => useStorage())

    let success: boolean
    await act(async () => {
      success = await result.current.importData(importData)
    })

    expect(success!).toBe(true)
    expect(mockStorageService.setItem).toHaveBeenCalledWith('key1', { test: 'data1' })
    expect(mockStorageService.setItem).toHaveBeenCalledWith('key2', { test: 'data2' })
  })

  it('should check storage availability', () => {
    const { result } = renderHook(() => useStorage())

    expect(result.current.isStorageAvailable).toBe(true)
    expect(result.current.isSessionStorageAvailable).toBe(true)
  })

  it('should refresh storage info', () => {
    const { result } = renderHook(() => useStorage())

    act(() => {
      result.current.refreshStorageInfo()
    })

    expect(mockStorageService.getStorageUsage).toHaveBeenCalled()
    expect(mockStorageService.getSessionStorageUsage).toHaveBeenCalled()
  })
})