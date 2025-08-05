/**
 * @fileoverview Chat State Management Hook
 * 
 * This hook provides comprehensive chat session and message management functionality,
 * including session creation, selection, deletion, message sending, and image generation.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import { useState, useEffect, useCallback } from 'react'
import type { ChatSession, Message, MessageContent } from '../types'
import type { AppSettings } from '../types'
import { storageService } from '../services/storage'
import { openaiService } from '../services/openai'
import { fileToBase64 } from '../utils/file'
import { storeImage } from '../utils/image'

/**
 * @interface UseChatReturn
 * @description Return type for useChat hook
 */
export interface UseChatReturn {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  createNewSession: () => Promise<void>
  selectSession: (session: ChatSession) => void
  deleteSession: (sessionId: string) => Promise<void>
  sendMessage: (content: string, attachments?: File[]) => Promise<void>
  generateImage: (prompt: string) => Promise<void>
  isLoading: boolean
  isGeneratingImage: boolean
  error: string | null
  clearError: () => void
}

/**
 * @interface UseChatOptions
 * @description Options for useChat hook
 */
export interface UseChatOptions {
  settings: AppSettings
  onSessionsChange?: (sessions: ChatSession[]) => void
  onError?: (error: string) => void
}

/**
 * @hook useChat
 * @description Custom hook for chat session and message management
 * 
 * @param {UseChatOptions} options - Hook options
 * @returns {UseChatReturn} Chat state and actions
 */
