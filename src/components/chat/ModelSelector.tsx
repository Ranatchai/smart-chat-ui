/**
 * @fileoverview Model Selector Component
 * 
 * This component provides an interface for selecting OpenAI models
 * with descriptions and capabilities information.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Badge } from '../ui/badge'
import type { ModelConfig } from '../../types'
import { cn } from '../../lib/utils'

/**
 * @interface ModelSelectorProps
 * @description Props for the ModelSelector component
 */
export interface ModelSelectorProps {
  /** Currently selected model ID */
  selectedModel: string
  /** Callback when model selection changes */
  onModelChange: (modelId: string) => void
  /** Available model configurations */
  modelConfigs: ModelConfig[]
  /** Whether the selector is disabled */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * @component ModelSelector
 * @description Model selection interface with descriptions
 * 
 * @param {ModelSelectorProps} props - Component props
 * @returns {JSX.Element} Rendered ModelSelector component
 */
export function ModelSelector({
  selectedModel,
  onModelChange,
  modelConfigs,
  disabled = false,
  className
}: ModelSelectorProps) {
  const selectedConfig = modelConfigs.find(config => config.id === selectedModel)

  /**
   * Get model capability badges
   */
  const getModelBadges = (config: ModelConfig): string[] => {
    const badges: string[] = []

    if (config.supportsTemperature) {
      badges.push('Temperature')
    }

    // Add more capability badges based on model features
    if (config.id.includes('gpt-4')) {
      badges.push('Advanced')
    }

    if (config.id.includes('turbo')) {
      badges.push('Fast')
    }

    if (config.id.includes('mini')) {
      badges.push('Efficient')
    }

    return badges
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <Label htmlFor="model-select" className="text-base font-medium text-gray-900">
          Model Selection
        </Label>
        <p className="text-sm text-gray-600 mt-1">
          Choose the AI model that best fits your needs
        </p>
      </div>

      <div className="space-y-3">
        {/* Model Selector */}
        <Select
          value={selectedModel}
          onValueChange={onModelChange}
          disabled={disabled}
        >
          <SelectTrigger id="model-select" className="w-full">
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent>
            {modelConfigs.map((config) => (
              <SelectItem key={config.id} value={config.id}>
                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{config.name}</span>
                    <span className="text-sm text-gray-500 truncate max-w-xs">
                      {config.description}
                    </span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Selected Model Details */}
        {selectedConfig && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-medium text-gray-900">{selectedConfig.name}</h4>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedConfig.description}
                </p>
              </div>
            </div>

            {/* Capability Badges */}
            <div className="flex flex-wrap gap-2">
              {getModelBadges(selectedConfig).map((badge) => (
                <Badge
                  key={badge}
                  variant="secondary"
                  className="text-xs"
                >
                  {badge}
                </Badge>
              ))}
            </div>

            {/* Model-specific information */}
            <div className="mt-3 space-y-2">
              {selectedConfig.id === 'gpt-4o' && (
                <div className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                  <strong>Best for:</strong> Complex reasoning, analysis, and tasks requiring the highest quality output
                </div>
              )}

              {selectedConfig.id === 'gpt-4o-mini' && (
                <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
                  <strong>Best for:</strong> Fast responses with good quality, cost-effective for most tasks
                </div>
              )}

              {selectedConfig.id === 'gpt-4-turbo' && (
                <div className="text-sm text-purple-700 bg-purple-50 p-2 rounded">
                  <strong>Best for:</strong> Large documents, complex analysis with 128k context window
                </div>
              )}

              {selectedConfig.id === 'gpt-3.5-turbo' && (
                <div className="text-sm text-orange-700 bg-orange-50 p-2 rounded">
                  <strong>Best for:</strong> Quick conversations, simple tasks, and cost-effective usage
                </div>
              )}
            </div>
          </div>
        )}

        {/* Model Comparison Info */}
        <div className="text-sm text-gray-600">
          <details className="group">
            <summary className="cursor-pointer text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <svg
                className="w-4 h-4 transition-transform group-open:rotate-90"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
              Compare models
            </summary>
            <div className="mt-3 space-y-2 pl-5">
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-gray-100">
                  <span className="font-medium">Model</span>
                  <span className="font-medium">Best Use Case</span>
                </div>
                {modelConfigs.map((config) => (
                  <div key={config.id} className="flex justify-between items-center py-1">
                    <span className={cn(
                      config.id === selectedModel && 'font-medium text-blue-600'
                    )}>
                      {config.name}
                    </span>
                    <span className="text-gray-500 text-right max-w-xs truncate">
                      {config.id.includes('gpt-4o') && !config.id.includes('mini') && 'Highest quality'}
                      {config.id.includes('mini') && 'Fast & efficient'}
                      {config.id.includes('turbo') && !config.id.includes('mini') && 'Large context'}
                      {config.id.includes('3.5') && 'Cost effective'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  )
}