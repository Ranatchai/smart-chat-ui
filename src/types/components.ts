/**
 * @fileoverview Component prop interfaces
 * 
 * This file contains TypeScript interfaces for component props
 * used throughout the chat application.
 */

import type { ChatSession, Message } from './chat'
import type { AppSettings, ModelConfig } from './settings'

/**
 * @interface ButtonProps
 * @description Props for the Button component
 * 
 * @property {'default' | 'outline' | 'ghost' | 'destructive'} [variant] - Button style variant
 * @property {'sm' | 'md' | 'lg'} [size] - Button size
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
}

/**
 * @interface ChatSidebarProps
 * @description Props for the ChatSidebar component
 */
export interface ChatSidebarProps {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onSessionSelect: (session: ChatSession) => void
  onNewChat: () => void
  onDeleteSession: (sessionId: string) => void
  settings: AppSettings
  onSettingsChange: (settings: Partial<AppSettings>) => void
}

/**
 * @interface ChatMessagesProps
 * @description Props for the ChatMessages component
 */
export interface ChatMessagesProps {
  messages: Message[]
  isLoading: boolean
  isGeneratingImage: boolean
}

/**
 * @interface ChatInputProps
 * @description Props for the ChatInput component
 */
export interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onImageGenerate: () => void
  attachedFiles: File[]
  onFileAttach: (files: File[]) => void
  onFileRemove: (index: number) => void
  disabled: boolean
  isLoading: boolean
}

/**
 * @interface MessageItemProps
 * @description Props for the MessageItem component
 */
export interface MessageItemProps {
  message: Message
  onImageDownload: (imageUrl: string, filename: string) => void
}

/**
 * @interface SettingsDialogProps
 * @description Props for the SettingsDialog component
 */
export interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: AppSettings
  onSettingsChange: (settings: Partial<AppSettings>) => void
  models: ModelConfig[]
  isApiKeyValid: boolean
  onValidateApiKey: (key: string) => Promise<boolean>
}

/**
 * @interface SessionListProps
 * @description Props for the SessionList component
 */
export interface SessionListProps {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onSessionSelect: (session: ChatSession) => void
  onDeleteSession: (sessionId: string) => void
}

/**
 * @interface SessionItemProps
 * @description Props for individual session items
 */
export interface SessionItemProps {
  session: ChatSession
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
}

/**
 * @interface FileAttachmentsProps
 * @description Props for the FileAttachments component
 */
export interface FileAttachmentsProps {
  files: File[]
  onRemove: (index: number) => void
}

/**
 * @interface ImageDisplayProps
 * @description Props for the ImageDisplay component
 */
export interface ImageDisplayProps {
  imageUrl: string
  alt?: string
  onDownload?: (imageUrl: string, filename: string) => void
}

/**
 * @interface LoadingIndicatorProps
 * @description Props for loading indicators
 */
export interface LoadingIndicatorProps {
  isLoading: boolean
  message?: string
  type?: 'spinner' | 'dots' | 'pulse'
}

/**
 * @interface EmptyStateProps
 * @description Props for empty state components
 */
export interface EmptyStateProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}