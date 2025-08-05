# Contributing to Private Chat

Thank you for your interest in contributing to Private Chat! This document provides guidelines and information for contributors.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Code Style](#code-style)
- [Testing](#testing)
- [Documentation](#documentation)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow. Please be respectful, inclusive, and constructive in all interactions.

### Our Standards

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)
- Basic knowledge of React, TypeScript, and Tailwind CSS

### Development Setup

1. **Fork the repository**
   ```bash
   # Fork on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/private-chat.git
   cd private-chat
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your settings
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Verify setup**
   ```bash
   npm run test:run
   npm run lint
   npm run type-check
   ```

## Development Process

### Branch Strategy

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/feature-name` - Individual feature branches
- `fix/issue-description` - Bug fix branches
- `docs/documentation-update` - Documentation changes

### Workflow

1. **Create a branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Make changes**
   - Write code following our style guidelines
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**
   ```bash
   npm run test:run
   npm run lint
   npm run type-check
   npm run build
   ```

4. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/amazing-feature
   # Create pull request on GitHub
   ```

## Code Style

### TypeScript Guidelines

- Use strict TypeScript configuration
- Prefer interfaces over types for object shapes
- Use proper generic constraints
- Avoid `any` type - use `unknown` if needed

```typescript
// Good
interface UserProps {
  name: string
  age: number
  isActive?: boolean
}

// Avoid
type UserProps = {
  name: any
  age: any
}
```

### React Guidelines

- Use functional components with hooks
- Prefer composition over inheritance
- Use proper prop types and interfaces
- Implement proper error boundaries

```typescript
// Good
interface ButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  children: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  onClick,
  children
}) => {
  return (
    <button
      className={cn(buttonVariants({ variant, size }))}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
```

### CSS/Styling Guidelines

- Use Tailwind CSS utility classes
- Create reusable component variants
- Follow mobile-first responsive design
- Maintain consistent spacing and typography

```typescript
// Good - Using Tailwind utilities
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm">

// Avoid - Inline styles
<div style={{ display: 'flex', padding: '16px' }}>
```

### File Organization

- Group related files in directories
- Use index files for clean imports
- Follow consistent naming conventions
- Keep components focused and small

```
src/components/chat/
├── index.ts              # Export all components
├── ChatSidebar.tsx       # Main component
├── ChatSidebar.test.tsx  # Tests
└── types.ts              # Component-specific types
```

### Naming Conventions

- **Components**: PascalCase (`ChatSidebar`)
- **Files**: PascalCase for components, camelCase for utilities
- **Variables/Functions**: camelCase (`sendMessage`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Types/Interfaces**: PascalCase (`ChatSession`)

## Testing

### Testing Strategy

We use a comprehensive testing approach:

1. **Unit Tests**: Individual functions and components
2. **Integration Tests**: Component interactions
3. **Accessibility Tests**: ARIA and keyboard navigation
4. **End-to-End Tests**: Complete user workflows

### Writing Tests

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('Click me')
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click me</Button>)
    
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('is accessible', async () => {
    const { container } = render(<Button>Accessible button</Button>)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
```

### Test Commands

```bash
npm run test              # Run tests in watch mode
npm run test:run          # Run tests once
npm run test:coverage     # Run with coverage report
npm run test:ui           # Open test UI
```

## Documentation

### JSDoc Comments

All public functions, classes, and components should have JSDoc comments:

```typescript
/**
 * @function sendMessage
 * @description Sends a message to the OpenAI API with error handling
 * 
 * @param {string} content - Message content to send
 * @param {File[]} attachments - Optional file attachments
 * @returns {Promise<void>} Promise that resolves when message is sent
 * @throws {Error} When API call fails or validation errors occur
 * 
 * @example
 * await sendMessage('Hello!', [imageFile])
 */
export async function sendMessage(
  content: string, 
  attachments?: File[]
): Promise<void> {
  // Implementation
}
```

### Component Documentation

```typescript
/**
 * @component ChatSidebar
 * @description Sidebar component for chat session management and settings
 * 
 * Features:
 * - Session list with search and filtering
 * - New chat creation
 * - Settings dialog integration
 * - Responsive mobile layout
 * 
 * @param {ChatSidebarProps} props - Component props
 * @returns {JSX.Element} Rendered sidebar component
 * 
 * @example
 * <ChatSidebar
 *   sessions={sessions}
 *   currentSession={currentSession}
 *   onSessionSelect={handleSessionSelect}
 *   onNewChat={handleNewChat}
 * />
 */
```

### README Updates

When adding new features:
1. Update the main README.md
2. Add to relevant documentation files
3. Include usage examples
4. Update the changelog

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No console errors or warnings
- [ ] Accessibility requirements met
- [ ] Performance impact considered

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added and passing
- [ ] Documentation updated
```

### Review Process

1. **Automated Checks**: CI/CD pipeline runs tests and linting
2. **Code Review**: Maintainers review code quality and design
3. **Testing**: Manual testing of new features
4. **Approval**: At least one maintainer approval required
5. **Merge**: Squash and merge to main branch

## Issue Reporting

### Bug Reports

Use the bug report template:

```markdown
**Describe the bug**
Clear description of the issue

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '....'
3. See error

**Expected behavior**
What you expected to happen

**Screenshots**
Add screenshots if applicable

**Environment:**
- OS: [e.g. macOS, Windows]
- Browser: [e.g. Chrome, Firefox]
- Version: [e.g. 1.0.0]

**Additional context**
Any other context about the problem
```

### Feature Requests

Use the feature request template:

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
Clear description of desired solution

**Describe alternatives you've considered**
Alternative solutions considered

**Additional context**
Any other context or screenshots
```

### Security Issues

For security vulnerabilities:
1. **Do not** create a public issue
2. Email security concerns to [security@example.com]
3. Include detailed description and reproduction steps
4. Allow time for investigation before disclosure

## Development Guidelines

### Performance Considerations

- Use React.memo for expensive components
- Implement proper key props for lists
- Avoid unnecessary re-renders
- Optimize bundle size with code splitting
- Monitor memory usage for large datasets

### Accessibility Requirements

- Use semantic HTML elements
- Provide proper ARIA labels
- Ensure keyboard navigation works
- Maintain color contrast ratios
- Test with screen readers

### Security Best Practices

- Validate all user inputs
- Sanitize data before storage
- Use secure storage methods
- Avoid exposing sensitive data
- Follow OWASP guidelines

### Browser Compatibility

- Support modern browsers (ES2022+)
- Test on Chrome, Firefox, Safari, Edge
- Provide graceful degradation
- Use progressive enhancement

## Getting Help

### Resources

- [Developer Guide](docs/DEVELOPER_GUIDE.md)
- [API Reference](docs/API_REFERENCE.md)
- [User Guide](docs/USER_GUIDE.md)

### Community

- GitHub Discussions for questions
- GitHub Issues for bugs and features
- Code reviews for learning

### Maintainers

- Review PRs and issues
- Provide guidance to contributors
- Maintain code quality standards
- Make architectural decisions

Thank you for contributing to Private Chat! Your efforts help make this project better for everyone.