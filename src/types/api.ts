/**
 * @fileoverview API request and response type definitions
 * 
 * This file contains TypeScript interfaces for OpenAI API interactions,
 * including request parameters and response structures.
 */

import type { MessageContent } from './chat'

/**
 * @interface OpenAIMessage
 * @description Message format for OpenAI API requests
 * 
 * @property {string} role - Message role (user, assistant, system)
 * @property {string | MessageContent[]} content - Message content
 */
export interface OpenAIMessage {
  role: string
  content: string | MessageContent[]
}

/**
 * @interface OpenAITool
 * @description Tool configuration for OpenAI API
 * 
 * @property {string} type - Tool type (web_search, image_generation, etc.)
 * @property {string} [moderation] - Moderation level for the tool
 */
export interface OpenAITool {
  type: string
  moderation?: string
}

/**
 * @interface OpenAIRequestBody
 * @description Request body structure for OpenAI API calls
 * 
 * @property {string} model - Model ID to use
 * @property {OpenAIMessage[]} input - Array of messages
 * @property {OpenAITool[]} [tools] - Optional tools to enable
 * @property {string} [tool_choice] - Tool choice strategy
 * @property {number} [temperature] - Model temperature (0-2)
 * @property {string} [previous_response_id] - Previous response ID for conversation continuity
 * @property {boolean} [store] - Whether to store the conversation
 */
export interface OpenAIRequestBody {
  model: string
  input: OpenAIMessage[]
  tools?: OpenAITool[]
  tool_choice?: string
  temperature?: number
  previous_response_id?: string
  store?: boolean
}

/**
 * @interface OpenAIResponseContent
 * @description Content item in OpenAI API response
 * 
 * @property {string} [text] - Text content
 */
export interface OpenAIResponseContent {
  text?: string
}

/**
 * @interface OpenAIResponseOutput
 * @description Output structure in OpenAI API response
 * 
 * @property {OpenAIResponseContent[]} [content] - Array of content items
 * @property {string} [result] - Result data (e.g., base64 image data)
 */
export interface OpenAIResponseOutput {
  content?: OpenAIResponseContent[]
  result?: string
}

/**
 * @interface OpenAIResponse
 * @description Complete OpenAI API response structure
 * 
 * @property {string} id - Response ID for conversation continuity
 * @property {OpenAIResponseOutput[]} [output] - Array of output items
 */
export interface OpenAIResponse {
  id: string
  output?: OpenAIResponseOutput[]
}

/**
 * @interface SendMessageParams
 * @description Parameters for sending a message to OpenAI
 * 
 * @property {OpenAIMessage[]} messages - Messages to send
 * @property {string} model - Model to use
 * @property {number} [temperature] - Temperature setting
 * @property {string} [previousResponseId] - Previous response ID
 * @property {OpenAITool[]} [tools] - Tools to enable
 * @property {string} apiKey - API key for authentication
 */
export interface SendMessageParams {
  messages: OpenAIMessage[]
  model: string
  temperature?: number
  previousResponseId?: string
  tools?: OpenAITool[]
  apiKey: string
}

/**
 * @interface ApiError
 * @description API error structure
 * 
 * @property {number} status - HTTP status code
 * @property {string} message - Error message
 * @property {string} [code] - Error code
 */
export interface ApiError {
  status: number
  message: string
  code?: string
}