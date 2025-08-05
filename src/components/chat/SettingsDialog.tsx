/**
 * @fileoverview Settings Dialog Component
 * 
 * This component provides a comprehensive settings interface for managing
 * API keys, model selection, temperature control, and feature toggles.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '../ui/dialog'
import { Button } from '../ui/button'
import { ApiKeySection } from './ApiKeySection'
import { ModelSelector } from './ModelSelector'
import { TemperatureSlider } from './TemperatureSlider'
import { FeatureToggles } from './FeatureToggles'
import type { AppSettings, ModelConfig } from '../../types'
import { cn } from '../../lib/utils'

/**
 * @interface SettingsDialogProps
 * @description Props for the SettingsDialog component
 */
export interface SettingsDialogProps {
  /** Whether the dialog is open */
  open: boolean
  /** Callback when the dialog should close */
  onOpenChange: (open: boolean) => void
  /** Current application settings */
  settings: AppSettings
  /** Callback when settings change */
  onSettingsChange: (settings: Partial<AppSettings>) => void
  /** Available model configurations */
  modelConfigs?: ModelConfig[]
  /** Whether settings are being saved */
  isSaving?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * Default model configurations
 */
const DEFAULT_MODEL_CONFIGS: ModelConfig[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'Most capable model with vision and advanced reasoning',
    supportsTemperature: true
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'Faster and more cost-effective version of GPT-4o',
    supportsTemperature: true
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    description: 'High-performance model with 128k context window',
    supportsTemperature: true
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    description: 'Fast and efficient model for most tasks',
    supportsTemperature: true
  }
]

/**
 * @component SettingsDialog
 * @description Main settings dialog with tabbed interface
 * 
 * @param {SettingsDialogProps} props - Component props
 * @returns {JSX.Element} Rendered SettingsDialog component
 */
export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onSettingsChange,
  modelConfigs = DEFAULT_MODEL_CONFIGS,
  isSaving = false,
  className
}: SettingsDialogProps) {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings)
  const [hasChanges, setHasChanges] = useState(false)
  const [activeTab, setActiveTab] = useState<'general' | 'advanced'>('general')

  // Update local settings when props change
  useEffect(() => {
    setLocalSettings(settings)
    setHasChanges(false)
  }, [settings])

  /**
   * Handle local settings change
   */
  const handleLocalSettingsChange = (updates: Partial<AppSettings>) => {
    const newSettings = { ...localSettings, ...updates }
    setLocalSettings(newSettings)
    setHasChanges(true)
  }

  /**
   * Handle save settings
   */
  const handleSave = () => {
    onSettingsChange(localSettings)
    setHasChanges(false)
  }

  /**
   * Handle cancel/reset settings
   */
  const handleCancel = () => {
    setLocalSettings(settings)
    setHasChanges(false)
    onOpenChange(false)
  }

  /**
   * Handle clear API key
   */
  const handleClearApiKey = () => {
    handleLocalSettingsChange({ apiKey: '' })
  }

  /**
   * Handle reset to defaults
   */
  const handleResetDefaults = () => {
    const defaultSettings: AppSettings = {
      apiKey: localSettings.apiKey, // Keep API key
      model: 'gpt-4o',
      temperature: 0.7,
      enableWebSearch: false
    }
    setLocalSettings(defaultSettings)
    setHasChanges(true)
  }

  /**
   * Get current model config
   */
  const currentModelConfig = modelConfigs.find(config => config.id === localSettings.model)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('max-w-2xl max-h-[90vh] overflow-hidden', className)}>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Configure your chat experience and API settings
          </DialogDescription>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200">
          <button
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'general'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
            onClick={() => setActiveTab('general')}
          >
            General
          </button>
          <button
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
              activeTab === 'advanced'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
            onClick={() => setActiveTab('advanced')}
          >
            Advanced
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-6">
          {activeTab === 'general' && (
            <>
              {/* API Key Section */}
              <ApiKeySection
                apiKey={localSettings.apiKey}
                onApiKeyChange={(apiKey) => handleLocalSettingsChange({ apiKey })}
                onClearApiKey={handleClearApiKey}
              />

              {/* Model Selection */}
              <ModelSelector
                selectedModel={localSettings.model}
                onModelChange={(model) => handleLocalSettingsChange({ model })}
                modelConfigs={modelConfigs}
              />

              {/* Temperature Control */}
              {currentModelConfig?.supportsTemperature && (
                <TemperatureSlider
                  temperature={localSettings.temperature}
                  onTemperatureChange={(temperature) => handleLocalSettingsChange({ temperature })}
                />
              )}
            </>
          )}

          {activeTab === 'advanced' && (
            <>
              {/* Feature Toggles */}
              <FeatureToggles
                settings={localSettings}
                onSettingsChange={handleLocalSettingsChange}
              />

              {/* Reset Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Reset Options</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">
                        Reset to Defaults
                      </h4>
                      <p className="text-sm text-gray-600">
                        Reset all settings except API key to default values
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetDefaults}
                    >
                      Reset
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div>
                      <h4 className="text-sm font-medium text-red-900">
                        Clear API Key
                      </h4>
                      <p className="text-sm text-red-600">
                        Remove stored API key (you'll need to re-enter it)
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleClearApiKey}
                      disabled={!localSettings.apiKey}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {hasChanges && (
              <span className="text-sm text-amber-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? (
                <>
                  <svg className="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}