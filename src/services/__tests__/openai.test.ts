import { describe, it, expect, vi, beforeEach } from 'vitest'
import { OpenAIService } from '../openai'
import { createMockMessage, mockFetch, mockFetchError, mockOpenAIResponse, mockImageGenerationResponse } from '../../test/utils'

describe('openai service', () => {
  let openaiService: OpenAIService

  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
    openaiService = OpenAIService.getInstance()
  })

  describe('sendMessage', () => {
    it('should send message and return response', async () => {
      const messages = [createMockMessage()]
      const mockFetchFn = mockFetch(mockOpenAIResponse)
      global.fetch = mockFetchFn

      const result = await openaiService.sendMessage({
        messages,
        model: 'gpt-4',
        temperature: 0.7,
        apiKey: 'test-api-key',
      })

      expect(mockFetchFn).toHaveBeenCalledWith(
        'https://api.openai.com/v1/responses',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-api-key',
          },
          body: expect.stringContaining('"model":"gpt-4"'),
        })
      )

      expect(result.choices[0].message.content).toBe('Test assistant response')
    })

    it('should include previous response ID when provided', async () => {
      const messages = [createMockMessage()]
      const mockFetchFn = mockFetch(mockOpenAIResponse)
      global.fetch = mockFetchFn

      await openaiService.sendMessage({
        messages,
        model: 'gpt-4',
        apiKey: 'test-api-key',
        previousResponseId: 'prev-response-id',
      })

      const callArgs = mockFetchFn.mock.calls[0]
      const body = JSON.parse(callArgs[1].body)
      
      expect(body.previous_response_id).toBe('prev-response-id')
    })

    it('should include tools when provided', async () => {
      const messages = [createMockMessage()]
      const tools = [{ type: 'function', function: { name: 'test_tool' } }]
      const mockFetchFn = mockFetch(mockOpenAIResponse)
      global.fetch = mockFetchFn

      await openaiService.sendMessage({
        messages,
        model: 'gpt-4',
        apiKey: 'test-api-key',
        tools,
      })

      const callArgs = mockFetchFn.mock.calls[0]
      const body = JSON.parse(callArgs[1].body)
      
      expect(body.tools).toEqual(tools)
    })

    it('should handle API errors', async () => {
      const messages = [createMockMessage()]
      const error = new Error('API Error')
      global.fetch = mockFetchError(error)

      await expect(openaiService.sendMessage({
        messages,
        model: 'gpt-4',
        apiKey: 'test-api-key',
      })).rejects.toThrow('API Error')
    })

    it('should handle HTTP error responses', async () => {
      const messages = [createMockMessage()]
      const errorResponse = { error: { message: 'Invalid API key' } }
      global.fetch = mockFetch(errorResponse, { ok: false, status: 401 })

      await expect(openaiService.sendMessage({
        messages,
        model: 'gpt-4',
        apiKey: 'invalid-key',
      })).rejects.toThrow()
    })
  })

  describe('generateImage', () => {
    it('should generate image and return data', async () => {
      const mockResponse = { output: [{ result: 'base64-image-data' }] }
      const mockFetchFn = mockFetch(mockResponse)
      global.fetch = mockFetchFn

      const result = await openaiService.generateImage({
        prompt: 'A beautiful sunset',
        apiKey: 'test-api-key',
      })

      expect(mockFetchFn).toHaveBeenCalledWith(
        'https://api.openai.com/v1/responses',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-api-key',
          },
          body: expect.stringContaining('Generate an image: A beautiful sunset'),
        })
      )

      expect(result).toBe('base64-image-data')
    })

    it('should handle image generation errors', async () => {
      const error = new Error('Image generation failed')
      global.fetch = mockFetchError(error)

      await expect(openaiService.generateImage({
        prompt: 'test prompt',
        apiKey: 'test-api-key',
      })).rejects.toThrow('Image generation failed')
    })

    it('should handle empty response data', async () => {
      const emptyResponse = { output: [] }
      global.fetch = mockFetch(emptyResponse)

      await expect(openaiService.generateImage({
        prompt: 'test prompt',
        apiKey: 'test-api-key',
      })).rejects.toThrow('No image data found in response')
    })
  })

  describe('validateApiKey', () => {
    it('should return true for valid API key', async () => {
      const mockFetchFn = mockFetch({ models: [] })
      global.fetch = mockFetchFn

      const isValid = await openaiService.validateApiKey('valid-api-key')

      expect(mockFetchFn).toHaveBeenCalledWith(
        'https://api.openai.com/v1/models',
        expect.objectContaining({
          headers: {
            'Authorization': 'Bearer valid-api-key',
          },
        })
      )

      expect(isValid).toBe(true)
    })

    it('should return false for invalid API key', async () => {
      global.fetch = mockFetch({}, { ok: false, status: 401 })

      const isValid = await openaiService.validateApiKey('invalid-api-key')
      expect(isValid).toBe(false)
    })

    it('should return false on network error', async () => {
      global.fetch = mockFetchError(new Error('Network error'))

      const isValid = await openaiService.validateApiKey('test-api-key')
      expect(isValid).toBe(false)
    })
  })

  describe('createInitialResponse', () => {
    it('should create initial response and return ID', async () => {
      const mockResponse = { id: 'initial-response-id' }
      const mockFetchFn = mockFetch(mockResponse)
      global.fetch = mockFetchFn

      const responseId = await openaiService.createInitialResponse({
        title: 'Test Chat',
        apiKey: 'test-api-key',
      })

      expect(mockFetchFn).toHaveBeenCalledWith(
        'https://api.openai.com/v1/responses',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-api-key',
          },
          body: expect.stringContaining('Start a new conversation titled: "Test Chat"'),
        })
      )

      expect(responseId).toBe('initial-response-id')
    })

    it('should handle initial response creation errors', async () => {
      const error = new Error('Failed to create initial response')
      global.fetch = mockFetchError(error)

      await expect(openaiService.createInitialResponse({
        title: 'Test Chat',
        apiKey: 'test-api-key',
      })).rejects.toThrow('Failed to create initial response')
    })
  })
})