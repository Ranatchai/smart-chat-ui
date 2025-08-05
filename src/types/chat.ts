/**
 * @fileoverview Chat-related type definitions
 * 
 * This file contains TypeScript interfaces and types for chat functionality,
 * including messages, sessions, and content structures.
 */

/**
 * @interface MessageContent
 * @description Represents structured content within a message (text or image)
 * 
 * @property {'input_text' | 'input_image'} type - Type of content
 * @property {string} [text] - Text content (for input_text type)
 * @property {string} [image_url] - Image URL (for input_image type)
 */
export interface MessageContent {
  type: 'input_text' | 'input_image'
  text?: string
  image_url?: string
}

/**
 * @interface Message
 * @description Represents a single message in a chat conversation
 *
 * @property {string} id - Unique identifier for the message
 * @property {'user' | 'assistant'} role - Role of the message sender
 * @property {string | MessageContent[]} content - Message content (text or structured content with images)
 * @property {Date} timestamp - When the message was created
 * @property {File[]} [attachments] - Optional file attachments
 * @property {string[]} [images] - Optional generated images (URLs or references)
 */
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string | MessageContent[]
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
export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  previousResponseId?: string
}