/**
 * @fileoverview Chat Application - OpenAI Integration
 *
 * This file implements a comprehensive chat application with OpenAI API integration,
 * featuring conversation state management, image generation, file attachments, and
 * efficient storage handling to prevent quota exceeded errors.
 *
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */
import { Bot, Download, Image, Key, MessageSquare, Paperclip, Plus, Send, Settings, Trash2, User } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/text-area'
import { cn } from '@/lib/utils'

/**
 * @interface Message
 * @description Represents a single message in a chat conversation
 *
 * @property {string} id - Unique identifier for the message
 * @property {'user' | 'assistant'} role - Role of the message sender
 * @property {string | Array} content - Message content (text or structured content with images)
 * @property {Date} timestamp - When the message was created
 * @property {File[]} [attachments] - Optional file attachments
 * @property {string[]} [images] - Optional generated images (URLs or references)
 */
interface Message {
  id: string
  role: 'user' | 'assistant'
  content:
  | string
  | Array<{
    type: 'input_text' | 'input_image'
    text?: string
    image_url?: string
  }>
  timestamp: Date
  attachments?: File[]
  images?: string[]
}

/**
 * @interface ChatSession
 * @description Represents a chat session with conversation state management
 *
 * @property {string} id - Unique identifier for the session
 * @property {string} title - Display title for the session
 * @property {Message[]} messages - Array of messages in the session
 * @property {Date} createdAt - When the session was created
 * @property {string} [previousResponseId] - OpenAI response ID for conversation continuity
 */
interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  previousResponseId?: string // OpenAI previous response ID for conversation state
}

/**
 * @component ChatPage
 * @description Main chat application component with OpenAI integration
 *
 * Features:
 * - OpenAI API integration with conversation state management
 * - Image generation using OpenAI's image_generation tool
 * - File attachment support with base64 encoding
 * - Efficient storage handling (localStorage + sessionStorage)
 * - Web search integration
 * - Multiple model support with temperature control
 * - Session management with persistence
 *
 * Storage Strategy:
 * - localStorage: Session metadata, message text, image references
 * - sessionStorage: Full image data (cleared when browser closes)
 * - Automatic cleanup to prevent quota exceeded errors
 *
 * @returns {JSX.Element} The chat application UI
 */
