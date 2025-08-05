/**
 * @fileoverview PrintButton Component
 * 
 * Component for printing chat conversations with proper formatting
 * and cross-device compatibility.
 */

import React, { useCallback } from 'react'
import { Printer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { ChatSession } from '@/types'

interface PrintButtonProps {
  session?: ChatSession | null
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

/**
 * @component PrintButton
 * @description Button component for printing chat conversations
 */
export const PrintButton: React.FC<PrintButtonProps> = ({
  session,
  className,
  variant = 'outline',
  size = 'sm'
}) => {
  const handlePrint = useCallback(() => {
    if (!session) {
      console.warn('No session available for printing')
      return
    }

    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600')
    if (!printWindow) {
      console.error('Failed to open print window')
      return
    }

    // Generate HTML content for printing
    const printContent = generatePrintHTML(session)

    printWindow.document.write(printContent)
    printWindow.document.close()

    // Wait for content to load, then print
    printWindow.onload = () => {
      printWindow.focus()
      printWindow.print()
      printWindow.close()
    }
  }, [session])

  const isDisabled = !session || session.messages.length === 0

  return (
    <Button
      onClick={handlePrint}
      disabled={isDisabled}
      variant={variant}
      size={size}
      className={cn('touch-manipulation', className)}
      title={isDisabled ? 'No messages to print' : 'Print conversation'}
    >
      <Printer className="w-4 h-4" />
      <span className="sr-only sm:not-sr-only sm:ml-2 hidden sm:inline">
        Print
      </span>
    </Button>
  )
}

/**
 * @function generatePrintHTML
 * @description Generates HTML content optimized for printing
 */
const generatePrintHTML = (session: ChatSession): string => {
  const formatTimestamp = (date: Date) => {
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatMessageContent = (content: any): string => {
    if (typeof content === 'string') {
      // Convert markdown-like formatting to HTML
      return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>')
    } else if (Array.isArray(content)) {
      return content.map(item => {
        if (item.type === 'input_text' && item.text) {
          return `<p>${item.text}</p>`
        } else if (item.type === 'input_image' && item.image_url) {
          return `<img src="${item.image_url}" alt="Attached image" class="message-image" />`
        }
        return ''
      }).join('')
    }
    return String(content)
  }

  const messagesHTML = session.messages.map(message => {
    const roleClass = message.role === 'user' ? 'user-message' : 'assistant-message'
    const roleLabel = message.role === 'user' ? 'You' : 'Assistant'

    let attachmentsHTML = ''
    if (message.attachments && message.attachments.length > 0) {
      attachmentsHTML = message.attachments.map(file =>
        `<div class="message-attachment">📎 ${file.name} (${formatFileSize(file.size)})</div>`
      ).join('')
    }

    let imagesHTML = ''
    if (message.images && message.images.length > 0) {
      imagesHTML = message.images.map(imageUrl =>
        `<img src="${imageUrl}" alt="Generated image" class="message-image" />`
      ).join('')
    }

    return `
      <div class="message-item ${roleClass} avoid-break">
        <div class="message-role ${message.role}">${roleLabel}</div>
        <div class="message-content">
          ${formatMessageContent(message.content)}
          ${attachmentsHTML}
          ${imagesHTML}
        </div>
        <div class="message-timestamp">${formatTimestamp(message.timestamp)}</div>
      </div>
    `
  }).join('')

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Chat Conversation - ${session.title}</title>
      <style>
        ${getPrintStyles()}
      </style>
    </head>
    <body>
      <div class="chat-header">
        <h1 class="chat-title">${session.title}</h1>
        <div class="chat-metadata">
          <p>Created: ${formatTimestamp(session.createdAt)}</p>
          <p>Messages: ${session.messages.length}</p>
          <p>Printed: ${formatTimestamp(new Date())}</p>
        </div>
      </div>
      
      <div class="chat-messages">
        ${messagesHTML}
      </div>
      
      <div class="print-footer">
        <p style="text-align: center; font-size: 10pt; color: #666; margin-top: 2rem; border-top: 1px solid #ddd; padding-top: 1rem;">
          Generated from Chat Application
        </p>
      </div>
    </body>
    </html>
  `
}

/**
 * @function getPrintStyles
 * @description Returns CSS styles optimized for printing
 */
const getPrintStyles = (): string => {
  return `
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12pt;
      line-height: 1.4;
      color: #000;
      background: #fff;
      margin: 0;
      padding: 1rem;
    }

    .chat-header {
      border-bottom: 2px solid #333;
      padding-bottom: 0.5rem;
      margin-bottom: 1rem;
      page-break-after: avoid;
    }

    .chat-title {
      font-size: 18pt;
      font-weight: bold;
      color: #000;
      margin: 0 0 0.5rem 0;
    }

    .chat-metadata p {
      margin: 0.25rem 0;
      font-size: 10pt;
      color: #666;
    }

    .message-item {
      break-inside: avoid;
      margin-bottom: 1rem;
      padding: 0.75rem;
      border: 1px solid #e5e5e5;
      border-radius: 4px;
      page-break-inside: avoid;
    }

    .message-item.user-message {
      background-color: #f8f9fa;
      margin-left: 2rem;
    }

    .message-item.assistant-message {
      background-color: #fff;
      margin-right: 2rem;
    }

    .message-role {
      font-weight: bold;
      font-size: 11pt;
      margin-bottom: 0.5rem;
    }

    .message-role.user {
      color: #0066cc;
    }

    .message-role.assistant {
      color: #009900;
    }

    .message-content {
      font-size: 11pt;
      line-height: 1.4;
      color: #333;
      margin-bottom: 0.5rem;
    }

    .message-content p {
      margin: 0.5rem 0;
    }

    .message-content strong {
      font-weight: bold;
    }

    .message-content em {
      font-style: italic;
    }

    .message-content code {
      background-color: #f5f5f5;
      border: 1px solid #ddd;
      padding: 0.125rem 0.25rem;
      font-family: 'Courier New', monospace;
      font-size: 10pt;
      border-radius: 2px;
    }

    .message-image {
      max-width: 100%;
      height: auto;
      border: 1px solid #ddd;
      margin: 0.5rem 0;
      page-break-inside: avoid;
    }

    .message-attachment {
      font-size: 10pt;
      color: #666;
      border: 1px solid #ddd;
      padding: 0.25rem 0.5rem;
      margin: 0.25rem 0;
      background-color: #f9f9f9;
      border-radius: 2px;
    }

    .message-timestamp {
      font-size: 9pt;
      color: #666;
      margin-top: 0.5rem;
      font-style: italic;
    }

    .avoid-break {
      page-break-inside: avoid;
    }

    @page {
      margin: 0.75in;
      @bottom-right {
        content: "Page " counter(page);
        font-size: 9pt;
        color: #666;
      }
    }
  `
}

/**
 * @function formatFileSize
 * @description Formats file size for display
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}