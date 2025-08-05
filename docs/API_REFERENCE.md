# API Reference

## Table of Contents
- [OpenAI Service](#openai-service)
- [Storage Service](#storage-service)
- [Utility Functions](#utility-functions)
- [Custom Hooks](#custom-hooks)
- [Type Definitions](#type-definitions)
- [Error Handling](#error-handling)

## OpenAI Service

### OpenAIService Class

The main service class for interacting with OpenAI's API.

#### Methods

##### `sendMessage(params: SendMessageParams): Promise<OpenAIResponse>`

Sends a message to OpenAI API with conversation state management.

**Parameters:**
- `params.messages` - Array of messages in the conversation
- `params.model` - OpenAI model to use (e.g., 'gpt-4o', 'gpt-4o-mini')
- `params.temperature` - Response creativity (0.0-1.0)
- `params.previousResponseId` - Previous response ID for conversation continuity
- `params.tools` - Array of tools to enable (e.g., web search, image generation)
- `params.apiKey` - OpenAI API key

**Returns:** Promise resolving to OpenAI response object

**Example:**
```typescript
const response = await openaiService.sendMessage({
  messages: [
    { role: 'user', content: [{ type: 'input_text', text: 'Hello!' }] }
  ],
  model: 'gpt-4o',
  temperature: 0.7,
  apiKey: 'your-api-key'
})
```

##### `sendMessageWithFallback(params: SendMessageParams): Promise<OpenAIResponse>`

Sends a message with automatic fallback when conversation state fails.

**Parameters:** Same as `sendMessage`

**Returns:** Promise resolving to OpenAI response object

**Behavior:**
- First attempts to use conversation state with `previousResponseId`
- Falls back to regular API call if conversation state fails
- Provides better reliability for ongoing conversations

##### `generateImage(params: GenerateImageParams): Promise<string>`

Generates an image using OpenAI's image generation tool.

**Parameters:**
- `params.prompt` - Text description of the image to generate
- `params.apiKey` - OpenAI API key
- `params.previousResponseId` - Optional previous response ID

**Returns:** Promise resolving to base64 image data

**Example:**
```typescript
const imageData = await openaiService.generateImage({
  prompt: 'A serene mountain landscape at sunset',
  apiKey: 'your-api-key'
})
```

##### `createInitialResponse(params: CreateInitialResponseParams): Promise<string>`

Creates an initial OpenAI response to establish conversation state.

**Parameters:**
- `params.title` - Title for the conversation
- `params.apiKey` - OpenAI API key

**Returns:** Promise resolving to response ID for conversation state

##### `validateApiKey(apiKey: string): Promise<boolean>`

Validates an OpenAI API key by making a test request.

**Parameters:**
- `apiKey` - API key to validate

**Returns:** Promise resolving to boolean indicating validity

## Storage Service

### StorageService Class

Comprehensive service for managing localStorage and sessionStorage operations.

#### Methods

##### `setItem(key: string, value: any): StorageOperationResult`

Safely stores an item in localStorage with quota handling.

**Parameters:**
- `key` - Storage key
- `value` - Value to store (automatically JSON stringified)

**Returns:** Operation result object with success status and error details

##### `getItem<T>(key: string): T | null`

Retrieves and parses an item from localStorage.

**Parameters:**
- `key` - Storage key

**Returns:** Parsed value or null if not found

##### `saveSessions(sessions: ChatSession[]): StorageOperationResult`

Saves chat sessions with advanced optimization.

**Features:**
- Automatic session limiting
- Message history truncation
- Progressive reduction on quota exceeded
- Content compression

##### `loadSessions(): ChatSession[]`

Loads chat sessions with proper type conversion.

**Returns:** Array of chat sessions with Date objects properly restored

##### `saveImage(imageData: string): string`

Saves an image to sessionStorage with automatic cleanup.

**Parameters:**
- `imageData` - Base64 image data

**Returns:** Image reference ID for retrieval

##### `cleanupSessionStorage(): void`

Advanced cleanup of sessionStorage with size-based optimization.

**Features:**
- Removes old images based on timestamp
- Manages total storage size
- Keeps most recent and important images

##### `getStorageUsage(): StorageQuotaInfo`

Gets detailed storage usage information.

**Returns:** Object with used, available, total, and percentage values

##### `handleQuotaExceeded(): StorageOperationResult`

Handles quota exceeded errors by performing comprehensive cleanup.

**Returns:** Result of cleanup operations

## Utility Functions

### File Utilities (`src/utils/file.ts`)

#### `fileToBase64(file: File): Promise<string>`

Converts a File object to base64 string for API transmission.

**Parameters:**
- `file` - File object to convert

**Returns:** Promise resolving to base64 string

**Throws:** Error if file reading fails

#### `formatFileSize(bytes: number): string`

Formats file size in bytes to human-readable format.

**Parameters:**
- `bytes` - File size in bytes

**Returns:** Formatted string (e.g., "1.5 MB", "256 KB")

#### `validateFileType(file: File, allowedTypes: string[]): boolean`

Validates file MIME type against allowed types.

**Parameters:**
- `file` - File to validate
- `allowedTypes` - Array of allowed MIME types (supports wildcards)

**Returns:** Boolean indicating if file type is allowed

**Example:**
```typescript
const isValid = validateFileType(file, ['image/*', 'application/pdf'])
```

### Image Utilities (`src/utils/image.ts`)

#### `downloadImage(imageUrl: string, filename: string): void`

Downloads an image from URL or storage reference.

**Parameters:**
- `imageUrl` - Image URL or reference ID
- `filename` - Desired filename for download

#### `storeImage(imageData: string): string`

Stores image in sessionStorage with automatic cleanup.

**Parameters:**
- `imageData` - Base64 image data or data URL

**Returns:** Image reference ID

#### `generateImageId(): string`

Generates unique image reference ID.

**Returns:** Unique ID in format `img_{timestamp}_{random}`

#### `isImageReference(url: string): boolean`

Checks if string is an image reference ID.

**Parameters:**
- `url` - String to validate

**Returns:** Boolean indicating if it's a reference ID

## Custom Hooks

### useChat Hook

#### `useChat(options: UseChatOptions): UseChatReturn`

Comprehensive chat state management hook.

**Parameters:**
- `options.settings` - Application settings
- `options.onSessionsChange` - Optional callback for session changes
- `options.onError` - Optional error handler

**Returns:** Object with state and action functions

**State Properties:**
- `sessions` - Array of chat sessions
- `currentSession` - Currently selected session
- `isLoading` - Loading state for messages
- `isGeneratingImage` - Image generation state
- `error` - Current error message

**Action Functions:**
- `createNewSession()` - Creates new chat session
- `selectSession(session)` - Selects a session
- `deleteSession(id)` - Deletes a session
- `sendMessage(content, files?)` - Sends a message
- `generateImage(prompt)` - Generates an image
- `clearError()` - Clears error state

### useSettings Hook

#### `useSettings(): UseSettingsReturn`

Application settings management hook.

**Returns:** Object with settings state and update functions

**Properties:**
- `settings` - Current settings object
- `updateSettings(updates)` - Updates settings
- `isApiKeyValid` - API key validation state
- `validateApiKey()` - Validates current API key
- `clearApiKey()` - Removes stored API key

### useStorage Hook

#### `useStorage(): UseStorageReturn`

Storage operations management hook.

**Returns:** Object with storage utility functions

**Functions:**
- `saveToStorage(key, data)` - Saves data to localStorage
- `loadFromStorage(key)` - Loads data from localStorage
- `clearStorage(key)` - Removes data from localStorage
- `handleQuotaExceeded()` - Handles storage quota issues

## Type Definitions

### Core Types

#### `ChatSession`
```typescript
interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  previousResponseId?: string
}
```

#### `Message`
```typescript
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string | MessageContent[]
  timestamp: Date
  attachments?: File[]
  images?: string[]
}
```

#### `MessageContent`
```typescript
interface MessageContent {
  type: 'input_text' | 'input_image'
  text?: string
  image_url?: string
}
```

#### `AppSettings`
```typescript
interface AppSettings {
  apiKey: string
  model: string
  temperature: number
  enableWebSearch: boolean
}
```

### API Types

#### `OpenAIMessage`
```typescript
interface OpenAIMessage {
  role: 'user' | 'assistant' | 'system'
  content: MessageContent[]
}
```

#### `OpenAIResponse`
```typescript
interface OpenAIResponse {
  id: string
  output?: Array<{
    content: string
    result?: string
  }>
}
```

#### `SendMessageParams`
```typescript
interface SendMessageParams {
  messages: OpenAIMessage[]
  model: string
  temperature?: number
  previousResponseId?: string
  tools?: OpenAITool[]
  apiKey: string
}
```

### Storage Types

#### `StorageOperationResult`
```typescript
interface StorageOperationResult {
  success: boolean
  error?: string
  quotaExceeded?: boolean
}
```

#### `StorageQuotaInfo`
```typescript
interface StorageQuotaInfo {
  used: number
  available: number
  total: number
  percentage: number
}
```

## Error Handling

### API Errors

#### `ApiError`
```typescript
interface ApiError {
  status: number
  message: string
  code?: string
}
```

**Common Error Codes:**
- `UNAUTHORIZED` (401) - Invalid API key
- `FORBIDDEN` (403) - Access denied
- `NOT_FOUND` (404) - Resource not found
- `RATE_LIMITED` (429) - Rate limit exceeded
- `INTERNAL_ERROR` (500) - Server error

### Storage Errors

**Quota Exceeded Handling:**
```typescript
try {
  const result = storageService.setItem('key', data)
  if (!result.success && result.quotaExceeded) {
    // Handle quota exceeded
    await storageService.handleQuotaExceeded()
  }
} catch (error) {
  // Handle other storage errors
}
```

### Error Recovery Strategies

1. **API Failures:**
   - Retry with exponential backoff
   - Fallback to different model
   - Graceful degradation

2. **Storage Failures:**
   - Automatic cleanup
   - Progressive data reduction
   - User notification

3. **Network Issues:**
   - Connection retry
   - Offline mode indication
   - Request queuing

### Best Practices

1. **Always handle async operations:**
   ```typescript
   try {
     const result = await apiCall()
     // Handle success
   } catch (error) {
     // Handle error
   }
   ```

2. **Check operation results:**
   ```typescript
   const result = storageService.setItem(key, value)
   if (!result.success) {
     console.error('Storage failed:', result.error)
   }
   ```

3. **Provide user feedback:**
   ```typescript
   if (error) {
     showErrorMessage(error.message)
   }
   ```

4. **Implement fallbacks:**
   ```typescript
   const data = loadFromStorage(key) || getDefaultData()
   ```

---

*Last updated: January 2025*
*Version: 1.0.0*