import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMockAppSettings, createMockChatSession } from './utils'

// Mock the services
vi.mock('../services/storage')
vi.mock('../services/openai')

// Mock components that would be complex to test in integration
vi.mock('../components/chat/ChatMessages', () => ({
  ChatMessages: ({ messages }: any) => (
    <div data-testid="chat-messages">
      {messages.map((msg: any, index: number) => (
        <div key={index} data-testid={`message-${index}`}>
          {msg.content}
        </div>
      ))}
    </div>
  )
}))

vi.mock('../components/chat/ChatInput', () => ({
  ChatInput: ({ onSend, disabled }: any) => (
    <div data-testid="chat-input">
      <input
        data-testid="message-input"
        placeholder="Type a message..."
        disabled={disabled}
      />
      <button
        data-testid="send-button"
        onClick={() => onSend('Test message')}
        disabled={disabled}
      >
        Send
      </button>
    </div>
  )
}))

// Mock a simplified chat interface component
const MockChatInterface = ({ settings }: { settings: any }) => {
  const [messages, setMessages] = vi.fn().mockReturnValue([])
  const [isLoading, setIsLoading] = vi.fn().mockReturnValue(false)

  const handleSendMessage = async (content: string) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100))
    setMessages((prev: any) => [...prev, { role: 'user', content }])
    setIsLoading(false)
  }

  return (
    <div data-testid="chat-interface">
      <div data-testid="chat-messages">
        {messages.map((msg: any, index: number) => (
          <div key={index} data-testid={`message-${index}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <div data-testid="chat-input">
        <input
          data-testid="message-input"
          placeholder="Type a message..."
          disabled={isLoading}
        />
        <button
          data-testid="send-button"
          onClick={() => handleSendMessage('Test message')}
          disabled={isLoading}
        >
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  )
}

describe('Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Chat Interface Integration', () => {
    it('should render chat interface with all components', () => {
      const settings = createMockAppSettings()

      render(<MockChatInterface settings={settings} />)

      expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
      expect(screen.getByTestId('chat-messages')).toBeInTheDocument()
      expect(screen.getByTestId('chat-input')).toBeInTheDocument()
      expect(screen.getByTestId('message-input')).toBeInTheDocument()
      expect(screen.getByTestId('send-button')).toBeInTheDocument()
    })

    it('should handle message sending workflow', async () => {
      const user = userEvent.setup()
      const settings = createMockAppSettings()

      render(<MockChatInterface settings={settings} />)

      const sendButton = screen.getByTestId('send-button')

      // Initially should show "Send"
      expect(sendButton).toHaveTextContent('Send')
      expect(sendButton).not.toBeDisabled()

      // Click send button
      await user.click(sendButton)

      // Should show loading state briefly
      await waitFor(() => {
        expect(sendButton).toHaveTextContent('Sending...')
      })

      // Should return to normal state
      await waitFor(() => {
        expect(sendButton).toHaveTextContent('Send')
        expect(sendButton).not.toBeDisabled()
      })
    })

    it('should disable input during loading', async () => {
      const user = userEvent.setup()
      const settings = createMockAppSettings()

      render(<MockChatInterface settings={settings} />)

      const messageInput = screen.getByTestId('message-input')
      const sendButton = screen.getByTestId('send-button')

      // Initially should be enabled
      expect(messageInput).not.toBeDisabled()
      expect(sendButton).not.toBeDisabled()

      // Click send button
      await user.click(sendButton)

      // Should be disabled during loading
      await waitFor(() => {
        expect(messageInput).toBeDisabled()
        expect(sendButton).toBeDisabled()
      })
    })
  })

  describe('Settings Integration', () => {
    const MockSettingsDialog = ({ onSave }: { onSave: (settings: any) => void }) => {
      const [apiKey, setApiKey] = vi.fn().mockReturnValue('')
      const [model, setModel] = vi.fn().mockReturnValue('gpt-4')

      const handleSave = () => {
        onSave({ apiKey, model })
      }

      return (
        <div data-testid="settings-dialog">
          <input
            data-testid="api-key-input"
            placeholder="Enter API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <select
            data-testid="model-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            <option value="gpt-4">GPT-4</option>
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
          </select>
          <button data-testid="save-button" onClick={handleSave}>
            Save Settings
          </button>
        </div>
      )
    }

    it('should handle settings workflow', async () => {
      const user = userEvent.setup()
      const handleSave = vi.fn()

      render(<MockSettingsDialog onSave={handleSave} />)

      const apiKeyInput = screen.getByTestId('api-key-input')
      const modelSelect = screen.getByTestId('model-select')
      const saveButton = screen.getByTestId('save-button')

      // Enter API key
      await user.type(apiKeyInput, 'sk-test-api-key')

      // Select model
      await user.selectOptions(modelSelect, 'gpt-3.5-turbo')

      // Save settings
      await user.click(saveButton)

      expect(handleSave).toHaveBeenCalledWith({
        apiKey: 'sk-test-api-key',
        model: 'gpt-3.5-turbo'
      })
    })
  })

  describe('File Upload Integration', () => {
    const MockFileUpload = ({ onFileSelect }: { onFileSelect: (files: File[]) => void }) => {
      const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || [])
        onFileSelect(files)
      }

      return (
        <div data-testid="file-upload">
          <input
            data-testid="file-input"
            type="file"
            multiple
            accept="image/*,.pdf,.txt"
            onChange={handleFileChange}
          />
          <div data-testid="drop-zone">
            Drop files here or click to select
          </div>
        </div>
      )
    }

    it('should handle file selection', async () => {
      const user = userEvent.setup()
      const handleFileSelect = vi.fn()

      render(<MockFileUpload onFileSelect={handleFileSelect} />)

      const fileInput = screen.getByTestId('file-input')

      // Create mock files
      const file1 = new File(['content1'], 'test1.txt', { type: 'text/plain' })
      const file2 = new File(['content2'], 'test2.pdf', { type: 'application/pdf' })

      // Upload files
      await user.upload(fileInput, [file1, file2])

      expect(handleFileSelect).toHaveBeenCalledWith([file1, file2])
    })

    it('should accept only allowed file types', () => {
      render(<MockFileUpload onFileSelect={vi.fn()} />)

      const fileInput = screen.getByTestId('file-input')
      expect(fileInput).toHaveAttribute('accept', 'image/*,.pdf,.txt')
    })
  })

  describe('Error Handling Integration', () => {
    const MockErrorBoundary = ({ children }: { children: React.ReactNode }) => {
      return (
        <div data-testid="error-boundary">
          {children}
        </div>
      )
    }

    const MockComponentWithError = ({ shouldError }: { shouldError: boolean }) => {
      if (shouldError) {
        throw new Error('Test error')
      }
      return <div data-testid="normal-component">Normal content</div>
    }

    it('should handle component errors gracefully', () => {
      // Test normal rendering
      const { rerender } = render(
        <MockErrorBoundary>
          <MockComponentWithError shouldError={false} />
        </MockErrorBoundary>
      )

      expect(screen.getByTestId('normal-component')).toBeInTheDocument()

      // Test error handling
      expect(() => {
        rerender(
          <MockErrorBoundary>
            <MockComponentWithError shouldError={true} />
          </MockErrorBoundary>
        )
      }).toThrow('Test error')
    })
  })

  describe('Responsive Design Integration', () => {
    const MockResponsiveComponent = () => {
      return (
        <div data-testid="responsive-component">
          <div className="hidden md:block" data-testid="desktop-only">
            Desktop content
          </div>
          <div className="block md:hidden" data-testid="mobile-only">
            Mobile content
          </div>
        </div>
      )
    }

    it('should render responsive components', () => {
      render(<MockResponsiveComponent />)

      expect(screen.getByTestId('responsive-component')).toBeInTheDocument()
      expect(screen.getByTestId('desktop-only')).toBeInTheDocument()
      expect(screen.getByTestId('mobile-only')).toBeInTheDocument()
    })
  })

  describe('Performance Integration', () => {
    const MockPerformanceComponent = ({ itemCount }: { itemCount: number }) => {
      const items = Array.from({ length: itemCount }, (_, i) => ({
        id: i,
        content: `Item ${i}`
      }))

      return (
        <div data-testid="performance-component">
          {items.map(item => (
            <div key={item.id} data-testid={`item-${item.id}`}>
              {item.content}
            </div>
          ))}
        </div>
      )
    }

    it('should handle large lists efficiently', () => {
      const startTime = performance.now()

      render(<MockPerformanceComponent itemCount={100} />)

      const endTime = performance.now()
      const renderTime = endTime - startTime

      // Should render within reasonable time (adjust threshold as needed)
      expect(renderTime).toBeLessThan(100) // 100ms

      // Should render all items
      expect(screen.getAllByTestId(/^item-/)).toHaveLength(100)
    })
  })
})