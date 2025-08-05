/**
 * @fileoverview MobileSettingsDialog Component
 * 
 * Mobile-optimized settings dialog with touch-friendly controls
 * and responsive layout for different screen sizes.
 */

import React from 'react'
import { X, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'

interface MobileSettingsDialogProps {
  apiKey: string
  onApiKeyChange: (key: string) => void
  model: string
  onModelChange: (model: string) => void
  temperature: number
  onTemperatureChange: (temp: number) => void
  enableWebSearch: boolean
  onWebSearchToggle: (enabled: boolean) => void
  models: Array<{
    id: string
    name: string
    description: string
    supportsTemperature: boolean
  }>
  isApiKeyValid: boolean
  onValidateApiKey: () => void
  onClearApiKey: () => void
}

/**
 * @component MobileSettingsDialog
 * @description Settings dialog optimized for mobile devices with larger touch targets
 */
export const MobileSettingsDialog: React.FC<MobileSettingsDialogProps> = ({
  apiKey,
  onApiKeyChange,
  model,
  onModelChange,
  temperature,
  onTemperatureChange,
  enableWebSearch,
  onWebSearchToggle,
  models,
  isApiKeyValid,
  onValidateApiKey,
  onClearApiKey
}) => {
  const selectedModel = models.find(m => m.id === model)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-10 w-10 sm:h-9 sm:w-auto sm:px-3 touch-manipulation"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
          <span className="sr-only sm:not-sr-only sm:ml-2 hidden sm:inline">Settings</span>
        </Button>
      </DialogTrigger>

      <DialogContent className={cn(
        "w-[95vw] max-w-md mx-auto",
        "max-h-[90vh] overflow-y-auto",
        "sm:w-full sm:max-w-lg"
      )}>
        <DialogHeader className="pb-4">
          <DialogTitle className="text-lg font-semibold">Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* API Key Section */}
          <div className="space-y-3">
            <Label htmlFor="api-key" className="text-sm font-medium">
              OpenAI API Key
            </Label>
            <div className="space-y-2">
              <Input
                id="api-key"
                type="password"
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="Enter your OpenAI API key"
                className={cn(
                  "text-base sm:text-sm", // Prevent zoom on iOS
                  "min-h-[44px] sm:min-h-0 sm:h-10" // Touch-friendly height
                )}
              />
              <div className="flex gap-2">
                <Button
                  onClick={onValidateApiKey}
                  disabled={!apiKey}
                  size="sm"
                  className="flex-1 min-h-[44px] sm:min-h-0 sm:h-9 touch-manipulation"
                >
                  Validate Key
                </Button>
                <Button
                  onClick={onClearApiKey}
                  variant="outline"
                  size="sm"
                  className="flex-1 min-h-[44px] sm:min-h-0 sm:h-9 touch-manipulation"
                >
                  Clear
                </Button>
              </div>
              {isApiKeyValid && (
                <p className="text-sm text-green-600 dark:text-green-400">
                  ✓ API key is valid
                </p>
              )}
            </div>
          </div>

          {/* Model Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Model</Label>
            <Select
              value={model}
              onValueChange={onModelChange}
              className="min-h-[44px] sm:min-h-0"
            >
              {models.map((modelOption) => (
                <option key={modelOption.id} value={modelOption.id}>
                  {modelOption.name}
                </option>
              ))}
            </Select>
            {selectedModel && (
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {selectedModel.description}
              </p>
            )}
          </div>

          {/* Temperature Control */}
          {selectedModel?.supportsTemperature && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Temperature
                </Label>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {temperature.toFixed(1)}
                </span>
              </div>
              <div className="px-2">
                <Slider
                  value={[temperature]}
                  onValueChange={(value) => onTemperatureChange(value[0])}
                  min={0}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Focused</span>
                <span>Balanced</span>
                <span>Creative</span>
              </div>
            </div>
          )}

          {/* Feature Toggles */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Features</Label>

            {/* Web Search Toggle */}
            <div className="flex items-center justify-between py-2">
              <div className="flex-1 pr-4">
                <Label htmlFor="web-search" className="text-sm font-normal cursor-pointer">
                  Web Search
                </Label>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Enable web search capabilities for current information
                </p>
              </div>
              <Switch
                id="web-search"
                checked={enableWebSearch}
                onCheckedChange={onWebSearchToggle}
                className="touch-manipulation"
              />
            </div>
          </div>

          {/* Mobile-specific actions */}
          <div className="pt-4 border-t sm:hidden">
            <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
              Tap outside to close settings
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * @component TouchFriendlySlider
 * @description Slider component optimized for touch interaction
 */
export const TouchFriendlySlider: React.FC<{
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  label: string
  className?: string
}> = ({ value, onChange, min, max, step, label, className }) => {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {value.toFixed(1)}
        </span>
      </div>
      <div className="px-2 py-2"> {/* Extra padding for easier touch */}
        <Slider
          value={[value]}
          onValueChange={(values) => onChange(values[0])}
          min={min}
          max={max}
          step={step}
          className="w-full touch-manipulation"
        />
      </div>
    </div>
  )
}