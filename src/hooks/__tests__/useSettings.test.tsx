import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSettings } from '../useSettings'
import { createMockAppSettings } from '../../test/utils'
import { StorageService } from '../../services/storage'
import { OpenAIService } from '../../services/openai'

// Mock the services
vi.mock('../../services/storage')
vi.mock('../../services/openai')

describe('useSettings hook', () => {
  const mockStorageService = {
    loadSettings: vi.fn(),
    saveSettings: vi.fn(),
    clearApiKey: vi.fn(),
  }
  const mockOpenaiService = {
    validateApiKey: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockStorageService.loadSettings.mockReturnValue(null)
    mockStorageService.saveSettings.mockReturnValue({ success: true })

    // Mock the singleton instances
    vi.mocked(StorageService.getInstance).mockReturnValue(mockStorageService as any)
    vi.mocked(OpenAIService.getInstance).mockReturnValue(mockOpenaiService as any)
  })

  it('should initialize with default settings', () => {
    const { result } = renderHook(() => useSettings())

    expect(result.current.settings).toEqual({
      apiKey: '',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      enableWebSearch: false,
    })
    expect(result.current.isApiKeyValid).toBe(false)
  })

  it('should load existing settings on mount', () => {
    const mockSettings = createMockAppSettings({
      apiKey: 'existing-key',
      model: 'gpt-3.5-turbo',
      temperature: 0.5,
    })
    mockStorageService.loadSettings.mockReturnValue(mockSettings)

    const { result } = renderHook(() => useSettings({ autoValidateApiKey: false }))

    expect(result.current.settings).toEqual(mockSettings)
  })

  it('should update settings', () => {
    const { result } = renderHook(() => useSettings())

    act(() => {
      result.current.updateSettings({
        apiKey: 'new-api-key',
        temperature: 0.9,
      })
    })

    expect(result.current.settings.apiKey).toBe('new-api-key')
    expect(result.current.settings.temperature).toBe(0.9)
    expect(result.current.settings.model).toBe('gpt-4o-mini') // Should preserve other settings
    expect(mockStorageService.saveSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: 'new-api-key',
        temperature: 0.9,
      })
    )
  })

  it('should validate API key', async () => {
    mockOpenaiService.validateApiKey.mockResolvedValue(true)

    const { result } = renderHook(() => useSettings())

    let isValid: boolean
    await act(async () => {
      isValid = await result.current.validateApiKey('sk-validkey123456789012345678901234567890')
    })

    expect(isValid!).toBe(true)
    expect(mockOpenaiService.validateApiKey).toHaveBeenCalledWith('sk-validkey123456789012345678901234567890')
  })

  it('should handle API key validation failure', async () => {
    mockOpenaiService.validateApiKey.mockResolvedValue(false)

    const { result } = renderHook(() => useSettings())

    let isValid: boolean
    await act(async () => {
      isValid = await result.current.validateApiKey('sk-invalidkey123456789012345678901234567890')
    })

    expect(isValid!).toBe(false)
    expect(result.current.error).toBeTruthy()
  })

  it('should update API key validity when API key changes', async () => {
    mockOpenaiService.validateApiKey.mockResolvedValue(true)

    const { result } = renderHook(() => useSettings())

    // Initially invalid (empty key)
    expect(result.current.isApiKeyValid).toBe(false)

    await act(async () => {
      result.current.updateSettings({ apiKey: 'sk-somekey123456789012345678901234567890' })
    })

    // Should trigger validation
    expect(mockOpenaiService.validateApiKey).toHaveBeenCalled()
  })

  it('should reset settings to defaults', () => {
    const mockSettings = createMockAppSettings({ apiKey: 'existing-key' })
    mockStorageService.loadSettings.mockReturnValue(mockSettings)

    const { result } = renderHook(() => useSettings({ autoValidateApiKey: false }))

    act(() => {
      result.current.resetSettings()
    })

    expect(result.current.settings).toEqual({
      apiKey: '',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      enableWebSearch: false,
    })
    expect(result.current.isApiKeyValid).toBe(false)
    expect(mockStorageService.clearApiKey).toHaveBeenCalled()
  })

  it('should export settings', () => {
    const mockSettings = createMockAppSettings({
      model: 'gpt-4',
      temperature: 0.8,
      enableWebSearch: true,
    })
    mockStorageService.loadSettings.mockReturnValue(mockSettings)

    const { result } = renderHook(() => useSettings({ autoValidateApiKey: false }))

    const exported = result.current.exportSettings()
    const parsed = JSON.parse(exported)

    expect(parsed.model).toBe('gpt-4')
    expect(parsed.temperature).toBe(0.8)
    expect(parsed.enableWebSearch).toBe(true)
    expect(parsed.apiKey).toBeUndefined() // Should not export API key
  })

  it('should import settings', () => {
    const { result } = renderHook(() => useSettings())

    const importData = JSON.stringify({
      model: 'gpt-3.5-turbo',
      temperature: 0.5,
      enableWebSearch: true,
    })

    let success: boolean
    act(() => {
      success = result.current.importSettings(importData)
    })

    expect(success!).toBe(true)
    expect(result.current.settings.model).toBe('gpt-3.5-turbo')
    expect(result.current.settings.temperature).toBe(0.5)
    expect(result.current.settings.enableWebSearch).toBe(true)
  })

  it('should handle storage errors gracefully', () => {
    mockStorageService.saveSettings.mockReturnValue({
      success: false,
      error: 'Storage error'
    })

    const { result } = renderHook(() => useSettings())

    // Should not throw error
    expect(() => {
      act(() => {
        result.current.updateSettings({ apiKey: 'test-key' })
      })
    }).not.toThrow()

    // Settings should still be updated in memory
    expect(result.current.settings.apiKey).toBe('test-key')
    expect(result.current.error).toBeTruthy()
  })

  it('should validate temperature range', () => {
    const { result } = renderHook(() => useSettings())

    act(() => {
      result.current.updateSettings({ temperature: 3.0 }) // Invalid range
    })

    expect(result.current.error).toBeTruthy()
    expect(result.current.settings.temperature).toBe(0.7) // Should remain unchanged
  })

  it('should validate model selection', () => {
    const { result } = renderHook(() => useSettings())

    act(() => {
      result.current.updateSettings({ model: 'invalid-model' })
    })

    expect(result.current.error).toBeTruthy()
    expect(result.current.settings.model).toBe('gpt-4o-mini') // Should remain unchanged
  })
})