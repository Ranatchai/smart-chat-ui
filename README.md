# Private Chat

A modern, privacy-focused chat application built with React, TypeScript, and Tailwind CSS. This application provides a clean interface for interacting with OpenAI's language models while keeping all your conversations stored locally in your browser.

## 🚀 Features

- **🔒 Privacy First**: All conversations stored locally in your browser
- **🤖 OpenAI Integration**: Direct integration with OpenAI's latest models
- **📎 File Attachments**: Support for images, documents, and other files
- **🎨 Image Generation**: AI-powered image creation with download support
- **📱 Responsive Design**: Seamless experience on desktop and mobile
- **♿ Accessible**: Built with Radix UI for full accessibility support
- **⚡ Performance**: Optimized with code splitting and lazy loading
- **🎯 Modern Stack**: React 19, TypeScript, Tailwind CSS, Vite

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Documentation](#documentation)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/))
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

### First Time Setup

1. Open your browser to `http://localhost:3000`
2. Click the settings icon (⚙️) in the sidebar
3. Enter your OpenAI API key
4. Select your preferred model and settings
5. Create a new chat and start conversing!

## 📚 Documentation

### User Documentation
- **[User Guide](docs/USER_GUIDE.md)** - Complete guide for end users
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production deployment instructions

### Developer Documentation
- **[Developer Guide](docs/DEVELOPER_GUIDE.md)** - Architecture and development guide
- **[API Reference](docs/API_REFERENCE.md)** - Complete API documentation

### Quick Links
- [Features Overview](#features-overview)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

## 🏗️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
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

# Deployment
npm run build:production # Production build with all checks
npm run deploy:prepare   # Prepare for deployment
```

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components (Radix wrappers)
│   ├── chat/           # Chat-specific components
│   ├── layout/         # Layout components
│   └── common/         # Shared components
├── hooks/              # Custom React hooks
├── services/           # API and storage services
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── contexts/           # React contexts
├── lib/                # Configuration and setup
├── styles/             # Global styles
└── test/               # Test utilities and setup
```

### Key Technologies

- **React 19**: Latest React with concurrent features
- **TypeScript**: Strict type checking for better DX
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Accessible component primitives
- **Vite**: Fast build tool and dev server
- **Vitest**: Fast unit testing framework

## 🌟 Features Overview

### Chat Management
- Create and manage multiple chat sessions
- Session persistence in browser storage
- Automatic session cleanup and optimization
- Export and import chat history

### Message Features
- Rich text formatting with Markdown support
- Code syntax highlighting
- File attachments with drag-and-drop
- Image generation with AI
- Message search and filtering

### Privacy & Security
- All data stored locally in browser
- No server-side data storage
- API keys stored securely in localStorage
- Optional data encryption

### Performance
- Virtual scrolling for long conversations
- Automatic image cleanup
- Progressive loading
- Optimized bundle splitting

## ⚙️ Configuration

### Environment Variables

Create `.env.local` for local development:

```env
# Application Configuration
VITE_APP_TITLE="Private Chat"
VITE_APP_VERSION="1.0.0"

# Development Settings
VITE_DEV_MODE=true
VITE_DEBUG_LOGGING=false

# Feature Flags
VITE_ENABLE_WEB_SEARCH=true
VITE_ENABLE_IMAGE_GENERATION=true
VITE_ENABLE_FILE_ATTACHMENTS=true

# Optional: Pre-configure API key (not recommended for production)
VITE_OPENAI_API_KEY=""
```

### Model Configuration

Supported OpenAI models:
- **GPT-4o**: Most capable, best for complex tasks
- **GPT-4o-mini**: Faster responses, good balance
- **GPT-3.5 Turbo**: Fastest and most cost-effective

### Storage Configuration

The app automatically manages storage with:
- Maximum 50 chat sessions (configurable)
- Automatic cleanup of old images
- Progressive data reduction on quota exceeded
- Storage usage monitoring

## 🚀 Deployment

### Quick Deploy

```bash
# Build for production
npm run build:production

# Deploy to Netlify
npm run deploy:netlify

# Deploy to Vercel
npm run deploy:vercel
```

### Supported Platforms

- **Netlify**: Automatic deployments from Git
- **Vercel**: Zero-config deployments
- **GitHub Pages**: Static site hosting
- **AWS S3 + CloudFront**: Scalable hosting
- **Docker**: Containerized deployment

See [Deployment Guide](docs/DEPLOYMENT.md) for detailed instructions.

## 🔧 Troubleshooting

### Common Issues

**API Key Issues**
```bash
# Verify API key is valid
curl -H "Authorization: Bearer YOUR_API_KEY" https://api.openai.com/v1/models
```

**Storage Issues**
- Clear browser data if experiencing quota errors
- Check browser console for storage warnings
- Use incognito mode to test fresh state

**Build Issues**
```bash
# Clear cache and reinstall
npm run clean
npm install
```

### Getting Help

1. Check the [User Guide](docs/USER_GUIDE.md) for common questions
2. Review browser console for error messages
3. Check [GitHub Issues](../../issues) for known problems
4. Create a new issue with detailed information

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with tests
4. Run quality checks: `npm run lint && npm run test:run`
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Submit a Pull Request

### Code Style

- Use TypeScript strict mode
- Follow ESLint and Prettier configurations
- Write comprehensive JSDoc comments
- Include tests for new features
- Use semantic commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for providing the API
- [Radix UI](https://www.radix-ui.com/) for accessible components
- [Tailwind CSS](https://tailwindcss.com/) for styling utilities
- [Vite](https://vitejs.dev/) for the build system

---

**Built with ❤️ by the Aerogram Team**

*For support, questions, or feedback, please [open an issue](../../issues) or check our [documentation](docs/).*