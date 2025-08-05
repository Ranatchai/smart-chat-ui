# Design Document

## Overview

This design document outlines the architecture for refactoring a monolithic chat application into a modern, modular React/TypeScript/Tailwind CSS application. The design focuses on component separation, proper state management, type safety, and integration with Radix UI components while maintaining all existing functionality including OpenAI API integration, image generation, file attachments, and conversation state management.

## Architecture

### High-Level Architecture

```
src/
├── components/
│   ├── ui/                     # Radix UI wrapper components
│   ├── chat/                   # Chat-specific components
│   ├── layout/                 # Layout components
│   └── common/                 # Shared components
├── hooks/                      # Custom React hooks
├── services/                   # API and external service integrations
├── utils/                      # Utility functions
├── types/                      # TypeScript type definitions
├── lib/                        # Configuration and setup
└── App.tsx                     # Main application component
```

### Component Hierarchy

```
App
├── ChatLayout
    ├── ChatSidebar
    │   ├── NewChatButton
    │   ├── SessionList
    │   │   └── SessionItem
    │   └── SettingsDialog
    │       ├── ApiKeySection
    │       ├── ModelSelector
    │       ├── TemperatureSlider
    │       └── FeatureToggles
    └── ChatMain
        ├── ChatMessages
        │   ├── MessageList
        │   │   └── MessageItem
        │   │       ├── UserMessage
        │   │       ├── AssistantMessage
        │   │       ├── AttachmentDisplay
        │   │       └── ImageDisplay
        │   └── LoadingIndicator
        ├── ChatInput
        │   ├── FileAttachments
        │   ├── MessageTextarea
        │   └── ActionButtons
        └── EmptyState
```

## Components and Interfaces

### Core Data Types

```typescript
// types/chat.ts
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string | MessageContent[]
  timestamp: Date
  attachments?: File[]
  images?: string[]
}

interface MessageContent {
  type: 'input_text' | 'input_image'
  text?: string
  image_url?: string
}

interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  previousResponseId?: string
}

interface AppSettings {
  apiKey: string
  model: string
  temperature: number
  enableWebSearch: boolean
}

interface ModelConfig {
  id: string
  name: string
  description: string
  supportsTemperature: boolean
}
```

### UI Components (Radix UI Integration)

```typescript
// components/ui/button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
}

// components/ui/dialog.tsx
// Wrapper around Radix Dialog with custom styling

// components/ui/input.tsx
// Wrapper around native input with consistent styling

// components/ui/textarea.tsx
// Wrapper around native textarea with auto-resize functionality

// components/ui/switch.tsx
// Wrapper around Radix Switch component

// components/ui/select.tsx
// Wrapper around Radix Select component

// components/ui/badge.tsx
// Wrapper around Radix Badge component
```

### Chat Components

```typescript
// components/chat/ChatSidebar.tsx
interface ChatSidebarProps {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onSessionSelect: (session: ChatSession) => void
  onNewChat: () => void
  onDeleteSession: (sessionId: string) => void
  settings: AppSettings
  onSettingsChange: (settings: Partial<AppSettings>) => void
}

// components/chat/ChatMessages.tsx
interface ChatMessagesProps {
  messages: Message[]
  isLoading: boolean
  isGeneratingImage: boolean
}

// components/chat/ChatInput.tsx
interface ChatInputProps {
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

// components/chat/MessageItem.tsx
interface MessageItemProps {
  message: Message
  onImageDownload: (imageUrl: string, filename: string) => void
}
```

### Custom Hooks

```typescript
// hooks/useChat.ts
interface UseChatReturn {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  createNewSession: () => Promise<void>
  selectSession: (session: ChatSession) => void
  deleteSession: (sessionId: string) => Promise<void>
  sendMessage: (content: string, attachments?: File[]) => Promise<void>
  generateImage: (prompt: string) => Promise<void>
  isLoading: boolean
  isGeneratingImage: boolean
}

// hooks/useSettings.ts
interface UseSettingsReturn {
  settings: AppSettings
  updateSettings: (updates: Partial<AppSettings>) => void
  isApiKeyValid: boolean
  validateApiKey: (key: string) => Promise<boolean>
}

// hooks/useStorage.ts
interface UseStorageReturn {
  saveToStorage: <T>(key: string, data: T) => void
  loadFromStorage: <T>(key: string) => T | null
  clearStorage: (key: string) => void
  handleQuotaExceeded: () => void
}
```

### Services

```typescript
// services/openai.ts
interface OpenAIService {
  sendMessage: (params: SendMessageParams) => Promise<OpenAIResponse>
  generateImage: (prompt: string) => Promise<string>
  createInitialResponse: (title: string) => Promise<string>
  validateApiKey: (apiKey: string) => Promise<boolean>
}

interface SendMessageParams {
  messages: Message[]
  model: string
  temperature?: number
  previousResponseId?: string
  tools?: Tool[]
  apiKey: string
}

// services/storage.ts
interface StorageService {
  saveSessions: (sessions: ChatSession[]) => void
  loadSessions: () => ChatSession[]
  saveImage: (imageData: string) => string
  loadImage: (imageId: string) => string | null
  cleanupImages: () => void
  saveSettings: (settings: AppSettings) => void
  loadSettings: () => AppSettings | null
}
```

