import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useChat } from '../useChat'
import { createMockChatSession, createMockMessage, createMockAppSettings } from '../../test/utils'
import { StorageService } from '../../services/storage'
import { OpenAIService } from '../../services/openai'

// Mock the services
vi.mock('../../services/storage')
vi.mock('../../services/openai')
vi.mock('../../utils/image', () => ({
  saveImage: vi.fn().mockReturnValue('img_123_abc')
}))

describe('useChat hook', () => {
  const mockStorageService = {
    loadSessions: vi.fn(),
    saveSessions: vi.fn(),
  }
  const mockOpenaiService = {
    createInitialResponse: vi.fn(),
    sendMessageWithFallback: vi.fn(),
    generateImage: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockStorageService.loadSessions.mockReturnValue([])
    mockStorageService.saveSessions.mockReturnValue({ success: true })

    // Mock the singleton instances
    vi.mocked(StorageService.getInstance).mockReturnValue(mockStorageService as any)
    vi.mocked(OpenAIService.getInstance).mockReturnValue(mockOpenaiService as any)
  })

  it('should initialize with empty sessions', () => {
    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    expect(result.current.sessions).toEqual([])
    expect(result.current.currentSession).toBeNull()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.isGeneratingImage).toBe(false)
  })

  it('should load existing sessions on mount', () => {
    const mockSessions = [
      createMockChatSession({ id: '1', title: 'Session 1' }),
      createMockChatSession({ id: '2', title: 'Session 2' }),
    ]
    mockStorageService.loadSessions.mockReturnValue(mockSessions)

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    expect(result.current.sessions).toEqual(mockSessions)
  })

  it('should create new session', async () => {
    mockOpenaiService.createInitialResponse.mockResolvedValue('initial-response-id')

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    await act(async () => {
      await result.current.createNewSession()
    })

    expect(result.current.sessions).toHaveLength(1)
    expect(result.current.currentSession).toBeTruthy()
    expect(result.current.currentSession?.title).toContain('Chat')
    expect(mockStorageService.saveSessions).toHaveBeenCalled()
  })

  it('should select session', () => {
    const mockSession = createMockChatSession()
    mockStorageService.loadSessions.mockReturnValue([mockSession])

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    expect(result.current.currentSession).toEqual(mockSession)
  })

  it('should delete session', async () => {
    const mockSessions = [
      createMockChatSession({ id: '1', title: 'Session 1' }),
      createMockChatSession({ id: '2', title: 'Session 2' }),
    ]
    mockStorageService.loadSessions.mockReturnValue(mockSessions)

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSessions[0])
    })

    await act(async () => {
      await result.current.deleteSession('1')
    })

    expect(result.current.sessions).toHaveLength(1)
    expect(result.current.sessions[0].id).toBe('2')
    expect(result.current.currentSession).toBeNull()
  })

  it('should send message', async () => {
    const mockSession = createMockChatSession()
    const mockResponse = {
      id: 'response-id',
      output: [{ content: 'AI response' }],
    }

    mockStorageService.loadSessions.mockReturnValue([mockSession])
    mockOpenaiService.sendMessageWithFallback.mockResolvedValue(mockResponse as any)

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    await act(async () => {
      await result.current.sendMessage('Hello AI')
    })

    expect(result.current.currentSession?.messages).toHaveLength(3) // Original + user + assistant
    expect(mockOpenaiService.sendMessageWithFallback).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.any(Array),
        model: 'gpt-4',
        apiKey: 'test-api-key',
      })
    )
    expect(mockStorageService.saveSessions).toHaveBeenCalled()
  })

  it('should handle send message error', async () => {
    const mockSession = createMockChatSession()
    mockStorageService.loadSessions.mockReturnValue([mockSession])
    mockOpenaiService.sendMessageWithFallback.mockRejectedValue(new Error('API Error'))

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    await act(async () => {
      await result.current.sendMessage('Hello AI')
    })

    // Should still add user message even if API fails
    expect(result.current.currentSession?.messages).toHaveLength(2)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeTruthy()
  })

  it('should generate image', async () => {
    const mockSession = createMockChatSession()
    const imageData = 'base64-image-data'

    mockStorageService.loadSessions.mockReturnValue([mockSession])
    mockOpenaiService.generateImage.mockResolvedValue(imageData)

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    await act(async () => {
      await result.current.generateImage('A beautiful sunset')
    })

    expect(mockOpenaiService.generateImage).toHaveBeenCalledWith({
      prompt: 'A beautiful sunset',
      apiKey: 'test-api-key',
      previousResponseId: mockSession.previousResponseId,
    })
    expect(result.current.currentSession?.messages).toHaveLength(3) // Original + user + assistant with image
    expect(result.current.isGeneratingImage).toBe(false)
  })

  it('should handle image generation error', async () => {
    const mockSession = createMockChatSession()
    mockStorageService.loadSessions.mockReturnValue([mockSession])
    mockOpenaiService.generateImage.mockRejectedValue(new Error('Image generation failed'))

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    await act(async () => {
      await result.current.generateImage('A beautiful sunset')
    })

    expect(result.current.isGeneratingImage).toBe(false)
    expect(result.current.error).toBeTruthy()
  })

  it('should set loading states correctly', async () => {
    const mockSession = createMockChatSession()
    mockStorageService.loadSessions.mockReturnValue([mockSession])

    // Make the API call hang to test loading state
    let resolvePromise: (value: any) => void
    const hangingPromise = new Promise(resolve => {
      resolvePromise = resolve
    })
    mockOpenaiService.sendMessageWithFallback.mockReturnValue(hangingPromise as any)

    const settings = createMockAppSettings()
    const { result } = renderHook(() => useChat({ settings }))

    act(() => {
      result.current.selectSession(mockSession)
    })

    // Start sending message
    act(() => {
      result.current.sendMessage('Hello AI')
    })

    // Should be loading
    expect(result.current.isLoading).toBe(true)

    // Resolve the promise
    await act(async () => {
      resolvePromise!({
        id: 'response-id',
        output: [{ content: 'AI response' }],
      })
      await hangingPromise
    })

    // Should no longer be loading
    expect(result.current.isLoading).toBe(false)
  })
})