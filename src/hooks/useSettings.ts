/**
 * @fileoverview Settings Management Hook
 * 
 * This hook provides comprehensive application settings management functionality,
 * including API key validation, model selection, temperature control, and feature toggles.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import { useState, useEffect, useCallback } from 'react'
import type { AppSettings } from '../types'
import type { ModelConfig } from '../types'
import { storageService } from '../services/storage'
import { openaiService } from '../services/openai'

/**
 * @interface UseSettingsReturn
 * @description Return type for useSettings hook
 */
export interface UseSettingsReturn {
  settings: AppSettings
  updateSettings: (updates: Partial<AppSettings>) => void
  isApiKeyValid: boolean
  validateApiKey: (key: string) => Promise<boolean>
  availableModels: ModelConfig[]
  isValidating: boolean
  error: string | null
  clearError: () => void
  resetSettings: () => void
  exportSettings: () => string
  importSettings: (settingsJson: string) => boolean
}

/**
 * @interface UseSettingsOptions
 * @description Options for useSettings hook
 */
export interface UseSettingsOptions {
  onSettingsChange?: (settings: AppSettings) => void
  onError?: (error: string) => void
  autoValidateApiKey?: boolean
}

/**
 * Default application settings
 */
const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  enableWebSearch: false
}

/**
 * Available OpenAI models configuration
 */
const AVAILABLE_MODELS: ModelConfig[] = [
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'Fast and efficient model for most tasks',
    supportsTemperature: true
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'Most capable model with multimodal support',
    supportsTemperature: true
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    description: 'High-performance model with large context window',
    supportsTemperature: true
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    description: 'Fast and cost-effective model',
    supportsTemperature: true
  }
]

/**
 * @hook useSettings
 * @description Custom hook for application settings management
 * 
 * @param {UseSettingsOptions} options - Hook options
 * @returns {UseSettingsReturn} Settings state and actions
 */
