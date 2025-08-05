# Developer Guide

## Table of Contents
- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Development Setup](#development-setup)
- [Code Organization](#code-organization)
- [Component Documentation](#component-documentation)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Testing](#testing)
- [Performance](#performance)
- [Contributing](#contributing)

## Project Overview

Private Chat is a modern React/TypeScript application that provides a private interface for interacting with OpenAI's language models. The application is built with a focus on privacy, performance, and maintainability.

### Key Features

- **Private by Design**: All data stored locally in browser
- **OpenAI Integration**: Direct API communication with conversation state management
- **File Attachments**: Support for images and documents
- **Image Generation**: AI-powered image creation
- **Responsive Design**: Mobile and desktop optimized
- **Modern Stack**: React 19, TypeScript, Tailwind CSS, Radix UI

### Technology Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS with custom components
- **UI Components**: Radix UI for accessibility
- **Build Tool**: Vite for fast development and optimized builds
- **Testing**: Vitest with React Testing Library
- **Code Quality**: ESLint, Prettier, TypeScript strict mode

## Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Components    │    │     Hooks       │    │    Services     │
│                 │    │                 │    │                 │
│ • ChatApp       │◄──►│ • useChat       │◄──►│ • OpenAI API    │
│ • ChatSidebar   │    │ • useSettings   │    │ • Storage       │
│ • ChatMessages  │    │ • useStorage    │    │                 │
│ • ChatInput     │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Types       │    │    Context      │    │    Utils        │
│                 │    │                 │    │                 │
│ • Chat Types    │    │ • ChatContext   │    │ • File Utils    │
│ • API Types     │    │                 │    │ • Image Utils   │
│ • Component     │    │                 │    │ • Storage Utils │
│   Props         │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **User Interaction**: User interacts with UI components
2. **Hook Processing**: Custom hooks manage state and side effects
3. **Service Layer**: Services handle external API calls and storage
4. **State Update**: Context and local state updated
5. **UI Re-render**: Components re-render with new data

### Directory Structure

```
src/
├── components/           # React components
│   ├── ui/              # Reusable UI components (Radix wrappers)
│   ├── chat/            # Chat-specific components
│   ├── layout/          # Layout components
│   └── common/          # Shared components
├── hooks/               # Custom React hooks
├── services/            # External service integrations
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
├── contexts/            # React contexts
├── lib/                 # Configuration and setup
├── styles/              # Global styles
└── test/                # Test utilities and setup
```

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git
- Modern browser with ES2022 support

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd private-chat

# Install dependencies
npm install

# Start development server
npm run dev
```

### Development Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run format          # Format with Prettier
npm run type-check      # TypeScript type checking

# Testing
npm run test            # Run tests in watch mode
npm run test:run        # Run tests once
npm run test:coverage   # Run tests with coverage
npm run test:ui         # Open Vitest UI

# Deployment
npm run build:production # Production build with checks
npm run deploy:prepare   # Prepare for deployment
```

### Environment Configuration

Create `.env.local` for local development:

```env
VITE_APP_TITLE="Private Chat (Dev)"
VITE_DEV_MODE=true
VITE_DEBUG_LOGGING=true
VITE_OPENAI_API_KEY="your-api-key-here"
```

## Code Organization

### Component Structure

Each component follows a consistent structure:

```typescript
/**
 * @fileoverview Component description
 * @author Aerogram Team
 * @version 1.0.0
 */

import React from 'react'
import type { ComponentProps } from './types'

/**
 * @interface ComponentNameProps
 * @description Props for ComponentName component
 */
export interface ComponentNameProps {
  // Props definition
}

/**
 * @component ComponentName
 * @description Component description
 * 
 * @param {ComponentNameProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
export const ComponentName: React.FC<ComponentNameProps> = ({
  // Destructured props
}) => {
  // Component logic
  
  return (
    // JSX
  )
}
```

### Hook Structure

Custom hooks follow this pattern:

```typescript
/**
 * @hook useHookName
 * @description Hook description
 * 
 * @param {HookOptions} options - Hook options
 * @returns {HookReturn} Hook return value
 */
export function useHookName(options: HookOptions): HookReturn {
  // Hook implementation
}
```

### Service Structure

Services are implemented as classes with static methods:

```typescript
/**
 * @class ServiceName
 * @description Service description
 */
export class ServiceName {
  private static instance: ServiceName

  public static getInstance(): ServiceName {
    if (!ServiceName.instance) {
      ServiceName.instance = new ServiceName()
    }
    return ServiceName.instance
  }

  /**
   * @method methodName
   * @description Method description
   */
  public async methodName(): Promise<ReturnType> {
    // Implementation
  }
}
```

## Component Documentation

### Core Components

#### ChatApp
Main application component that orchestrates all other components.

**Props**: None (uses context)
**Key Features**:
- Application initialization
- Error boundary integration
- Context provider setup

#### ChatSidebar
Sidebar component for session management and settings.

**Props**:
- `sessions`: Array of chat sessions
- `currentSession`: Currently selected session
- `onSessionSelect`: Session selection handler
- `onNewChat`: New chat creation handler

#### ChatMessages
Message display component with virtualization support.

**Props**:
- `messages`: Array of messages to display
- `isLoading`: Loading state indicator
- `isGeneratingImage`: Image generation state

#### ChatInput
Input component for message composition and file attachments.

**Props**:
- `value`: Current input value
- `onChange`: Input change handler
- `onSend`: Message send handler
- `attachedFiles`: Currently attached files

### UI Components

All UI components are wrappers around Radix UI primitives:

- **Button**: Styled button with variants
- **Dialog**: Modal dialog component
- **Input**: Text input with validation
- **Select**: Dropdown selection component
- **Switch**: Toggle switch component

## State Management

### Context Architecture

The application uses React Context for global state management:

```typescript
interface ChatContextValue {
  // State
  sessions: ChatSession[]
  currentSession: ChatSession | null
  settings: AppSettings
  
  // Actions
  actions: {
    createSession: () => Promise<void>
    selectSession: (session: ChatSession) => void
    sendMessage: (content: string, files?: File[]) => Promise<void>
    updateSettings: (updates: Partial<AppSettings>) => void
  }
}
```

### Custom Hooks

#### useChat
Manages chat sessions and messages.

**Features**:
- Session CRUD operations
- Message sending and receiving
- Image generation
- Error handling

#### useSettings
Manages application settings.

**Features**:
- Settings persistence
- API key validation
- Model configuration
- Feature toggles

#### useStorage
Manages local storage operations.

**Features**:
- Quota management
- Automatic cleanup
- Error recovery

## API Integration

### OpenAI Service

The OpenAI service handles all API interactions:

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

**Key Features**:
- Conversation state management
- Fallback mechanisms
- Error handling
- Image generation

### Storage Service

Manages localStorage and sessionStorage:

```typescript
interface StorageOperationResult {
  success: boolean
  error?: string
  quotaExceeded?: boolean
}
```

**Key Features**:
- Quota exceeded handling
- Automatic cleanup
- Data compression
- Usage monitoring

## Testing

### Testing Strategy

1. **Unit Tests**: Individual component and function testing
2. **Integration Tests**: Component interaction testing
3. **Accessibility Tests**: ARIA and keyboard navigation
4. **End-to-End Tests**: Complete user workflows

### Test Structure

```typescript
import { render, screen } from '@testing-library/react'
import { ComponentName } from './ComponentName'

describe('ComponentName', () => {
  it('should render correctly', () => {
    render(<ComponentName />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
```

### Running Tests

```bash
# Run all tests
npm run test

# Run specific test file
npm run test ComponentName.test.tsx

# Run tests with coverage
npm run test:coverage

# Open test UI
npm run test:ui
```

## Performance

### Optimization Strategies

1. **Component Memoization**: React.memo for expensive components
2. **Hook Optimization**: useMemo and useCallback for expensive operations
3. **Virtual Scrolling**: For long message lists
4. **Code Splitting**: Lazy loading of non-critical components
5. **Image Optimization**: Automatic cleanup and compression

### Bundle Analysis

```bash
# Analyze bundle size
npm run build:analyze
```

### Performance Monitoring

Key metrics to monitor:
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Cumulative Layout Shift (CLS)
- Time to Interactive (TTI)

## Contributing

### Code Style

- Use TypeScript strict mode
- Follow ESLint and Prettier configurations
- Write comprehensive JSDoc comments
- Use semantic commit messages

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run quality checks
5. Submit pull request

### Commit Message Format

```
type(scope): description

[optional body]

[optional footer]
```

Types: feat, fix, docs, style, refactor, test, chore

### Code Review Checklist

- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No console errors or warnings
- [ ] Accessibility requirements met
- [ ] Performance impact considered

---

*Last updated: January 2025*
*Version: 1.0.0*