/**
 * @fileoverview OpenAI API Service
 * 
 * This module provides a comprehensive service for interacting with the OpenAI API,
 * including message sending, image generation, conversation state management,
 * and API key validation.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import type { 
  OpenAIMessage, 
  OpenAIResponse, 
  OpenAITool, 
  SendMessageParams, 
  ApiError 
} from '../types'

/**
 * @interface GenerateImageParams
 * @description Parameters for image generation
 * 
 * @property {string} prompt - Text prompt for image generation
 * @property {string} apiKey - API key for authentication
 * @property {string} [previousResponseId] - Previous response ID for conversation continuity
 */
export interface GenerateImageParams {
  prompt: string
  apiKey: string
  previousResponseId?: string
}

/**
 * @interface CreateInitialResponseParams
 * @description Parameters for creating initial response
 * 
 * @property {string} title - Title for the conversation
 * @property {string} apiKey - API key for authentication
 */
export interface CreateInitialResponseParams {
  title: string
  apiKey: string
}

/**
 * @class OpenAIService
 * @description Service class for OpenAI API interactions
 */
export class OpenAIService {
  private static instance: OpenAIService
  private readonly baseUrl = 'https://api.openai.com/v1'

  private constructor() {}

  /**
   * Get singleton instance of OpenAIService
   */
  public static getInstance(): OpenAIService {
    if (!OpenAIService.instance) {
      OpenAIService.instance = new OpenAIService()
    }
    return OpenAIService.instance
  }

  /**
   * @method sendMessage
   * @description Sends a message to OpenAI API with conversation state management
   * 
   * @param {SendMessageParams} params - Message parameters
   * @returns {Promise<OpenAIResponse>} API response
   * @throws {ApiError} When API call fails
   */
  public async sendMessage(params: SendMessageParams): Promise<OpenAIResponse> {
    const { messages, model, temperature, previousResponseId, tools, apiKey } = params

    try {
      const requestBody: any = {
        model,
        input: messages,
        store: true,
      }

      // Add tools if provided
      if (tools && tools.length > 0) {
        requestBody.tools = tools
        requestBody.tool_choice = 'auto'
      }

      // Add temperature if provided
      if (temperature !== undefined) {
        requestBody.temperature = temperature
      }

      // Add previous response ID if provided
      if (previousResponseId) {
        requestBody.previous_response_id = previousResponseId
      }

      const response = await fetch(`${this.baseUrl}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw this.createApiError(response.status, errorText)
      }

      const data = await response.json()
      return data as OpenAIResponse
    } catch (error) {
      if (error instanceof Error && 'status' in error) {
        throw error // Re-throw ApiError
      }
      throw this.createApiError(500, error instanceof Error ? error.message : 'Unknown error')
    }
  }

  /**
   * @method sendMessageWithFallback
   * @description Sends a message with fallback when previous_response_id fails
   * 
   * @param {SendMessageParams} params - Message parameters
   * @returns {Promise<OpenAIResponse>} API response
   * @throws {ApiError} When API call fails
   */
  public async sendMessageWithFallback(params: SendMessageParams): Promise<OpenAIResponse> {
    const { previousResponseId } = params

    // Try with previous_response_id first if available
    if (previousResponseId) {
      try {
        return await this.sendMessage(params)
      } catch (error) {
        console.warn('Responses API with previous_response_id failed, falling back:', error)
        
        // Fallback to regular API without previous_response_id
        const fallbackParams = { ...params, previousResponseId: undefined }
        return await this.sendMessage(fallbackParams)
      }
    }

    // Use regular API if no previous_response_id
    return await this.sendMessage(params)
  }

  /**
   * @method generateImage
   * @description Generates an image using OpenAI's image generation tool
   * 
   * @param {GenerateImageParams} params - Image generation parameters
   * @returns {Promise<string>} Base64 image data
   * @throws {ApiError} When API call fails or no image data is returned
   */
  public async generateImage(params: GenerateImageParams): Promise<string> {
    const { prompt, apiKey, previousResponseId } = params

    try {
      const requestBody: any = {
        model: 'gpt-4o',
        input: [
          {
            role: 'user',
            content: `Generate an image: ${prompt}`,
          },
        ],
        tools: [
          {
            type: 'image_generation',
            moderation: 'low',
          },
        ],
        tool_choice: 'auto',
        store: true,
      }

      // Add previous response ID if provided
      if (previousResponseId) {
        requestBody.previous_response_id = previousResponseId
      }

      const response = await fetch(`${this.baseUrl}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw this.createApiError(response.status, errorText)
      }

      const data = await response.json()

      // Extract image data from the response
      let imageData: string | undefined
      if (data.output && data.output.length > 0) {
        const output = data.output[0]
        if (output.result) {
          imageData = output.result
        }
      }

      if (!imageData) {
        throw this.createApiError(500, 'No image data found in response')
      }

      return imageData
    } catch (error) {
      if (error instanceof Error && 'status' in error) {
        throw error // Re-throw ApiError
      }
      throw this.createApiError(500, error instanceof Error ? error.message : 'Unknown error')
    }
  }

