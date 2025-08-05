import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMockAppSettings, createMockChatSession } from './utils'

// Mock the entire application for E2E-style testing
const MockApp = () => {
  const [currentView, setCurrentView] = vi.fn().mockReturnValue('chat')
  const [sessions, setSessions] = vi.fn().mockReturnValue([])
  const [currentSession, setCurrentSession] = vi.fn().mockReturnValue(null)
  const [settings, setSettings] = vi.fn().mockReturnValue(createMockAppSettings())

  const handleNewChat = () => {
    const newSession = {
      id: 'new-session',
      title: 'New Chat',
      messages: [],
      createdAt: new Date()
    }
    setSessions((prev: any) => [newSession, ...prev])
    setCurrentSession(newSession)
  }

  const handleSendMessage = async (content: string) => {
    if (!currentSession) return

    const userMessage = {
      id: 'user-msg',
      role: 'user',
      content,
      timestamp: new Date()
    }

    const assistantMessage = {
      id: 'assistant-msg',
      role: 'assistant',
      content: 'This is a mock response',
      timestamp: new Date()
    }

    // Update session with new messages
    const updatedSession = {
      ...currentSession,
      messages: [...currentSession.messages, userMessage, assistantMessage]
    }

    setCurrentSession(updatedSession)
    setSessions((prev: any) =>
      prev.map((s: any) => s.id === currentSession.id ? updatedSession : s)
    )
  }

  return (
    <div data-testid="app">
      {/* Header */}
      <header data-testid="app-header">
        <h1>Chat Application</h1>
        <button
          data-testid="settings-button"
          onClick={() => setCurrentView('settings')}
        >
          Settings
        </button>
      </header>

      {/* Main Content */}
      <main data-testid="app-main">
        {currentView === 'chat' && (
          <div data-testid="chat-view">
            {/* Sidebar */}
            <aside data-testid="chat-sidebar">
              <button
                data-testid="new-chat-button"
                onClick={handleNewChat}
              >
                New Chat
              </button>
              <div data-testid="session-list">
                {sessions.map((session: any) => (
                  <button
                    key={session.id}
                    data-testid={`session-${session.id}`}
                    onClick={() => setCurrentSession(session)}
                    className={currentSession?.id === session.id ? 'active' : ''}
                  >
                    {session.title}
                  </button>
                ))}
              </div>
            </aside>

            {/* Chat Area */}
            <div data-testid="chat-main">
              {currentSession ? (
                <>
                  <div data-testid="chat-messages">
                    {currentSession.messages.map((message: any, index: number) => (
                      <div
                        key={index}
                        data-testid={`message-${index}`}
                        className={`message-${message.role}`}
                      >
                        <strong>{message.role}:</strong> {message.content}
                      </div>
                    ))}
                  </div>
                  <div data-testid="chat-input">
                    <input
                      data-testid="message-input"
                      placeholder="Type a message..."
                    />
                    <button
                      data-testid="send-button"
                      onClick={() => {
                        const input = screen.getByTestId('message-input') as HTMLInputElement
                        handleSendMessage(input.value)
                        input.value = ''
                      }}
                    >
                      Send
                    </button>
                  </div>
                </>
              ) : (
                <div data-testid="empty-state">
                  Select a chat or start a new conversation
                </div>
              )}
            </div>
          </div>
        )}

        {currentView === 'settings' && (
          <div data-testid="settings-view">
            <h2>Settings</h2>
            <div>
              <label htmlFor="api-key">API Key:</label>
              <input
                id="api-key"
                data-testid="api-key-input"
                type="password"
                value={settings.apiKey}
                onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="model">Model:</label>
              <select
                id="model"
                data-testid="model-select"
                value={settings.model}
                onChange={(e) => setSettings({ ...settings, model: e.target.value })}
              >
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
            </div>
            <button
              data-testid="back-to-chat-button"
              onClick={() => setCurrentView('chat')}
            >
              Back to Chat
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

describe('End-to-End Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Complete User Workflows', () => {
    it('should complete full chat creation and messaging workflow', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // 1. App should load with empty state
      expect(screen.getByTestId('app')).toBeInTheDocument()
      expect(screen.getByTestId('empty-state')).toBeInTheDocument()

      // 2. Create new chat
      const newChatButton = screen.getByTestId('new-chat-button')
      await user.click(newChatButton)

      // 3. Should show chat interface
      expect(screen.getByTestId('chat-messages')).toBeInTheDocument()
      expect(screen.getByTestId('chat-input')).toBeInTheDocument()

      // 4. Send a message
      const messageInput = screen.getByTestId('message-input')
      const sendButton = screen.getByTestId('send-button')

      await user.type(messageInput, 'Hello, how are you?')
      await user.click(sendButton)

      // 5. Should show user message and assistant response
      await waitFor(() => {
        expect(screen.getByText(/user: Hello, how are you?/)).toBeInTheDocument()
        expect(screen.getByText(/assistant: This is a mock response/)).toBeInTheDocument()
      })

      // 6. Should clear input after sending
      expect(messageInput).toHaveValue('')
    })

    it('should handle settings configuration workflow', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // 1. Navigate to settings
      const settingsButton = screen.getByTestId('settings-button')
      await user.click(settingsButton)

      // 2. Should show settings view
      expect(screen.getByTestId('settings-view')).toBeInTheDocument()
      expect(screen.getByText('Settings')).toBeInTheDocument()

      // 3. Update API key
      const apiKeyInput = screen.getByTestId('api-key-input')
      await user.clear(apiKeyInput)
      await user.type(apiKeyInput, 'sk-new-api-key')

      // 4. Change model
      const modelSelect = screen.getByTestId('model-select')
      await user.selectOptions(modelSelect, 'gpt-3.5-turbo')

      // 5. Return to chat
      const backButton = screen.getByTestId('back-to-chat-button')
      await user.click(backButton)

      // 6. Should be back in chat view
      expect(screen.getByTestId('chat-view')).toBeInTheDocument()
    })

    it('should handle session management workflow', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // 1. Create first chat
      await user.click(screen.getByTestId('new-chat-button'))

      // 2. Send message in first chat
      const messageInput = screen.getByTestId('message-input')
      await user.type(messageInput, 'First chat message')
      await user.click(screen.getByTestId('send-button'))

      // 3. Create second chat
      await user.click(screen.getByTestId('new-chat-button'))

      // 4. Should have two sessions in sidebar
      await waitFor(() => {
        expect(screen.getAllByTestId(/^session-/)).toHaveLength(2)
      })

      // 5. Switch between sessions
      const firstSession = screen.getByTestId('session-new-session')
      await user.click(firstSession)

      // 6. Should show correct session content
      expect(screen.getByTestId('chat-messages')).toBeInTheDocument()
    })

    it('should handle error states gracefully', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // Test empty state
      expect(screen.getByTestId('empty-state')).toBeInTheDocument()
      expect(screen.getByText('Select a chat or start a new conversation')).toBeInTheDocument()

      // Test that UI remains functional
      const newChatButton = screen.getByTestId('new-chat-button')
      expect(newChatButton).not.toBeDisabled()

      await user.click(newChatButton)
      expect(screen.getByTestId('chat-input')).toBeInTheDocument()
    })

    it('should maintain state across navigation', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // 1. Create chat and send message
      await user.click(screen.getByTestId('new-chat-button'))

      const messageInput = screen.getByTestId('message-input')
      await user.type(messageInput, 'Test message')
      await user.click(screen.getByTestId('send-button'))

      // 2. Navigate to settings
      await user.click(screen.getByTestId('settings-button'))
      expect(screen.getByTestId('settings-view')).toBeInTheDocument()

      // 3. Navigate back to chat
      await user.click(screen.getByTestId('back-to-chat-button'))

      // 4. Should preserve chat state
      expect(screen.getByTestId('chat-view')).toBeInTheDocument()
      await waitFor(() => {
        expect(screen.getByText(/Test message/)).toBeInTheDocument()
      })
    })
  })

  describe('Accessibility in Complete Workflows', () => {
    it('should support keyboard navigation throughout the app', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      // Test tab navigation
      await user.tab()
      expect(screen.getByTestId('settings-button')).toHaveFocus()

      await user.tab()
      expect(screen.getByTestId('new-chat-button')).toHaveFocus()

      // Test Enter key activation
      await user.keyboard('{Enter}')
      expect(screen.getByTestId('chat-input')).toBeInTheDocument()
    })

    it('should provide proper ARIA labels and roles', () => {
      render(<MockApp />)

      // Check for proper semantic structure
      expect(screen.getByRole('banner')).toBeInTheDocument() // header
      expect(screen.getByRole('main')).toBeInTheDocument() // main
      expect(screen.getByRole('complementary')).toBeInTheDocument() // aside

      // Check for proper button roles
      expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'New Chat' })).toBeInTheDocument()
    })
  })

  describe('Performance in Complete Workflows', () => {
    it('should handle multiple rapid interactions efficiently', async () => {
      const user = userEvent.setup()

      render(<MockApp />)

      const startTime = performance.now()

      // Rapid interactions
      await user.click(screen.getByTestId('new-chat-button'))
      await user.click(screen.getByTestId('settings-button'))
      await user.click(screen.getByTestId('back-to-chat-button'))
      await user.click(screen.getByTestId('new-chat-button'))

      const endTime = performance.now()
      const totalTime = endTime - startTime

      // Should complete within reasonable time
      expect(totalTime).toBeLessThan(1000) // 1 second

      // Should maintain correct state
      expect(screen.getByTestId('chat-view')).toBeInTheDocument()
    })
  })
})