export function useSettings(options: UseSettingsOptions = {}): UseSettingsReturn {
  const { onSettingsChange, onError, autoValidateApiKey = true } = options

  // State
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [isApiKeyValid, setIsApiKeyValid] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load settings on mount
  useEffect(() => {
    const loadedSettings = storageService.loadSettings()
    if (loadedSettings) {
      setSettings(loadedSettings)
      
      // Auto-validate API key if enabled and key exists
      if (autoValidateApiKey && loadedSettings.apiKey) {
        validateApiKey(loadedSettings.apiKey)
      }
    }
  }, [autoValidateApiKey])

  // Save settings when they change
  useEffect(() => {
    const result = storageService.saveSettings(settings)
    if (!result.success) {
      handleError(`Failed to save settings: ${result.error}`)
    } else {
      onSettingsChange?.(settings)
    }
  }, [settings, onSettingsChange])

  /**
   * Handle errors consistently
   */
  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage)
    onError?.(errorMessage)
    console.error('Settings error:', errorMessage)
  }, [onError])

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  /**
   * Validate API key format
   */
  const isValidApiKeyFormat = useCallback((key: string): boolean => {
    // OpenAI API keys start with 'sk-' and are typically 51 characters long
    return key.startsWith('sk-') && key.length >= 20
  }, [])

  /**
   * Validate API key with OpenAI
   */
  const validateApiKey = useCallback(async (key: string): Promise<boolean> => {
    if (!key.trim()) {
      setIsApiKeyValid(false)
      return false
    }

    if (!isValidApiKeyFormat(key)) {
      setIsApiKeyValid(false)
      handleError('Invalid API key format. OpenAI API keys should start with "sk-"')
      return false
    }

    try {
      setIsValidating(true)
      clearError()

      const isValid = await openaiService.validateApiKey(key)
      setIsApiKeyValid(isValid)

      if (!isValid) {
        handleError('Invalid API key. Please check your OpenAI API key.')
      }

      return isValid
    } catch (error) {
      setIsApiKeyValid(false)
      handleError(error instanceof Error ? error.message : 'Failed to validate API key')
      return false
    } finally {
      setIsValidating(false)
    }
  }, [isValidApiKeyFormat, handleError, clearError])

  /**
   * Update settings with validation
   */
  const updateSettings = useCallback((updates: Partial<AppSettings>): void => {
    try {
      clearError()

      setSettings(prev => {
        const newSettings = { ...prev, ...updates }

        // Validate temperature range
        if (updates.temperature !== undefined) {
          if (updates.temperature < 0 || updates.temperature > 2) {
            handleError('Temperature must be between 0 and 2')
            return prev
          }
        }

        // Validate model selection
        if (updates.model !== undefined) {
          const modelExists = AVAILABLE_MODELS.some(model => model.id === updates.model)
          if (!modelExists) {
            handleError(`Invalid model: ${updates.model}`)
            return prev
          }
        }

        // Auto-validate API key if it changed
        if (updates.apiKey !== undefined && updates.apiKey !== prev.apiKey) {
          if (autoValidateApiKey && updates.apiKey) {
            validateApiKey(updates.apiKey)
          } else if (!updates.apiKey) {
            setIsApiKeyValid(false)
          }
        }

        return newSettings
      })
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to update settings')
    }
  }, [autoValidateApiKey, validateApiKey, handleError, clearError])

  /**
   * Reset settings to defaults
   */
  const resetSettings = useCallback((): void => {
    try {
      setSettings(DEFAULT_SETTINGS)
      setIsApiKeyValid(false)
      clearError()
      
      // Clear API key from storage
      storageService.clearApiKey()
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to reset settings')
    }
  }, [handleError, clearError])

  /**
   * Export settings as JSON string
   */
  const exportSettings = useCallback((): string => {
    try {
      // Export settings without sensitive data like API key
      const exportData = {
        model: settings.model,
        temperature: settings.temperature,
        enableWebSearch: settings.enableWebSearch,
        exportedAt: new Date().toISOString()
      }
      
      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to export settings')
      return '{}'
    }
  }, [settings, handleError])

  /**
   * Import settings from JSON string
   */
  const importSettings = useCallback((settingsJson: string): boolean => {
    try {
      clearError()
      
      const importedData = JSON.parse(settingsJson)
      
      // Validate imported data structure
      const validKeys = ['model', 'temperature', 'enableWebSearch']
      const updates: Partial<AppSettings> = {}
      
      for (const key of validKeys) {
        if (key in importedData) {
          updates[key as keyof AppSettings] = importedData[key]
        }
      }
      
      if (Object.keys(updates).length === 0) {
        handleError('No valid settings found in import data')
        return false
      }
      
      updateSettings(updates)
      return true
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to import settings. Invalid JSON format.')
      return false
    }
  }, [updateSettings, handleError, clearError])

  return {
    settings,
    updateSettings,
    isApiKeyValid,
    validateApiKey,
    availableModels: AVAILABLE_MODELS,
    isValidating,
    error,
    clearError,
    resetSettings,
    exportSettings,
    importSettings
  }
}

/**
 * Utility functions for settings management
 */

/**
 * @function getModelConfig
 * @description Get configuration for a specific model
 * 
 * @param {string} modelId - Model ID
 * @returns {ModelConfig | undefined} Model configuration
 */
export function getModelConfig(modelId: string): ModelConfig | undefined {
  return AVAILABLE_MODELS.find(model => model.id === modelId)
}

/**
 * @function isTemperatureSupported
 * @description Check if a model supports temperature parameter
 * 
 * @param {string} modelId - Model ID
 * @returns {boolean} True if temperature is supported
 */
export function isTemperatureSupported(modelId: string): boolean {
  const model = getModelConfig(modelId)
  return model?.supportsTemperature ?? false
}

/**
 * @function validateSettingsObject
 * @description Validate a settings object structure
 * 
 * @param {unknown} obj - Object to validate
 * @returns {boolean} True if valid settings object
 */
export function validateSettingsObject(obj: unknown): obj is AppSettings {
  if (!obj || typeof obj !== 'object') {
    return false
  }

  const settings = obj as Record<string, unknown>
  
  return (
    typeof settings.apiKey === 'string' &&
    typeof settings.model === 'string' &&
    typeof settings.temperature === 'number' &&
    typeof settings.enableWebSearch === 'boolean' &&
    settings.temperature >= 0 &&
    settings.temperature <= 2 &&
    AVAILABLE_MODELS.some(model => model.id === settings.model)
  )
}