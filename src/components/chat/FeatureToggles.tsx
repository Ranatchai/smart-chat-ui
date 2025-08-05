/**
 * @fileoverview Feature Toggles Component
 * 
 * This component provides toggle switches for various application features
 * like web search, session migration, and other advanced options.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { Label } from '../ui/label'
import { Switch } from '../ui/switch'
import { Button } from '../ui/button'
import type { AppSettings } from '../../types'
import { cn } from '../../lib/utils'

/**
 * @interface FeatureTogglesProps
 * @description Props for the FeatureToggles component
 */
export interface FeatureTogglesProps {
  /** Current application settings */
  settings: AppSettings
  /** Callback when settings change */
  onSettingsChange: (settings: Partial<AppSettings>) => void
  /** Whether toggles are disabled */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * @component FeatureToggles
 * @description Feature toggle switches with descriptions
 * 
 * @param {FeatureTogglesProps} props - Component props
 * @returns {JSX.Element} Rendered FeatureToggles component
 */
export function FeatureToggles({
  settings,
  onSettingsChange,
  disabled = false,
  className
}: FeatureTogglesProps) {
  /**
   * Handle toggle change
   */
  const handleToggleChange = (key: keyof AppSettings, value: boolean) => {
    onSettingsChange({ [key]: value })
  }

  /**
   * Handle session migration
   */
  const handleSessionMigration = () => {
    // This would trigger session migration logic
    console.log('Session migration triggered')
    // For now, just show a placeholder
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div>
        <h3 className="text-lg font-medium text-gray-900">Features</h3>
        <p className="text-sm text-gray-600 mt-1">
          Configure advanced features and integrations
        </p>
      </div>

      <div className="space-y-6">
        {/* Web Search Toggle */}
        <div className="flex items-start justify-between space-x-4">
          <div className="flex-1">
            <Label
              htmlFor="web-search-toggle"
              className="text-sm font-medium text-gray-900 cursor-pointer"
            >
              Web Search
            </Label>
            <p className="text-sm text-gray-600 mt-1">
              Allow the AI to search the web for current information and real-time data
            </p>
            <div className="mt-2">
              <div className="text-xs text-gray-500 space-y-1">
                <p>• Access to current events and recent information</p>
                <p>• Real-time data and statistics</p>
                <p>• May increase response time</p>
              </div>
            </div>
          </div>
          <Switch
            id="web-search-toggle"
            checked={settings.enableWebSearch}
            onCheckedChange={(checked) => handleToggleChange('enableWebSearch', checked)}
            disabled={disabled}
            aria-describedby="web-search-description"
          />
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Session Management */}
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900">Session Management</h4>
            <p className="text-sm text-gray-600 mt-1">
              Manage your chat sessions and conversation history
            </p>
          </div>

          {/* Session Migration */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h5 className="text-sm font-medium text-blue-900">
                  Session Migration
                </h5>
                <p className="text-sm text-blue-700 mt-1">
                  Convert local sessions to use OpenAI's conversation state management for better continuity
                </p>
                <div className="mt-2 text-xs text-blue-600 space-y-1">
                  <p>• Improved conversation context</p>
                  <p>• Better response continuity</p>
                  <p>• Requires valid API key</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSessionMigration}
                disabled={disabled || !settings.apiKey}
                className="ml-4 border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                Migrate
              </Button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Experimental Features */}
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900">
              Experimental Features
            </h4>
            <p className="text-sm text-gray-600 mt-1">
              Early access features that may change or be removed
            </p>
          </div>

          {/* Auto-save Conversations */}
          <div className="flex items-start justify-between space-x-4 opacity-50">
            <div className="flex-1">
              <Label className="text-sm font-medium text-gray-900 cursor-pointer">
                Auto-save Conversations
                <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                  Coming Soon
                </span>
              </Label>
              <p className="text-sm text-gray-600 mt-1">
                Automatically save conversations to cloud storage
              </p>
            </div>
            <Switch
              checked={false}
              disabled={true}
            />
          </div>

          {/* Voice Input */}
          <div className="flex items-start justify-between space-x-4 opacity-50">
            <div className="flex-1">
              <Label className="text-sm font-medium text-gray-900 cursor-pointer">
                Voice Input
                <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                  Coming Soon
                </span>
              </Label>
              <p className="text-sm text-gray-600 mt-1">
                Use voice commands to interact with the AI
              </p>
            </div>
            <Switch
              checked={false}
              disabled={true}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Privacy & Data */}
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900">Privacy & Data</h4>
            <p className="text-sm text-gray-600 mt-1">
              Control how your data is handled
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-sm">
                <h5 className="font-medium text-green-900 mb-1">Local Storage</h5>
                <p className="text-green-700">
                  All your conversations and settings are stored locally in your browser.
                  We don't collect or store any of your data on our servers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}