/**
 * @fileoverview Settings and configuration type definitions
 * 
 * This file contains TypeScript interfaces for application settings,
 * model configurations, and user preferences.
 */

/**
 * @interface AppSettings
 * @description Application-wide settings and user preferences
 * 
 * @property {string} apiKey - OpenAI API key
 * @property {string} model - Selected model ID
 * @property {number} temperature - Model temperature setting (0-2)
 * @property {boolean} enableWebSearch - Whether web search is enabled
 */
export interface AppSettings {
  apiKey: string
  model: string
  temperature: number
  enableWebSearch: boolean
}

/**
 * @interface ModelConfig
 * @description Configuration for an OpenAI model
 * 
 * @property {string} id - Model identifier for API calls
 * @property {string} name - Display name for the model
 * @property {string} description - Model capabilities and characteristics
 * @property {boolean} supportsTemperature - Whether the model supports temperature parameter
 */
export interface ModelConfig {
  id: string
  name: string
  description: string
  supportsTemperature: boolean
}