### Utilities

```typescript
// utils/file.ts
export const fileToBase64 = (file: File): Promise<string>
export const formatFileSize = (bytes: number): string
export const validateFileType = (file: File, allowedTypes: string[]): boolean

// utils/image.ts
export const downloadImage = (imageUrl: string, filename: string): void
export const generateImageId = (): string
export const isImageReference = (url: string): boolean

// utils/markdown.ts
export const markdownComponents: Components
export const configureMarkdown = (): ReactMarkdownOptions
```

## Data Models

### Message Flow

1. **User Input**: User types message and optionally attaches files
2. **Message Creation**: Create user message with content and attachments
3. **API Call**: Send to OpenAI API with conversation context
4. **Response Processing**: Handle text response and any generated images
5. **State Update**: Update session with new messages and response ID
6. **Storage**: Persist session data and images separately

### Storage Strategy

- **localStorage**: Session metadata, message text, settings
- **sessionStorage**: Full image data (cleared on browser close)
- **Automatic Cleanup**: Remove old images when storage approaches limits
- **Error Handling**: Graceful degradation when storage quota exceeded

### State Management Pattern

```typescript
// Context-based state management
interface ChatContextValue {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  settings: AppSettings
  actions: {
    createSession: () => Promise<void>
    selectSession: (session: ChatSession) => void
    deleteSession: (id: string) => Promise<void>
    sendMessage: (content: string, files?: File[]) => Promise<void>
    updateSettings: (updates: Partial<AppSettings>) => void
  }
}
```

## Error Handling

### Error Boundaries

```typescript
// components/common/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

// Catches and displays component errors gracefully
```

### API Error Handling

```typescript
// services/errorHandler.ts
interface ApiError {
  status: number
  message: string
  code?: string
}

export const handleApiError = (error: unknown): ApiError
export const isQuotaExceededError = (error: unknown): boolean
export const isNetworkError = (error: unknown): boolean
```

### Storage Error Handling

```typescript
// utils/storage.ts
export const handleStorageError = (error: unknown): void
export const cleanupStorageOnQuotaExceeded = (): void
export const getStorageUsage = (): { used: number; available: number }
```

## Testing Strategy

### Component Testing

- **Unit Tests**: Individual component functionality
- **Integration Tests**: Component interaction and data flow
- **Accessibility Tests**: ARIA attributes and keyboard navigation
- **Visual Tests**: Component rendering and styling

### Hook Testing

- **Custom Hook Tests**: State management and side effects
- **API Integration Tests**: Service layer functionality
- **Storage Tests**: localStorage and sessionStorage operations

### End-to-End Testing

- **User Flows**: Complete chat interactions
- **File Upload**: Attachment handling and processing
- **Image Generation**: Full image generation workflow
- **Settings Management**: Configuration persistence

## Performance Considerations

### Optimization Strategies

1. **Component Memoization**: React.memo for expensive components
2. **Virtual Scrolling**: For long message histories
3. **Image Lazy Loading**: Load images as they come into view
4. **Debounced Input**: Prevent excessive API calls during typing
5. **Code Splitting**: Lazy load non-critical components

### Memory Management

1. **Image Cleanup**: Automatic removal of old images from storage
2. **Session Limits**: Limit number of stored sessions
3. **Message Pagination**: Load messages in chunks for large sessions
4. **File Processing**: Stream large file processing

## Accessibility

### WCAG Compliance

1. **Keyboard Navigation**: Full keyboard accessibility
2. **Screen Reader Support**: Proper ARIA labels and descriptions
3. **Color Contrast**: Meet WCAG AA standards
4. **Focus Management**: Proper focus handling in modals and navigation
5. **Alternative Text**: Descriptive alt text for images

### Radix UI Benefits

- Built-in accessibility features
- Keyboard navigation support
- ARIA attributes automatically applied
- Focus management handled by components

## Responsive Design

### Breakpoint Strategy

```css
/* Tailwind CSS breakpoints */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Large desktop */
```

### Layout Adaptations

1. **Mobile**: Collapsible sidebar, full-width chat
2. **Tablet**: Side-by-side layout with adjusted proportions
3. **Desktop**: Full sidebar and chat area
4. **Large Desktop**: Maximum width constraints for readability

## Security Considerations

### API Key Management

- Store API keys in localStorage (client-side only)
- Provide clear warnings about API key security
- Option to clear stored API keys
- No server-side API key storage

### File Upload Security

- Client-side file type validation
- File size limits
- Base64 encoding for API transmission
- No server-side file storage

### Content Security

- Sanitize markdown content
- Validate image URLs
- Prevent XSS in user-generated content
- Secure handling of external links