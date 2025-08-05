/**
 * @fileoverview useKeyboardNavigation Hook
 * 
 * Custom hook for handling keyboard navigation throughout the application.
 * Provides keyboard shortcuts and navigation support for desktop users.
 */

import { useEffect, useCallback } from 'react'

interface KeyboardNavigationOptions {
  onNewChat?: () => void
  onToggleSidebar?: () => void
  onFocusInput?: () => void
  onSendMessage?: () => void
  onEscape?: () => void
  onSelectPreviousSession?: () => void
  onSelectNextSession?: () => void
  enabled?: boolean
}

/**
 * @hook useKeyboardNavigation
 * @description Provides keyboard navigation and shortcuts for the chat application
 */
export const useKeyboardNavigation = ({
  onNewChat,
  onToggleSidebar,
  onFocusInput,
  onSendMessage,
  onEscape,
  onSelectPreviousSession,
  onSelectNextSession,
  enabled = true
}: KeyboardNavigationOptions) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return

    // Don't handle shortcuts when user is typing in an input/textarea
    const target = event.target as HTMLElement
    const isInputElement = target.tagName === 'INPUT' || 
                          target.tagName === 'TEXTAREA' || 
                          target.contentEditable === 'true'

    // Handle global shortcuts (work even in input fields)
    if (event.key === 'Escape' && onEscape) {
      event.preventDefault()
      onEscape()
      return
    }

    // Handle shortcuts that should work in input fields
    if (isInputElement) {
      // Ctrl/Cmd + Enter to send message
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && onSendMessage) {
        event.preventDefault()
        onSendMessage()
        return
      }
      
      // Don't handle other shortcuts when in input fields
      return
    }

    // Handle shortcuts that only work outside input fields
    const isModifierPressed = event.ctrlKey || event.metaKey

    if (isModifierPressed) {
      switch (event.key) {
        case 'n':
          event.preventDefault()
          onNewChat?.()
          break
        case 'b':
          event.preventDefault()
          onToggleSidebar?.()
          break
        case '/':
          event.preventDefault()
          onFocusInput?.()
          break
      }
    } else {
      // Non-modifier shortcuts
      switch (event.key) {
        case 'ArrowUp':
          if (event.shiftKey) {
            event.preventDefault()
            onSelectPreviousSession?.()
          }
          break
        case 'ArrowDown':
          if (event.shiftKey) {
            event.preventDefault()
            onSelectNextSession?.()
          }
          break
        case '/':
          event.preventDefault()
          onFocusInput?.()
          break
      }
    }
  }, [
    enabled,
    onNewChat,
    onToggleSidebar,
    onFocusInput,
    onSendMessage,
    onEscape,
    onSelectPreviousSession,
    onSelectNextSession
  ])

  useEffect(() => {
    if (!enabled) return

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, enabled])

  return {
    // Utility functions for manual keyboard handling
    isModifierKey: (event: KeyboardEvent) => event.ctrlKey || event.metaKey,
    isInputElement: (element: HTMLElement) => 
      element.tagName === 'INPUT' || 
      element.tagName === 'TEXTAREA' || 
      element.contentEditable === 'true'
  }
}

/**
 * @hook useKeyboardShortcuts
 * @description Simplified hook for basic keyboard shortcuts
 */
export const useKeyboardShortcuts = (shortcuts: Record<string, () => void>) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const isInputElement = target.tagName === 'INPUT' || 
                            target.tagName === 'TEXTAREA' || 
                            target.contentEditable === 'true'

      if (isInputElement) return

      const key = event.key.toLowerCase()
      const modifierKey = event.ctrlKey || event.metaKey ? 'ctrl+' : ''
      const shiftKey = event.shiftKey ? 'shift+' : ''
      const altKey = event.altKey ? 'alt+' : ''
      
      const shortcutKey = `${modifierKey}${shiftKey}${altKey}${key}`
      
      if (shortcuts[shortcutKey]) {
        event.preventDefault()
        shortcuts[shortcutKey]()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts])
}

/**
 * @hook useFocusManagement
 * @description Hook for managing focus in the application
 */
export const useFocusManagement = () => {
  const focusElement = useCallback((selector: string) => {
    const element = document.querySelector(selector) as HTMLElement
    if (element) {
      element.focus()
    }
  }, [])

  const focusInput = useCallback(() => {
    focusElement('textarea[placeholder*="message"], input[placeholder*="message"]')
  }, [focusElement])

  const focusFirstButton = useCallback(() => {
    focusElement('button:not([disabled])')
  }, [focusElement])

  const trapFocus = useCallback((containerSelector: string) => {
    const container = document.querySelector(containerSelector) as HTMLElement
    if (!container) return

    const focusableElements = container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }

    container.addEventListener('keydown', handleTabKey)
    return () => container.removeEventListener('keydown', handleTabKey)
  }, [])

  return {
    focusElement,
    focusInput,
    focusFirstButton,
    trapFocus
  }
}