const ChatPage = () => {
  // State Management
  const [apiKey, setApiKey] = useState('')
  const [isApiKeyValid, setIsApiKeyValid] = useState(false)
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null)
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [model, setModel] = useState('gpt-4.1')
  const [temperature, setTemperature] = useState(0.7)
  const [showSettings, setShowSettings] = useState(false)
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [enableWebSearch, setEnableWebSearch] = useState(true)

  // Refs for DOM manipulation
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  /**
   * @constant models
   * @description Available OpenAI models with their configurations
   *
   * Each model object contains:
   * - id: Model identifier for API calls
   * - name: Display name
   * - description: Model capabilities and characteristics
   * - supportsTemperature: Whether the model supports temperature parameter
   */
  const models = [
    {
      id: 'gpt-4.1',
      name: 'GPT-4.1',
      description: 'Flagship model with 1M context, optimized for instruction following and coding',
      supportsTemperature: true,
    },
    {
      id: 'gpt-4.1-mini',
      name: 'GPT-4.1 Mini',
      description: 'Competitive with GPT-4o at lower cost and latency',
      supportsTemperature: true,
    },
    {
      id: 'o3-pro',
      name: 'o3 Pro',
      description: 'Advanced reasoning model with reinforcement learning, requires BYOK',
      supportsTemperature: false,
    },
    {
      id: 'o3',
      name: 'o3',
      description: 'Well-rounded model excelling in math, science, coding, and visual reasoning',
      supportsTemperature: false,
    },
    {
      id: 'o4-mini',
      name: 'o4 Mini',
      description: 'Compact reasoning model optimized for fast, cost-efficient performance',
      supportsTemperature: false,
    },
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      description: 'Latest model with text and image inputs, 50% more cost-effective',
      supportsTemperature: true,
    },
    {
      id: 'gpt-4o-mini',
      name: 'GPT-4o Mini',
      description: 'Most advanced small model, 60% cheaper than GPT-3.5 Turbo',
      supportsTemperature: true,
    },
    {
      id: 'gpt-4-turbo',
      name: 'GPT-4 Turbo',
      description: 'Latest GPT-4 with vision capabilities',
      supportsTemperature: true,
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      description: 'Fastest model, optimized for chat tasks',
      supportsTemperature: true,
    },
  ]

  /**
   * @function createInitialResponse
   * @description Creates an initial OpenAI response to establish conversation state
   *
   * This function is called when a new session is created to establish
   * a conversation context with OpenAI. The returned response ID is used
   * for subsequent API calls to maintain conversation continuity.
   *
   * @param {string} title - The title of the conversation
   * @returns {Promise<string>} The OpenAI response ID for conversation state
   * @throws {Error} When API call fails or response is invalid
   *
   * @example
   * const responseId = await createInitialResponse("My Chat Session")
   */
  const createInitialResponse = async (title: string): Promise<string> => {
    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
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
        throw new Error(`Failed to create initial response: ${response.status}`)
      }

      const data = await response.json()
      return data.id
    } catch (error) {
      console.error('Error creating initial response:', error)
      throw error
    }
  }

  useEffect(() => {
    // Load API key from localStorage
    const savedApiKey = localStorage.getItem('openai-api-key')
    if (savedApiKey) {
      setApiKey(savedApiKey)
      setIsApiKeyValid(true)
    }

    // Load sessions from localStorage
    const savedSessions = localStorage.getItem('chat-sessions')
    if (savedSessions) {
      const parsedSessions = JSON.parse(savedSessions)
      // Convert timestamp strings back to Date objects
      const sessionsWithDates = parsedSessions.map(
        (session: { createdAt: string; messages: { timestamp: string }[] }) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          messages: session.messages.map((message: { timestamp: string }) => ({
            ...message,
            timestamp: new Date(message.timestamp),
            // Clear images that were stored separately to avoid localStorage quota issues
            images: undefined,
          })),
        }),
      )
      setSessions(sessionsWithDates)
    }
  }, [])

  // Sync sessions with OpenAI responses when API key is available
  useEffect(() => {
    const syncWithOpenAI = async () => {
      if (!apiKey || !isApiKeyValid) return

      // For now, we'll skip syncing since we need to track response IDs
      // This can be enhanced later to sync with stored response IDs
      console.log('Skipping sync - using local session management with previous_response_id')
    }

    syncWithOpenAI()
  }, [apiKey, isApiKeyValid])

  useEffect(() => {
    // Save sessions to localStorage (excluding large image data)
    const sessionsForStorage = sessions.map((session) => ({
      ...session,
      messages: session.messages.map((message) => ({
        ...message,
        // Don't store large base64 image data in localStorage
        images: message.images ? message.images.map(() => 'stored-separately') : undefined,
      })),
    }))

    try {
      localStorage.setItem('chat-sessions', JSON.stringify(sessionsForStorage))
    } catch (error) {
      console.warn('Failed to save sessions to localStorage:', error)
      // If localStorage is full, try to clear old sessions
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        // Keep only the most recent 5 sessions
        const recentSessions = sessionsForStorage.slice(0, 5)
        try {
          localStorage.setItem('chat-sessions', JSON.stringify(recentSessions))
        } catch (retryError) {
          console.error('Failed to save even reduced sessions:', retryError)
        }
      }
    }
  }, [sessions])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentSession?.messages])

  /**
   * @function createNewSession
   * @description Creates a new chat session and sets it as current
   *
   * Initializes a fresh chat session with empty messages and no
   * previous response ID to ensure a clean conversation start.
   *
   * @returns {Promise<void>}
   *
   * @example
   * await createNewSession()
   */
  const createNewSession = async () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      previousResponseId: undefined, // Clear previous_response_id for new chat
    }
    setSessions((prev) => [newSession, ...prev])
    setCurrentSession(newSession)
  }

  const deleteSession = async (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    if (currentSession?.id === sessionId) {
      setCurrentSession(null)
    }
  }

  const updateSessionTitle = async (sessionId: string, title: string) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, title } : s)))
  }

  const handleFileAttach = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setAttachedFiles((prev) => [...prev, ...files])
    event.target.value = '' // Reset input
  }

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  /**
   * @function generateImage
   * @description Generates an image using OpenAI's image_generation tool
   *
   * Uses OpenAI's responses API with the image_generation tool to create
   * images based on text prompts. The generated image is stored in
   * sessionStorage to avoid localStorage quota issues.
   *
   * @param {string} prompt - The text prompt for image generation
   * @returns {Promise<string>} Image reference ID or data URL
   * @throws {Error} When API call fails or no image data is returned
   *
   * @example
   * const imageRef = await generateImage("A beautiful sunset over mountains")
   */
  const generateImage = async (prompt: string) => {
    if (!apiKey) return

    setIsGeneratingImage(true)
    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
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
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('Image generation response:', data)

      // Extract image data from the response
      let imageData: string | undefined
      if (data.output && data.output.length > 0) {
        const output = data.output[0]
        if (output.result) {
          // The image data is in output.result as base64
          imageData = output.result
        }
      }

      if (!imageData) {
        throw new Error('No image data found in response')
      }

      // Convert base64 to data URL for display
      const fullImageUrl = `data:image/png;base64,${imageData}`

      // Store image separately to avoid localStorage quota issues
      const imageId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      try {
        // Store image in sessionStorage which has more space
        sessionStorage.setItem(imageId, fullImageUrl)
        // Return the reference instead of the full data URL
        cleanupSessionStorage()
        return imageId
      } catch (error) {
        console.warn('Failed to store image in sessionStorage:', error)
        // Return the data URL if sessionStorage fails
        return fullImageUrl
      }
    } catch (error) {
      console.error('Error generating image:', error)
      throw error
    } finally {
      setIsGeneratingImage(false)
    }
  }

  /**
   * @function sendMessage
   * @description Sends a message to OpenAI and handles the response
   *
   * This is the core function for chat interaction. It:
   * - Creates initial response if needed
   * - Handles file attachments with base64 encoding
   * - Optimizes API calls using previous_response_id when available
   * - Processes text and image responses
   * - Updates conversation state
   * - Handles image generation through tools
   *
   * Storage Strategy:
   * - Uses previous_response_id to send only latest message when possible
   * - Stores images in sessionStorage to avoid localStorage quota issues
   * - Implements automatic cleanup to prevent storage bloat
   *
   * @returns {Promise<void>}
   * @throws {Error} When API call fails or response processing fails
   *
   * @example
   * await sendMessage()
   */
  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentSession) return

    // If session doesn't have a previous response ID and we have an API key, create initial response
    let sessionToUse = currentSession
    if (!currentSession.previousResponseId && apiKey) {
      try {
        const responseId = await createInitialResponse(currentSession.title)
        sessionToUse = {
          ...currentSession,
          previousResponseId: responseId,
        }
        setCurrentSession(sessionToUse)
        setSessions((prev) => prev.map((s) => (s.id === currentSession.id ? sessionToUse : s)))
      } catch (error) {
        console.error('Error creating initial response:', error)
        // Continue with local session
      }
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
      attachments: attachedFiles.length > 0 ? [...attachedFiles] : undefined,
    }

    // Update session with user message
    const updatedSession = {
      ...sessionToUse,
      messages: [...sessionToUse.messages, userMessage],
    }

    if (sessionToUse.messages.length === 0) {
      // Update title based on first message
      updateSessionTitle(sessionToUse.id, inputMessage.slice(0, 50) + (inputMessage.length > 50 ? '...' : ''))
    }

    setCurrentSession(updatedSession)
    setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? updatedSession : s)))
    setInputMessage('')
    setAttachedFiles([])
    setIsLoading(true)

    try {
      // Prepare messages for API call
      let messages: Array<{
        role: string
        content:
        | string
        | Array<{
          type: 'input_text' | 'input_image'
          text?: string
          image_url?: string
        }>
      }>

      // When using previous_response_id, only send the latest message
      if (sessionToUse.previousResponseId && apiKey) {
        // Handle file attachments if present
        if (attachedFiles.length > 0) {
          // Convert files to base64 and create content array
          const contentArray: Array<{
            type: 'input_text' | 'input_image'
            text?: string
            image_url?: string
          }> = [
              {
                type: 'input_text',
                text: inputMessage,
              },
            ]

          // Process each attached file
          for (const file of attachedFiles) {
            try {
              const base64 = await fileToBase64(file)

              // Determine file type and add to content array
              if (file.type.startsWith('image/')) {
                contentArray.push({
                  type: 'input_image',
                  image_url: `data:${file.type};base64,${base64}`,
                })
              } else {
                // For non-image files, add as text with file info
                contentArray.push({
                  type: 'input_text',
                  text: `[Attached file: ${file.name} (${formatFileSize(file.size)})]`,
                })
              }
            } catch (error) {
              console.error('Error processing file:', file.name, error)
              contentArray.push({
                type: 'input_text',
                text: `[Error processing file: ${file.name}]`,
              })
            }
          }

          messages = [
            {
              role: 'user',
              content: contentArray,
            },
          ]
        } else {
          // Only send the latest message
          messages = [
            {
              role: 'user',
              content: inputMessage,
            },
          ]
        }
      } else {
        // Send all messages when not using previous_response_id
        messages = [
          ...updatedSession.messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        ]

        // Handle file attachments if present
        if (attachedFiles.length > 0) {
          // Convert files to base64 and create content array
          const contentArray: Array<{
            type: 'input_text' | 'input_image'
            text?: string
            image_url?: string
          }> = [
              {
                type: 'input_text',
                text: inputMessage,
              },
            ]

          // Process each attached file
          for (const file of attachedFiles) {
            try {
              const base64 = await fileToBase64(file)

              // Determine file type and add to content array
              if (file.type.startsWith('image/')) {
                contentArray.push({
                  type: 'input_image',
                  image_url: `data:${file.type};base64,${base64}`,
                })
              } else {
                // For non-image files, add as text with file info
                contentArray.push({
                  type: 'input_text',
                  text: `[Attached file: ${file.name} (${formatFileSize(file.size)})]`,
                })
              }
            } catch (error) {
              console.error('Error processing file:', file.name, error)
              contentArray.push({
                type: 'input_text',
                text: `[Error processing file: ${file.name}]`,
              })
            }
          }

          // Update the last message to include the content array
          messages[messages.length - 1] = {
            role: 'user',
            content: contentArray,
          }
        }
      }

      const selectedModel = models.find((m) => m.id === model)
      const requestBody: {
        model: string
        input: Array<{
          role: string
          content:
          | string
          | Array<{
            type: 'input_text' | 'input_image'
            text?: string
            image_url?: string
          }>
        }>
        tools?: Array<{ type: string; moderation?: string }>
        tool_choice?: string
        temperature?: number
      } = {
        model,
        input: messages,
        tools: [...(enableWebSearch ? [{ type: 'web_search' }] : []), { type: 'image_generation', moderation: 'low' }],
        tool_choice: 'auto',
      }

      // Only include temperature if the model supports it
      if (selectedModel?.supportsTemperature) {
        requestBody.temperature = temperature
      }

      // Use responses API with previous_response_id if available
      let response
      if (sessionToUse.previousResponseId && apiKey) {
        try {
          // Use responses API with previous_response_id for conversation state
          response = await fetch('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              input: messages,
              previous_response_id: sessionToUse.previousResponseId,
              store: true,
              tools: [
                ...(enableWebSearch ? [{ type: 'web_search' }] : []),
                { type: 'image_generation', moderation: 'low' },
              ],
              tool_choice: 'auto',
              ...(selectedModel?.supportsTemperature && { temperature }),
            }),
          })
        } catch (responseError) {
          console.error('Responses API error, falling back to regular responses API:', responseError)
          // Fallback to regular responses API without previous_response_id
          response = await fetch('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              ...requestBody,
              store: true,
            }),
          })
        }
      } else {
        // Use regular responses API
        response = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(requestBody),
        })
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('API Response:', data) // Debug log

      // Handle the response
      let assistantContent = ''
      const generatedImages: string[] = []

      console.log('Full API response:', data) // Debug log

      if (data.output && data.output.length > 0) {
        const output = data.output[0]
        console.log('Output object:', output) // Debug log

        // Handle text content
        if (output.content && output.content.length > 0) {
          for (const contentItem of output.content) {
            if (contentItem.text) {
              assistantContent += contentItem.text
            }
          }
        }

        // Handle image generation result
        if (output.result) {
          // The image data is in output.result as base64
          const imageUrl = `data:image/png;base64,${output.result}`
          generatedImages.push(imageUrl)
          console.log('Generated image URL:', imageUrl) // Debug log

          // Store image separately to avoid localStorage quota issues
          const imageId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          try {
            // Store image in sessionStorage which has more space
            sessionStorage.setItem(imageId, imageUrl)
            // Replace the data URL with a reference
            generatedImages[generatedImages.length - 1] = imageId
            // Clean up old images to prevent quota issues
            cleanupSessionStorage()
          } catch (error) {
            console.warn('Failed to store image in sessionStorage:', error)
            // Keep the data URL if sessionStorage fails
          }
        } else {
          console.log('No result found in output') // Debug log
        }
      } else {
        console.log('No output found in response') // Debug log
      }

      console.log('Final generatedImages array:', generatedImages) // Debug log

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
        images: generatedImages.length > 0 ? generatedImages : undefined,
      }

      // Update session with the latest response ID for conversation state
      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, assistantMessage],
        previousResponseId: data.id, // Store the latest response ID
      }

      setCurrentSession(finalSession)
      setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? finalSession : s)))
    } catch (error) {
      console.error('Error sending message:', error)
      // Add error message to chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, there was an error processing your request. Please check your API key and try again.',
        timestamp: new Date(),
      }

      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, errorMessage],
      }

      setCurrentSession(finalSession)
      setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? finalSession : s)))
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * @function handleImageGeneration
   * @description Handles image generation from user input
   *
   * Similar to sendMessage but specifically for image generation.
   * Creates a user message with the image generation prompt and
   * processes the response to display the generated image.
   *
   * @returns {Promise<void>}
   * @throws {Error} When image generation fails
   *
   * @example
   * await handleImageGeneration()
   */
  const handleImageGeneration = async () => {
    if (!inputMessage.trim() || !currentSession) return

    // If session doesn't have a previous response ID and we have an API key, create initial response
    let sessionToUse = currentSession
    if (!currentSession.previousResponseId && apiKey) {
      try {
        const responseId = await createInitialResponse(currentSession.title)
        sessionToUse = {
          ...currentSession,
          previousResponseId: responseId,
        }
        setCurrentSession(sessionToUse)
        setSessions((prev) => prev.map((s) => (s.id === currentSession.id ? sessionToUse : s)))
      } catch (error) {
        console.error('Error creating initial response:', error)
        // Continue with local session
      }
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `Generate an image: ${inputMessage}`,
      timestamp: new Date(),
    }

    const updatedSession = {
      ...sessionToUse,
      messages: [...sessionToUse.messages, userMessage],
    }

    setCurrentSession(updatedSession)
    setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? updatedSession : s)))
    setInputMessage('')
    setIsGeneratingImage(true)

    try {
      let imageUrl: string | undefined
      let responseId: string | undefined

      // Use responses API with previous_response_id if available
      if (sessionToUse.previousResponseId && apiKey) {
        try {
          // Use responses API with previous_response_id for image generation
          // Only send the latest message since previous_response_id handles context
          const response = await fetch('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o',
              input: [
                {
                  role: 'user',
                  content: `Generate an image: ${inputMessage}`,
                },
              ],
              tools: [
                {
                  type: 'image_generation',
                  moderation: 'low',
                },
              ],
              tool_choice: 'auto',
              previous_response_id: sessionToUse.previousResponseId,
              store: true,
            }),
          })

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }

          const data = await response.json()
          console.log('Responses API image generation response:', data)
          responseId = data.id // Store the response ID

          // Extract image data from the response
          console.log('Image generation response:', data) // Debug log
          if (data.output && data.output.length > 0) {
            const output = data.output[0]
            console.log('Image output object:', output) // Debug log
            if (output.result) {
              // The image data is in output.result as base64
              const imageData = output.result
              const fullImageUrl = `data:image/png;base64,${imageData}`
              console.log('Generated image URL:', fullImageUrl) // Debug log

              // Store image separately to avoid localStorage quota issues
              const imageId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
              try {
                // Store image in sessionStorage which has more space
                sessionStorage.setItem(imageId, fullImageUrl)
                // Use the reference instead of the full data URL
                imageUrl = imageId
                // Clean up old images to prevent quota issues
                cleanupSessionStorage()
              } catch (error) {
                console.warn('Failed to store image in sessionStorage:', error)
                // Keep the data URL if sessionStorage fails
                imageUrl = fullImageUrl
              }
            } else {
              console.log('No result found in image output') // Debug log
            }
          } else {
            console.log('No output found in image response') // Debug log
          }
        } catch (responseError) {
          console.error('Responses API error, falling back to regular responses API:', responseError)
          // Fallback to regular responses API without previous_response_id
          imageUrl = await generateImage(inputMessage)
        }
      } else {
        // Use regular responses API
        imageUrl = await generateImage(inputMessage)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Here's your generated image based on: "${inputMessage}"`,
        timestamp: new Date(),
        images: imageUrl ? [imageUrl] : [],
      }

      // Update session with the latest response ID for conversation state
      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, assistantMessage],
        previousResponseId: responseId, // Store the latest response ID if available
      }

      setCurrentSession(finalSession)
      setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? finalSession : s)))
    } catch (error) {
      console.error('Error generating image:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, there was an error generating the image. Please check your API key and try again.',
        timestamp: new Date(),
      }

      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, errorMessage],
      }

      setCurrentSession(finalSession)
      setSessions((prev) => prev.map((s) => (s.id === sessionToUse.id ? finalSession : s)))
    } finally {
      setIsGeneratingImage(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const saveApiKey = () => {
    localStorage.setItem('openai-api-key', apiKey)
    setIsApiKeyValid(true)
    setShowSettings(false)
  }

  const clearApiKey = () => {
    localStorage.removeItem('openai-api-key')
    setApiKey('')
    setIsApiKeyValid(false)
  }

  const migrateLocalSessions = async () => {
    if (!apiKey || !isApiKeyValid) return

    const localSessions = sessions.filter((s) => !s.previousResponseId)
    if (localSessions.length === 0) {
      alert('No local sessions to migrate.')
      return
    }

    try {
      for (const session of localSessions) {
        // Create initial response in OpenAI
        const responseId = await createInitialResponse(session.title)

        // Update session with previous response ID
        setSessions((prev) => prev.map((s) => (s.id === session.id ? { ...s, previousResponseId: responseId } : s)))
      }
      alert(`Successfully migrated ${localSessions.length} local sessions to use OpenAI response state.`)
    } catch (error) {
      console.error('Error migrating sessions:', error)
      alert('Failed to migrate sessions. Please try again.')
    }
  }

  const downloadImage = (imageUrl: string, filename: string) => {
    // Handle both data URLs and image references
    let actualImageUrl = imageUrl
    if (imageUrl.startsWith('img_')) {
      const storedImage = sessionStorage.getItem(imageUrl)
      if (storedImage) {
        actualImageUrl = storedImage
      }
    }

    const link = document.createElement('a')
    link.href = actualImageUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  /**
   * @function cleanupSessionStorage
   * @description Cleans up old images from sessionStorage to prevent quota issues
   *
   * Monitors the number of stored images and removes old ones when
   * the count exceeds 50. Images are sorted by timestamp to keep
   * the most recent ones.
   *
   * @returns {void}
   *
   * @example
   * cleanupSessionStorage()
   */
  const cleanupSessionStorage = () => {
    // Clean up old images from sessionStorage to prevent quota issues
    const keys = Object.keys(sessionStorage)
    const imageKeys = keys.filter((key) => key.startsWith('img_'))

    if (imageKeys.length > 50) {
      // Keep only 50 most recent images
      // Sort by timestamp (newest first) and remove old ones
      const sortedKeys = imageKeys.sort((a, b) => {
        const timestampA = parseInt(a.split('_')[1] || '0')
        const timestampB = parseInt(b.split('_')[1] || '0')
        return timestampB - timestampA
      })

      // Remove old images
      sortedKeys.slice(50).forEach((key) => {
        sessionStorage.removeItem(key)
      })
    }
  }

  /**
   * @function formatFileSize
   * @description Formats file size in bytes to human-readable format
   *
   * Converts bytes to appropriate units (Bytes, KB, MB, GB) with
   * proper decimal formatting.
   *
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size string
   *
   * @example
   * formatFileSize(1024) // "1 KB"
   * formatFileSize(1048576) // "1 MB"
   */
  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0 || isNaN(bytes)) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  /**
   * @function fileToBase64
   * @description Converts a File object to base64 string
   *
   * Uses FileReader API to read file as data URL and extracts
   * the base64 portion for API transmission.
   *
   * @param {File} file - The file to convert
   * @returns {Promise<string>} Base64 string representation of the file
   * @throws {Error} When file reading fails
   *
   * @example
   * const base64 = await fileToBase64(fileInput.files[0])
   */
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = result.split(',')[1]
        if (base64) {
          resolve(base64)
        } else {
          reject(new Error('Failed to convert file to base64'))
        }
      }
      reader.onerror = (error) => reject(error)
    })
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <Button onClick={createNewSession} className="w-full" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors group',
                currentSession?.id === session.id && 'bg-blue-50 border border-blue-200',
              )}
              onClick={() => setCurrentSession(session)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{session.title}</p>
                <p className="text-xs text-gray-500">{session.messages.length} messages</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  deleteSession(session.id)
                }}
                className="opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200">
          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Chat Settings</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="api-key">OpenAI API Key</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="api-key"
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-..."
                    />
                    <Button onClick={saveApiKey} size="sm">
                      Save
                    </Button>
                  </div>
                  {isApiKeyValid && (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        <Key className="w-3 h-3 mr-1" />
                        API Key Saved
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={clearApiKey}>
                        Clear
                      </Button>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="model">Model</Label>
                  <select
                    id="model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-300 rounded-md"
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} - {m.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="temperature">Temperature: {temperature}</Label>
                  <input
                    id="temperature"
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full mt-1"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Focused</span>
                    <span>Creative</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="web-search" checked={enableWebSearch} onCheckedChange={setEnableWebSearch} />
                  <Label htmlFor="web-search">Enable Web Search</Label>
                </div>

                {isApiKeyValid && (
                  <div>
                    <Label>OpenAI Conversation State</Label>
                    <div className="mt-2 space-y-2">
                      <Button onClick={migrateLocalSessions} variant="outline" size="sm" className="w-full">
                        Migrate Local Sessions to OpenAI
                      </Button>
                      <p className="text-xs text-gray-500">
                        Convert existing local sessions to use OpenAI's conversation state management.
                      </p>
                      <p className="text-xs text-amber-600">
                        Note: Conversation state API may have CORS restrictions. The app will automatically fall back to
                        local storage if needed.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {!currentSession ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-600 mb-2">Welcome to Chat</h2>
              <p className="text-gray-500 mb-4">Start a new conversation or select an existing chat</p>
              <Button onClick={createNewSession}>
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {currentSession.messages.map((message) => (
                <div
                  key={message.id}
                  className={cn('flex gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn('flex gap-3 max-w-3xl', message.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                        message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700',
                      )}
                    >
                      {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={cn(
                        'rounded-lg px-4 py-2 max-w-2xl',
                        message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200',
                      )}
                    >
                      <div className="whitespace-pre-wrap">
                        {typeof message.content === 'string' ? (
                          message.role === 'assistant' ? (
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                // Custom components for better styling
                                h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-base font-bold mb-2">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-sm font-bold mb-1">{children}</h3>,
                                p: ({ children }) => <p className="mb-2">{children}</p>,
                                ul: ({ children }) => <ul className="list-disc list-inside mb-2">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal list-inside mb-2">{children}</ol>,
                                li: ({ children }) => <li className="mb-1">{children}</li>,
                                code: ({ children }) => (
                                  <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono">
                                    {children}
                                  </code>
                                ),
                                pre: ({ children }) => (
                                  <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded mb-2 overflow-x-auto">
                                    {children}
                                  </pre>
                                ),
                                blockquote: ({ children }) => (
                                  <blockquote className="border-l-4 border-gray-300 pl-4 italic mb-2">
                                    {children}
                                  </blockquote>
                                ),
                                strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                                em: ({ children }) => <em className="italic">{children}</em>,
                                a: ({ href, children }) => (
                                  <a
                                    href={href}
                                    className="text-blue-600 hover:underline"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {children}
                                  </a>
                                ),
                                table: ({ children }) => (
                                  <div className="overflow-x-auto mb-2">
                                    <table className="min-w-full border border-gray-300">{children}</table>
                                  </div>
                                ),
                                th: ({ children }) => (
                                  <th className="border border-gray-300 px-3 py-2 bg-gray-100 font-bold">{children}</th>
                                ),
                                td: ({ children }) => <td className="border border-gray-300 px-3 py-2">{children}</td>,
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          ) : (
                            message.content
                          )
                        ) : (
                          message.content.map((item, index) => (
                            <div key={index}>
                              {item.type === 'input_text' && item.text}
                              {item.type === 'input_image' && item.image_url && (
                                <img
                                  src={item.image_url}
                                  alt="Attached image"
                                  className="max-w-full h-auto rounded mt-2"
                                  style={{ maxHeight: '200px' }}
                                />
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {/* Display attachments */}
                      {message.attachments && message.attachments.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {message.attachments.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs">
                              <Paperclip className="w-3 h-3" />
                              <span className="truncate">{file.name || 'Unknown file'}</span>
                              <span className="text-gray-500">({formatFileSize(file.size || 0)})</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Display generated images */}
                      {message.images && message.images.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {message.images.map((imageRef, index) => {
                            // Handle both data URLs and image references
                            let imageUrl = imageRef
                            if (imageRef.startsWith('img_')) {
                              // This is a reference to an image stored in sessionStorage
                              const storedImage = sessionStorage.getItem(imageRef)
                              if (storedImage) {
                                imageUrl = storedImage
                              } else {
                                // If image not found in sessionStorage, show placeholder
                                return (
                                  <div key={index} className="relative group">
                                    <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                                      <span className="text-gray-500">Image not available</span>
                                    </div>
                                  </div>
                                )
                              }
                            }

                            return (
                              <div key={index} className="relative group">
                                <img
                                  src={imageUrl}
                                  alt="Generated image"
                                  className="rounded-lg max-w-full h-auto"
                                  style={{ maxHeight: '300px' }}
                                />
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => downloadImage(imageUrl, `generated-image-${Date.now()}.png`)}
                                >
                                  <Download className="w-3 h-3" />
                                </Button>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <div className={cn('text-xs mt-1', message.role === 'user' ? 'text-blue-100' : 'text-gray-500')}>
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-gray-700" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.1s' }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.2s' }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}

              {isGeneratingImage && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-gray-700" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                    <div className="flex items-center gap-2">
                      <Image className="w-4 h-4" />
                      <span>Generating image...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-4">
              {/* File attachments display */}
              {attachedFiles.length > 0 && (
                <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium mb-2">Attached files:</div>
                  <div className="space-y-1">
                    {attachedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-3 h-3" />
                          <span className="truncate">{file.name || 'Unknown file'}</span>
                          <span className="text-gray-500">({formatFileSize(file.size || 0)})</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileAttach}
                  className="hidden"
                  accept="*/*"
                />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isApiKeyValid || isLoading}
                >
                  <Paperclip className="w-4 h-4" />
                </Button>

                <Textarea
                  ref={textareaRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 resize-none"
                  rows={1}
                  disabled={!isApiKeyValid || isLoading}
                />

                <Button onClick={sendMessage} disabled={!inputMessage.trim() || !isApiKeyValid || isLoading} size="sm">
                  <Send className="w-4 h-4" />
                </Button>

                <Button
                  onClick={handleImageGeneration}
                  disabled={!inputMessage.trim() || !isApiKeyValid || isLoading || isGeneratingImage}
                  size="sm"
                  variant="outline"
                >
                  <Image className="w-4 h-4" />
                </Button>
              </div>

              {!isApiKeyValid && (
                <div className="mt-2 text-sm text-red-600">
                  Please set your OpenAI API key in settings to start chatting.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default ChatPage
