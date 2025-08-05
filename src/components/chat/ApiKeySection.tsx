/**
 * @fileoverview API Key Section Component
 * 
 * This component provides a secure interface for managing OpenAI API keys
 * with validation, visibility toggle, and security warnings.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import React, { useState, useCallback } from 'react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { cn } from '../../lib/utils'

/**
 * @interface ApiKeySectionProps
 * @description Props for the ApiKeySection component
 */
export interface ApiKeySectionProps {
  /** Current API key value */
  apiKey: string
  /** Callback when API key changes */
  onApiKeyChange: (apiKey: string) => void
  /** Callback to clear the API key */
  onClearApiKey: () => void
  /** Whether the API key is being validated */
  isValidating?: boolean
  /** Validation error message */
  validationError?: string
  /** Additional CSS classes */
  className?: string
}

/**
 * @component ApiKeySection
 * @description Secure API key management interface
 * 
 * @param {ApiKeySectionProps} props - Component props
 * @returns {JSX.Element} Rendered ApiKeySection component
 */
export function ApiKeySection({
  apiKey,
  onApiKeyChange,
  onClearApiKey,
  isValidating = false,
  validationError,
  className
}: ApiKeySectionProps) {
  const [showApiKey, setShowApiKey] = useState(false)
  const [, setIsFocused] = useState(false)

  /**
   * Toggle API key visibility
   */
  const toggleApiKeyVisibility = useCallback(() => {
    setShowApiKey(prev => !prev)
  }, [])

  /**
   * Handle API key input change
   */
  const handleApiKeyChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onApiKeyChange(e.target.value)
  }, [onApiKeyChange])

  /**
   * Mask API key for display
   */
  const getMaskedApiKey = useCallback((key: string): string => {
    if (!key) return ''
    if (key.length <= 8) return '•'.repeat(key.length)
    return key.slice(0, 4) + '•'.repeat(Math.max(0, key.length - 8)) + key.slice(-4)
  }, [])

  /**
   * Validate API key format
   */
  const isValidApiKeyFormat = useCallback((key: string): boolean => {
    return /^sk-[a-zA-Z0-9]{48,}$/.test(key)
  }, [])

  const hasApiKey = Boolean(apiKey)
  const isValidFormat = hasApiKey ? isValidApiKeyFormat(apiKey) : true

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <Label htmlFor="api-key" className="text-base font-medium text-gray-900">
          OpenAI API Key
        </Label>
        <p className="text-sm text-gray-600 mt-1">
          Your API key is stored locally and never sent to our servers
        </p>
      </div>

      <div className="space-y-3">
        {/* API Key Input */}
        <div className="relative">
          <Input
            id="api-key"
            type={showApiKey ? 'text' : 'password'}
            value={showApiKey ? apiKey : getMaskedApiKey(apiKey)}
            onChange={handleApiKeyChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="sk-..."
            className={cn(
              'pr-20',
              !isValidFormat && hasApiKey && 'border-red-300 focus:border-red-500 focus:ring-red-500',
              validationError && 'border-red-300 focus:border-red-500 focus:ring-red-500'
            )}
            aria-describedby={
              validationError ? 'api-key-error' :
                !isValidFormat && hasApiKey ? 'api-key-format-error' :
                  'api-key-description'
            }
          />

          {/* Toggle visibility button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1 h-8 w-8 p-0"
            onClick={toggleApiKeyVisibility}
            aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
          >
            {showApiKey ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            )}
          </Button>
        </div>

        {/* Validation Messages */}
        {validationError && (
          <p id="api-key-error" className="text-sm text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {validationError}
          </p>
        )}

        {!isValidFormat && hasApiKey && !validationError && (
          <p id="api-key-format-error" className="text-sm text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            Invalid API key format. Should start with 'sk-' followed by at least 48 characters.
          </p>
        )}

        {isValidating && (
          <p className="text-sm text-blue-600 flex items-center gap-1">
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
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
            Validating API key...
          </p>
        )}

        {/* Status indicator */}
        {hasApiKey && isValidFormat && !validationError && !isValidating && (
          <p className="text-sm text-green-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            API key format is valid
          </p>
        )}
      </div>

      {/* Security Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div className="text-sm">
            <h4 className="font-medium text-blue-900 mb-1">Security Notice</h4>
            <p className="text-blue-700">
              Your API key is stored locally in your browser and is only used to communicate directly with OpenAI's servers.
              We never see or store your API key on our servers.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {hasApiKey && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClearApiKey}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Clear API Key
          </Button>
        </div>
      )}

      {/* Help Link */}
      <div className="text-sm">
        <p className="text-gray-600">
          Don't have an API key?{' '}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            Get one from OpenAI
          </a>
        </p>
      </div>
    </div>
  )
}