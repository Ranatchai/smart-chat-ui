import { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { ChatSession, Message, AppSettings } from '../types'

// Mock data factories
export const createMockMessage = (overrides: Partial<Message> = {}): Message => ({
  id: 'test-message-id',
  role: 'user',
  content: 'Test message content',
  timestamp: new Date('2024-01-01T00:00:00Z'),
  ...overrides,
})

export const createMockChatSession = (overrides: Partial<ChatSession> = {}): ChatSession => ({
  id: 'test-session-id',
  title: 'Test Chat Session',
  messages: [createMockMessage()],
  createdAt: new Date('2024-01-01T00:00:00Z'),
  ...overrides,
})

export const createMockAppSettings = (overrides: Partial<AppSettings> = {}): AppSettings => ({
  apiKey: 'test-api-key',
  model: 'gpt-4',
  temperature: 0.7,
  enableWebSearch: false,
  ...overrides,
})

// Mock API responses
export const mockOpenAIResponse = {
  id: 'test-response-id',
  object: 'chat.completion',
  created: 1640995200,
  model: 'gpt-4',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: 'Test assistant response',
      },
      finish_reason: 'stop',
    },
  ],
  usage: {
    prompt_tokens: 10,
    completion_tokens: 5,
    total_tokens: 15,
  },
}

export const mockImageGenerationResponse = {
  data: [
    {
      url: 'https://example.com/generated-image.png',
    },
  ],
}

// Storage mocks
export const mockLocalStorage = () => {
  const store: Record<string, string> = {}

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key])
    }),
    get store() {
      return { ...store }
    },
  }
}

// API mocks
export const mockFetch = (response: any, options: { ok?: boolean; status?: number } = {}) => {
  const { ok = true, status = 200 } = options

  return vi.fn().mockResolvedValue({
    ok,
    status,
    json: vi.fn().mockResolvedValue(response),
    text: vi.fn().mockResolvedValue(JSON.stringify(response)),
  })
}

export const mockFetchError = (error: Error) => {
  return vi.fn().mockRejectedValue(error)
}

// File mocks
export const createMockFile = (
  name: string = 'test.txt',
  content: string = 'test content',
  type: string = 'text/plain'
): File => {
  const blob = new Blob([content], { type })
  return new File([blob], name, { type })
}

// Custom render function with providers if needed
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  // Add any provider props here if needed in the future
}

export const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
) => {
  return render(ui, {
    ...options,
  })
}

// Re-export everything from testing library
export * from '@testing-library/react'
export { customRender as render }