/**
 * @fileoverview Temperature Slider Component
 * 
 * This component provides a slider interface for controlling the AI model's
 * temperature parameter, which affects creativity and randomness in responses.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { Label } from '../ui/label'
import { Slider } from '../ui/slider'
import { cn } from '../../lib/utils'

/**
 * @interface TemperatureSliderProps
 * @description Props for the TemperatureSlider component
 */
export interface TemperatureSliderProps {
  /** Current temperature value (0-2) */
  temperature: number
  /** Callback when temperature changes */
  onTemperatureChange: (temperature: number) => void
  /** Whether the slider is disabled */
  disabled?: boolean
  /** Minimum temperature value */
  min?: number
  /** Maximum temperature value */
  max?: number
  /** Step size for temperature adjustment */
  step?: number
  /** Additional CSS classes */
  className?: string
}

/**
 * @component TemperatureSlider
 * @description Temperature control slider with visual feedback
 * 
 * @param {TemperatureSliderProps} props - Component props
 * @returns {JSX.Element} Rendered TemperatureSlider component
 */
export function TemperatureSlider({
  temperature,
  onTemperatureChange,
  disabled = false,
  min = 0,
  max = 2,
  step = 0.1,
  className
}: TemperatureSliderProps) {
  /**
   * Get temperature description based on value
   */
  const getTemperatureDescription = (temp: number): { label: string; description: string; color: string } => {
    if (temp <= 0.3) {
      return {
        label: 'Focused',
        description: 'More deterministic and consistent responses',
        color: 'text-blue-600'
      }
    } else if (temp <= 0.7) {
      return {
        label: 'Balanced',
        description: 'Good balance of creativity and consistency',
        color: 'text-green-600'
      }
    } else if (temp <= 1.2) {
      return {
        label: 'Creative',
        description: 'More varied and creative responses',
        color: 'text-orange-600'
      }
    } else {
      return {
        label: 'Experimental',
        description: 'Highly creative but potentially unpredictable',
        color: 'text-red-600'
      }
    }
  }

  /**
   * Handle slider value change
   */
  const handleValueChange = (values: number[]) => {
    onTemperatureChange(values[0] ?? 0.7)
  }

  const tempInfo = getTemperatureDescription(temperature)

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <Label htmlFor="temperature-slider" className="text-base font-medium text-gray-900">
          Temperature
        </Label>
        <p className="text-sm text-gray-600 mt-1">
          Controls creativity and randomness in responses
        </p>
      </div>

      <div className="space-y-4">
        {/* Current Value Display */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn('text-sm font-medium', tempInfo.color)}>
              {tempInfo.label}
            </span>
            <span className="text-sm text-gray-500">
              ({temperature.toFixed(1)})
            </span>
          </div>
          <div className="text-xs text-gray-400">
            Range: {min} - {max}
          </div>
        </div>

        {/* Slider */}
        <div className="px-2">
          <Slider
            id="temperature-slider"
            value={[temperature]}
            onValueChange={handleValueChange}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            className="w-full"
            aria-label={`Temperature: ${temperature.toFixed(1)}`}
          />
        </div>

        {/* Scale Labels */}
        <div className="flex justify-between text-xs text-gray-400 px-2">
          <span>Focused</span>
          <span>Balanced</span>
          <span>Creative</span>
          <span>Experimental</span>
        </div>

        {/* Description */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <p className="text-sm text-gray-700">
            <span className={cn('font-medium', tempInfo.color)}>
              {tempInfo.label}:
            </span>{' '}
            {tempInfo.description}
          </p>
        </div>

        {/* Preset Buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onTemperatureChange(0.1)}
            disabled={disabled}
            className={cn(
              'px-3 py-1 text-xs rounded-md border transition-colors',
              temperature === 0.1
                ? 'bg-blue-100 border-blue-300 text-blue-700'
                : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            Precise
          </button>
          <button
            type="button"
            onClick={() => onTemperatureChange(0.7)}
            disabled={disabled}
            className={cn(
              'px-3 py-1 text-xs rounded-md border transition-colors',
              temperature === 0.7
                ? 'bg-green-100 border-green-300 text-green-700'
                : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            Default
          </button>
          <button
            type="button"
            onClick={() => onTemperatureChange(1.2)}
            disabled={disabled}
            className={cn(
              'px-3 py-1 text-xs rounded-md border transition-colors',
              temperature === 1.2
                ? 'bg-orange-100 border-orange-300 text-orange-700'
                : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            Creative
          </button>
        </div>

        {/* Advanced Info */}
        <details className="group">
          <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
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
            Learn more about temperature
          </summary>
          <div className="mt-2 text-xs text-gray-600 space-y-2 pl-5">
            <p>
              <strong>Temperature</strong> controls the randomness of the AI's responses:
            </p>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong>0.0-0.3:</strong> Very focused, deterministic responses</li>
              <li><strong>0.4-0.7:</strong> Balanced creativity and consistency</li>
              <li><strong>0.8-1.2:</strong> More creative and varied responses</li>
              <li><strong>1.3-2.0:</strong> Highly creative but potentially unpredictable</li>
            </ul>
            <p className="text-amber-600">
              <strong>Note:</strong> Higher temperatures may produce less coherent responses.
            </p>
          </div>
        </details>
      </div>
    </div>
  )
}