export function useChat(options: UseChatOptions): UseChatReturn {
  const { settings, onSessionsChange, onError } = options

  // State
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load sessions on mount
  useEffect(() => {
    const loadedSessions = storageService.loadSessions()
    setSessions(loadedSessions)
    
    // Select the most recent session if available
    if (loadedSessions.length > 0) {
      const mostRecent = loadedSessions.reduce((latest, session) => 
        session.createdAt > latest.createdAt ? session : latest
      )
      setCurrentSession(mostRecent)
    }
  }, [])

  // Save sessions when they change
  useEffect(() => {
    if (sessions.length > 0) {
      const result = storageService.saveSessions(sessions)
      if (!result.success) {
        handleError(`Failed to save sessions: ${result.error}`)
      }
      onSessionsChange?.(sessions)
    }
  }, [sessions, onSessionsChange])

  /**
   * Handle errors consistently
   */
  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage)
    onError?.(errorMessage)
    console.error('Chat error:', errorMessage)
  }, [onError])

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  /**
   * Generate a unique session ID - memoized for performance
   */
  const generateSessionId = useCallback((): string => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }, [])

  /**
   * Generate a unique message ID - memoized for performance
   */
  const generateMessageId = useCallback((): string => {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }, [])

  /**
   * Create a new chat session
   */
  const createNewSession = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true)
      clearError()

      const sessionId = generateSessionId()
      const title = `Chat ${new Date().toLocaleDateString()}`
      
      // Create initial OpenAI response if API key is available
      let previousResponseId: string | undefined
      if (settings.apiKey) {
        try {
          previousResponseId = await openaiService.createInitialResponse({
            title,
            apiKey: settings.apiKey
          })
        } catch (error) {
          console.warn('Failed to create initial OpenAI response:', error)
          // Continue without previousResponseId
        }
      }

      const newSession: ChatSession = {
        id: sessionId,
        title,
        messages: [],
        createdAt: new Date(),
        previousResponseId
      }

      setSessions(prev => [newSession, ...prev])
      setCurrentSession(newSession)
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to create new session')
    } finally {
      setIsLoading(false)
    }
  }, [settings.apiKey, generateSessionId, handleError, clearError])

  /**
   * Select a chat session
   */
  const selectSession = useCallback((session: ChatSession): void => {
    setCurrentSession(session)
    clearError()
  }, [clearError])

  /**
   * Delete a chat session
   */
  const deleteSession = useCallback(async (sessionId: string): Promise<void> => {
    try {
      setSessions(prev => prev.filter(session => session.id !== sessionId))
      
      // If the deleted session was current, select another one
      if (currentSession?.id === sessionId) {
        setSessions(prev => {
          if (prev.length > 0) {
            setCurrentSession(prev[0])
          } else {
            setCurrentSession(null)
          }
          return prev
        })
      }
    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to delete session')
    }
  }, [currentSession?.id, handleError])

  /**
   * Process file attachments into message content
   */
  const processAttachments = useCallback(async (attachments: File[]): Promise<MessageContent[]> => {
    const content: MessageContent[] = []
    
    for (const file of attachments) {
      try {
        const base64Data = await fileToBase64(file)
        
        if (file.type.startsWith('image/')) {
          content.push({
            type: 'input_image',
            image_url: base64Data
          })
        } else {
          // For non-image files, include as text description
          content.push({
            type: 'input_text',
            text: `[File: ${file.name} (${file.type})]`
          })
        }
      } catch (error) {
        console.warn(`Failed to process attachment ${file.name}:`, error)
        content.push({
          type: 'input_text',
          text: `[Failed to process file: ${file.name}]`
        })
      }
    }
    
    return content
  }, [])

  /**
   * Send a message in the current session
   */
  const sendMessage = useCallback(async (content: string, attachments?: File[]): Promise<void> => {
    if (!currentSession) {
      handleError('No active session')
      return
    }

    if (!settings.apiKey) {
      handleError('API key is required')
      return
    }

    try {
      setIsLoading(true)
      clearError()

      // Process attachments
      const attachmentContent = attachments ? await processAttachments(attachments) : []
      
      // Create message content
      const messageContent: MessageContent[] = [
        { type: 'input_text', text: content },
        ...attachmentContent
      ]

      // Create user message
      const userMessage: Message = {
        id: generateMessageId(),
        role: 'user',
        content: messageContent,
        timestamp: new Date(),
        attachments
      }

      // Update session with user message
      const updatedSession = {
        ...currentSession,
        messages: [...currentSession.messages, userMessage]
      }

      setCurrentSession(updatedSession)
      setSessions(prev => prev.map(session => 
        session.id === currentSession.id ? updatedSession : session
      ))

      // Prepare messages for API
      const apiMessages = updatedSession.messages.map(msg => ({
        role: msg.role,
        content: Array.isArray(msg.content) ? msg.content : [{ type: 'input_text' as const, text: msg.content }]
      }))

      // Send to OpenAI API
      const response = await openaiService.sendMessageWithFallback({
        messages: apiMessages,
        model: settings.model,
        temperature: settings.temperature,
        previousResponseId: currentSession.previousResponseId,
        apiKey: settings.apiKey,
        tools: settings.enableWebSearch ? [{ type: 'web_search' }] : undefined
      })

      // Create assistant message
      const assistantMessage: Message = {
        id: generateMessageId(),
        role: 'assistant',
        content: response.output?.[0]?.content || 'No response received',
        timestamp: new Date()
      }

      // Update session with assistant message and new response ID
      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, assistantMessage],
        previousResponseId: response.id
      }

      setCurrentSession(finalSession)
      setSessions(prev => prev.map(session => 
        session.id === currentSession.id ? finalSession : session
      ))

    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to send message')
    } finally {
      setIsLoading(false)
    }
  }, [currentSession, settings, processAttachments, generateMessageId, handleError, clearError])

  /**
   * Generate an image using OpenAI
   */
  const generateImage = useCallback(async (prompt: string): Promise<void> => {
    if (!currentSession) {
      handleError('No active session')
      return
    }

    if (!settings.apiKey) {
      handleError('API key is required')
      return
    }

    try {
      setIsGeneratingImage(true)
      clearError()

      // Generate image
      const imageData = await openaiService.generateImage({
        prompt,
        apiKey: settings.apiKey,
        previousResponseId: currentSession.previousResponseId
      })

      // Save image and get reference ID
      const imageId = storeImage(imageData)

      // Create user message for the image request
      const userMessage: Message = {
        id: generateMessageId(),
        role: 'user',
        content: `Generate an image: ${prompt}`,
        timestamp: new Date()
      }

      // Create assistant message with the generated image
      const assistantMessage: Message = {
        id: generateMessageId(),
        role: 'assistant',
        content: 'I\'ve generated an image for you.',
        timestamp: new Date(),
        images: [imageId]
      }

      // Update session with both messages
      const updatedSession = {
        ...currentSession,
        messages: [...currentSession.messages, userMessage, assistantMessage]
      }

      setCurrentSession(updatedSession)
      setSessions(prev => prev.map(session => 
        session.id === currentSession.id ? updatedSession : session
      ))

    } catch (error) {
      handleError(error instanceof Error ? error.message : 'Failed to generate image')
    } finally {
      setIsGeneratingImage(false)
    }
  }, [currentSession, settings.apiKey, generateMessageId, handleError, clearError])

  return {
    sessions,
    currentSession,
    createNewSession,
    selectSession,
    deleteSession,
    sendMessage,
    generateImage,
    isLoading,
    isGeneratingImage,
    error,
    clearError
  }
}