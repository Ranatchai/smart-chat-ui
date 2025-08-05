/**
 * @fileoverview Chat Context
 * 
 * React Context for global chat state management.
 * Provides centralized state for sessions, settings, and chat operations.
 */

import React, { createContext, useContext, useCallback, useState } from 'react'
import type { ChatSession, AppSettings, ModelConfig } from '@/types'

interface ChatContextValue {
  // Session state
  sessions: ChatSession[]
  currentSession: ChatSession | null
  isLoading: boolean
  isGeneratingImage: boolean

  // Settings state
  settings: AppSettings
  models: ModelConfig[]
  isApiKeyValid: boolean

  // Input state
  inputMessage: string
  attachedFiles: File[]

  // Actions
  actions: {
    // Session actions
    createSession: () => Promise<void>
    selectSession: (session: ChatSession) => void
    deleteSession: (id: string) => Promise<void>
    sendMessage: (content: string, files?: File[]) => Promise<void>
    generateImage: (prompt: string) => Promise<void>

    // Settings actions
    updateSettings: (updates: Partial<AppSettings>) => void
    validateApiKey: () => Promise<void>
    clearApiKey: () => void

    // Input actions
    setInputMessage: (message: string) => void
    attachFiles: (files: File[]) => void
    removeFile: (index: number) => void
    clearInput: () => void
  }
}

const ChatContext = createContext<ChatContextValue | null>(null)

interface ChatProviderProps {
  children: React.ReactNode
  initialSettings?: Partial<AppSettings>
}

/**
 * @component ChatProvider
 * @description Provides global chat state and actions to the application
 */
export const ChatProvider: React.FC<ChatProviderProps> = ({
  children,
  initialSettings = {}
}) => {
  // Basic state for now - will be replaced with proper hooks later
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [inputMessage, setInputMessage] = useState('')
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])

  // Settings state
  const [settings, setSettings] = useState<AppSettings>({
    apiKey: initialSettings.apiKey || '',
    model: initialSettings.model || 'gpt-4o-mini',
    temperature: initialSettings.temperature || 0.7,
    enableWebSearch: initialSettings.enableWebSearch || false
  })
  const [isApiKeyValid, setIsApiKeyValid] = useState(false)

  // Available models
  const models: ModelConfig[] = [
    {
      id: 'gpt-4o-mini',
      name: 'GPT-4o Mini',
      description: 'Fast and efficient model for most tasks',
      supportsTemperature: true
    },
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      description: 'Most capable model with multimodal support',
      supportsTemperature: true
    },
    {
      id: 'gpt-4-turbo',
      name: 'GPT-4 Turbo',
      description: 'High-performance model with latest training data',
      supportsTemperature: true
    }
  ]

  // Actions
  const actions = {
    // Session actions
    createSession: useCallback(async () => {
      const newSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: `Chat ${sessions.length + 1}`,
        messages: [],
        createdAt: new Date()
      }
      setSessions(prev => [newSession, ...prev])
      setCurrentSession(newSession)
      setInputMessage('')
      setAttachedFiles([])
    }, [sessions.length]),

    selectSession: useCallback((session: ChatSession) => {
      setCurrentSession(session)
      setInputMessage('')
      setAttachedFiles([])
    }, []),

    deleteSession: useCallback(async (id: string) => {
      setSessions(prev => prev.filter(s => s.id !== id))
      if (currentSession?.id === id) {
        setCurrentSession(null)
      }
    }, [currentSession]),

    sendMessage: useCallback(async (content: string, files?: File[]) => {
      if (!content.trim() && (!files || files.length === 0)) return

      setIsLoading(true)
      // Mock implementation for now
      setTimeout(() => {
        setInputMessage('')
        setAttachedFiles([])
        setIsLoading(false)
      }, 1000)
    }, []),

    generateImage: useCallback(async (prompt: string) => {
      if (!prompt.trim()) return

      setIsGeneratingImage(true)
      // Mock implementation for now
      setTimeout(() => {
        setInputMessage('')
        setIsGeneratingImage(false)
      }, 2000)
    }, []),

    // Settings actions
    updateSettings: useCallback((updates: Partial<AppSettings>) => {
      setSettings(prev => ({ ...prev, ...updates }))
    }, []),

    validateApiKey: useCallback(async () => {
      setIsApiKeyValid(settings.apiKey.startsWith('sk-'))
    }, [settings.apiKey]),

    clearApiKey: useCallback(() => {
      setSettings(prev => ({ ...prev, apiKey: '' }))
      setIsApiKeyValid(false)
    }, []),

    // Input actions
    setInputMessage: useCallback((message: string) => {
      setInputMessage(message)
    }, []),

    attachFiles: useCallback((files: File[]) => {
      setAttachedFiles(prev => [...prev, ...files])
    }, []),

    removeFile: useCallback((index: number) => {
      setAttachedFiles(prev => prev.filter((_, i) => i !== index))
    }, []),

    clearInput: useCallback(() => {
      setInputMessage('')
      setAttachedFiles([])
    }, [])
  }

  const contextValue: ChatContextValue = {
    // State
    sessions,
    currentSession,
    isLoading,
    isGeneratingImage,
    settings,
    models,
    isApiKeyValid,
    inputMessage,
    attachedFiles,

    // Actions
    actions
  }

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  )
}

/**
 * @hook useChatContext
 * @description Hook to access chat context
 */
export const useChatContext = (): ChatContextValue => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider')
  }
  return context
}

/**
 * @hook useChatActions
 * @description Hook to access only chat actions (for performance)
 */
export const useChatActions = () => {
  const { actions } = useChatContext()
  return actions
}

/**
 * @hook useChatState
 * @description Hook to access only chat state (for performance)
 */
export const useChatState = () => {
  const { actions, ...state } = useChatContext()
  return state
}