  /**
   * @method createInitialResponse
   * @description Creates an initial OpenAI response to establish conversation state
   * 
   * @param {CreateInitialResponseParams} params - Initial response parameters
   * @returns {Promise<string>} The OpenAI response ID for conversation state
   * @throws {ApiError} When API call fails or response is invalid
   */
  public async createInitialResponse(params: CreateInitialResponseParams): Promise<string> {
    const { title, apiKey } = params

    try {
      const response = await fetch(`${this.baseUrl}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          input: [
            {
              role: 'user',
              content: `Start a new conversation titled: "${title}"`,
            },
          ],
          store: true,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw this.createApiError(response.status, errorText)
      }

      const data = await response.json()
      
      if (!data.id) {
        throw this.createApiError(500, 'No response ID found in initial response')
      }

      return data.id
    } catch (error) {
      if (error instanceof Error && 'status' in error) {
        throw error // Re-throw ApiError
      }
      throw this.createApiError(500, error instanceof Error ? error.message : 'Unknown error')
    }
  }

  /**
   * @method validateApiKey
   * @description Validates an OpenAI API key by making a test request
   * 
   * @param {string} apiKey - API key to validate
   * @returns {Promise<boolean>} True if API key is valid
   */
  public async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      })

      return response.ok
    } catch (error) {
      console.warn('API key validation failed:', error)
      return false
    }
  }

  /**
   * @method createApiError
   * @description Creates a standardized API error
   * 
   * @param {number} status - HTTP status code
   * @param {string} message - Error message
   * @returns {ApiError} Standardized API error
   */
  private createApiError(status: number, message: string): ApiError {
    return {
      status,
      message,
      code: this.getErrorCode(status),
    }
  }

  /**
   * @method getErrorCode
   * @description Gets error code based on HTTP status
   * 
   * @param {number} status - HTTP status code
   * @returns {string} Error code
   */
  private getErrorCode(status: number): string {
    switch (status) {
      case 401:
        return 'UNAUTHORIZED'
      case 403:
        return 'FORBIDDEN'
      case 404:
        return 'NOT_FOUND'
      case 429:
        return 'RATE_LIMITED'
      case 500:
        return 'INTERNAL_ERROR'
      default:
        return 'UNKNOWN_ERROR'
    }
  }
}

/**
 * Default OpenAI service instance
 */
export const openaiService = OpenAIService.getInstance()

/**
 * Utility functions for direct API operations
 */

/**
 * @function sendMessageToOpenAI
 * @description Utility function to send a message to OpenAI
 * 
 * @param {SendMessageParams} params - Message parameters
 * @returns {Promise<OpenAIResponse>} API response
 */
export const sendMessageToOpenAI = (params: SendMessageParams): Promise<OpenAIResponse> => {
  return openaiService.sendMessageWithFallback(params)
}

/**
 * @function generateImageWithOpenAI
 * @description Utility function to generate an image with OpenAI
 * 
 * @param {GenerateImageParams} params - Image generation parameters
 * @returns {Promise<string>} Base64 image data
 */
export const generateImageWithOpenAI = (params: GenerateImageParams): Promise<string> => {
  return openaiService.generateImage(params)
}

/**
 * @function createOpenAIInitialResponse
 * @description Utility function to create initial OpenAI response
 * 
 * @param {CreateInitialResponseParams} params - Initial response parameters
 * @returns {Promise<string>} Response ID
 */
export const createOpenAIInitialResponse = (params: CreateInitialResponseParams): Promise<string> => {
  return openaiService.createInitialResponse(params)
}

/**
 * @function validateOpenAIApiKey
 * @description Utility function to validate OpenAI API key
 * 
 * @param {string} apiKey - API key to validate
 * @returns {Promise<boolean>} True if valid
 */
export const validateOpenAIApiKey = (apiKey: string): Promise<boolean> => {
  return openaiService.validateApiKey(apiKey)
}