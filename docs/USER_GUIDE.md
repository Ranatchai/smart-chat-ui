# Private Chat - User Guide

## Table of Contents
- [Getting Started](#getting-started)
- [Setting Up Your API Key](#setting-up-your-api-key)
- [Creating and Managing Chat Sessions](#creating-and-managing-chat-sessions)
- [Sending Messages](#sending-messages)
- [File Attachments](#file-attachments)
- [Image Generation](#image-generation)
- [Settings and Configuration](#settings-and-configuration)
- [Troubleshooting](#troubleshooting)
- [Privacy and Security](#privacy-and-security)

## Getting Started

Private Chat is a modern web application that allows you to have conversations with OpenAI's language models. The application runs entirely in your browser and stores your conversations locally for privacy.

### First Time Setup

1. **Open the Application**: Navigate to the application URL in your web browser
2. **Set Up API Key**: Click the settings icon (⚙️) to open the settings dialog
3. **Enter Your OpenAI API Key**: Paste your OpenAI API key in the designated field
4. **Start Chatting**: Create a new chat session and begin your conversation

## Setting Up Your API Key

### Getting an OpenAI API Key

1. Visit [OpenAI's website](https://platform.openai.com/)
2. Sign up for an account or log in
3. Navigate to the API section
4. Generate a new API key
5. Copy the key (you won't be able to see it again)

### Adding Your API Key to the App

1. Click the **Settings** button (⚙️) in the sidebar
2. Paste your API key in the **API Key** field
3. Click **Validate** to test the key
4. The key will be saved locally in your browser

> **Security Note**: Your API key is stored locally in your browser and never sent to any server other than OpenAI's official API.

## Creating and Managing Chat Sessions

### Creating a New Chat

1. Click the **New Chat** button (+ icon) in the sidebar
2. A new chat session will be created with a default title
3. Start typing your first message

### Managing Existing Chats

- **Switch Between Chats**: Click on any chat in the sidebar to switch to it
- **Delete a Chat**: Click the delete button (🗑️) next to a chat session
- **Chat Titles**: Chats are automatically titled based on the date they were created

### Chat Organization

- Chats are ordered by creation date (newest first)
- Each chat maintains its own conversation history
- Chat data is stored locally in your browser

## Sending Messages

### Basic Messaging

1. Type your message in the text area at the bottom of the screen
2. Press **Enter** or click the **Send** button to send your message
3. Wait for the AI response to appear

### Message Features

- **Markdown Support**: AI responses support markdown formatting
- **Code Highlighting**: Code blocks are automatically highlighted
- **Link Support**: URLs in messages are automatically converted to clickable links
- **Long Messages**: The text area automatically expands for longer messages

## File Attachments

### Supported File Types

- **Images**: JPG, PNG, GIF, WebP
- **Documents**: PDF, TXT, MD
- **Other**: Most common file types are supported

### Attaching Files

1. Click the **Attach File** button (📎) in the message input area
2. Select one or more files from your computer
3. Files will appear as previews below the text input
4. Send your message to include the attachments

### File Limitations

- Maximum file size: 10MB per file
- Maximum files per message: 5 files
- Files are converted to base64 for transmission to the API

## Image Generation

### Generating Images

1. Type a description of the image you want to generate
2. Click the **Generate Image** button (🎨) instead of the regular send button
3. Wait for the image to be generated (this may take 10-30 seconds)
4. The generated image will appear in the chat

### Image Features

- **Download Images**: Click the download button on any generated image
- **Image Storage**: Images are stored locally in your browser
- **Automatic Cleanup**: Old images are automatically cleaned up to save space

### Image Generation Tips

- Be specific and descriptive in your prompts
- Include style, mood, and composition details
- Mention specific artists or art styles if desired
- Keep prompts under 1000 characters for best results

## Settings and Configuration

### Model Selection

- **GPT-4**: Most capable model, best for complex tasks
- **GPT-4 Turbo**: Faster responses, good for most conversations
- **GPT-3.5 Turbo**: Fastest and most cost-effective option

### Temperature Control

- **Low (0.1-0.3)**: More focused and deterministic responses
- **Medium (0.4-0.7)**: Balanced creativity and consistency
- **High (0.8-1.0)**: More creative and varied responses

### Feature Toggles

- **Web Search**: Enable AI to search the web for current information
- **Image Generation**: Enable/disable image generation capabilities

### Data Management

- **Clear API Key**: Remove your stored API key
- **Session Migration**: Convert local sessions to use OpenAI's conversation state

## Troubleshooting

### Common Issues

#### "API Key Invalid" Error
- Verify your API key is correct
- Check that your OpenAI account has sufficient credits
- Ensure the API key hasn't expired

#### Messages Not Sending
- Check your internet connection
- Verify your API key is valid
- Try refreshing the page

#### Images Not Loading
- Check browser storage space
- Try clearing old images in settings
- Refresh the page

#### Slow Performance
- Clear browser cache
- Close other browser tabs
- Check available storage space

### Storage Issues

#### "Storage Quota Exceeded"
- The app will automatically clean up old data
- You can manually clear old sessions
- Consider using fewer file attachments

#### Lost Conversations
- Conversations are stored locally in your browser
- Clearing browser data will delete conversations
- Use browser backup/sync features to preserve data

## Privacy and Security

### Data Storage

- **Local Storage**: All conversations are stored in your browser
- **No Server Storage**: No data is sent to our servers
- **OpenAI API**: Messages are sent only to OpenAI's official API

### API Key Security

- **Local Storage**: API keys are stored only in your browser
- **No Transmission**: Keys are never sent to any server except OpenAI
- **Manual Clearing**: You can clear your API key at any time

### Best Practices

1. **Keep API Keys Secure**: Don't share your API key with others
2. **Regular Cleanup**: Periodically clear old conversations
3. **Browser Security**: Keep your browser updated
4. **Backup Important Chats**: Copy important conversations to external storage

### Privacy Features

- **No Analytics**: The app doesn't track your usage
- **No Cookies**: No tracking cookies are used
- **Offline Capable**: Core features work without internet (except AI responses)

## Support and Feedback

### Getting Help

- Check this user guide for common questions
- Review the troubleshooting section
- Check browser console for error messages

### Reporting Issues

When reporting issues, please include:
- Browser type and version
- Error messages (if any)
- Steps to reproduce the problem
- Screenshots (if helpful)

### Feature Requests

We welcome feedback and feature requests. Consider:
- How the feature would improve your workflow
- Whether it aligns with privacy-focused design
- Technical feasibility within browser constraints

---

*Last updated: January 2025*
*Version: 1.0.0*