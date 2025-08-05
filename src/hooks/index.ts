/**
 * @fileoverview Hooks Index
 * 
 * This file exports all custom hooks for easy importing throughout the application.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

// Chat management hook
export { useChat, type UseChatReturn, type UseChatOptions } from './useChat'

// Settings management hook
export { 
  useSettings, 
  type UseSettingsReturn, 
  type UseSettingsOptions,
  getModelConfig,
  isTemperatureSupported,
  validateSettingsObject
} from './useSettings'

// Storage management hook
export { 
  useStorage, 
  type UseStorageReturn, 
  type UseStorageOptions,
  formatStorageSize,
  getStorageHealthStatus,
  isStorageQuotaError
} from './useStorage'

// Keyboard navigation hook
export { useKeyboardNavigation } from './useKeyboardNavigation'

// Loading state management hooks
export { 
  useLoadingState, 
  useAsyncOperation, 
  useProgressState 
} from './useLoadingState'