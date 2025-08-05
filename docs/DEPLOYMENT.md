# Deployment Guide

## Table of Contents
- [Overview](#overview)
- [Build Process](#build-process)
- [Environment Configuration](#environment-configuration)
- [Deployment Platforms](#deployment-platforms)
- [Performance Optimization](#performance-optimization)
- [Monitoring and Maintenance](#monitoring-and-maintenance)

## Overview

Private Chat is a client-side React application that can be deployed to any static hosting platform. The application requires no server-side components and communicates directly with the OpenAI API from the browser.

## Build Process

### Prerequisites

- Node.js 18+ and npm
- Git (for version control)
- Access to deployment platform

### Local Build

```bash
# Install dependencies
npm install

# Run type checking
npm run type-check

# Run linting
npm run lint

# Run tests
npm run test:run

# Build for production
npm run build:production
```

### Build Output

The build process creates a `dist/` directory containing:
- `index.html` - Main application entry point
- `assets/` - JavaScript, CSS, and other static assets
- Optimized and minified code with code splitting

### Build Optimization

The build includes several optimizations:
- **Code Splitting**: Vendor, UI, and utility chunks
- **Tree Shaking**: Unused code elimination
- **Minification**: JavaScript and CSS compression
- **Asset Optimization**: Image and font optimization

## Environment Configuration

### Environment Variables

Create environment files for different deployment stages:

#### `.env.production`
```env
VITE_APP_TITLE="Private Chat"
VITE_APP_VERSION="1.0.0"
VITE_DEV_MODE=false
VITE_DEBUG_LOGGING=false
VITE_ENABLE_WEB_SEARCH=true
VITE_ENABLE_IMAGE_GENERATION=true
VITE_ENABLE_FILE_ATTACHMENTS=true
```

#### `.env.staging`
```env
VITE_APP_TITLE="Private Chat (Staging)"
VITE_APP_VERSION="1.0.0-staging"
VITE_DEV_MODE=false
VITE_DEBUG_LOGGING=true
```

### Build-time Variables

Set these during the build process:
```bash
export VITE_BUILD_TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
export VITE_BUILD_VERSION=$(git rev-parse --short HEAD)
npm run build
```

## Deployment Platforms

### Netlify

#### Automatic Deployment

1. **Connect Repository**:
   - Link your Git repository to Netlify
   - Set build command: `npm run build:production`
   - Set publish directory: `dist`

2. **Environment Variables**:
   ```
   NODE_ENV=production
   VITE_BUILD_TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
   ```

3. **Build Settings**:
   ```toml
   # netlify.toml
   [build]
     command = "npm run build:production"
     publish = "dist"
   
   [build.environment]
     NODE_VERSION = "18"
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

#### Manual Deployment

```bash
# Build the application
npm run build:production

# Deploy using Netlify CLI
npm run deploy:netlify
```

### Vercel

#### Automatic Deployment

1. **Connect Repository**:
   - Import project from Git
   - Framework preset: Vite
   - Build command: `npm run build:production`
   - Output directory: `dist`

2. **Configuration**:
   ```json
   {
     "buildCommand": "npm run build:production",
     "outputDirectory": "dist",
     "installCommand": "npm install",
     "framework": "vite"
   }
   ```

#### Manual Deployment

```bash
# Build the application
npm run build:production

# Deploy using Vercel CLI
npm run deploy:vercel
```

### GitHub Pages

#### Setup

1. **Enable GitHub Pages**:
   - Go to repository Settings > Pages
   - Select "GitHub Actions" as source

2. **Create Workflow**:
   ```yaml
   # .github/workflows/deploy.yml
   name: Deploy to GitHub Pages
   
   on:
     push:
       branches: [ main ]
   
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         
         - name: Setup Node.js
           uses: actions/setup-node@v3
           with:
             node-version: '18'
             cache: 'npm'
         
         - name: Install dependencies
           run: npm ci
         
         - name: Build application
           run: npm run build:production
           env:
             VITE_BUILD_TIMESTAMP: ${{ github.event.head_commit.timestamp }}
             VITE_BUILD_VERSION: ${{ github.sha }}
         
         - name: Deploy to GitHub Pages
           uses: peaceiris/actions-gh-pages@v3
           with:
             github_token: ${{ secrets.GITHUB_TOKEN }}
             publish_dir: ./dist
   ```

### AWS S3 + CloudFront

#### S3 Setup

1. **Create S3 Bucket**:
   ```bash
   aws s3 mb s3://your-chat-app-bucket
   ```

2. **Configure Static Website Hosting**:
   ```bash
   aws s3 website s3://your-chat-app-bucket \
     --index-document index.html \
     --error-document index.html
   ```

3. **Upload Build**:
   ```bash
   npm run build:production
   aws s3 sync dist/ s3://your-chat-app-bucket --delete
   ```

#### CloudFront Setup

1. **Create Distribution**:
   - Origin: Your S3 bucket
   - Default root object: `index.html`
   - Error pages: 404 → `/index.html` (for SPA routing)

2. **Custom Error Pages**:
   - 403 → `/index.html` (200 response)
   - 404 → `/index.html` (200 response)

### Docker Deployment

#### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:production

# Production stage
FROM nginx:alpine

# Copy built application
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Nginx Configuration

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Enable gzip compression
        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

        # Handle client-side routing
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }
}
```

#### Build and Run

```bash
# Build Docker image
docker build -t private-chat .

# Run container
docker run -p 8080:80 private-chat
```

## Performance Optimization

### Build Optimizations

1. **Bundle Analysis**:
   ```bash
   npm run build:analyze
   ```

2. **Code Splitting**:
   - Vendor chunks for third-party libraries
   - Route-based splitting (if applicable)
   - Component-based splitting for large components

3. **Asset Optimization**:
   - Image compression and format optimization
   - Font subsetting and preloading
   - CSS purging and minification

### Runtime Optimizations

1. **Caching Strategy**:
   ```nginx
   # Long-term caching for assets
   location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
       expires 1y;
       add_header Cache-Control "public, immutable";
   }
   
   # No caching for HTML
   location ~* \.html$ {
       expires -1;
       add_header Cache-Control "no-cache, no-store, must-revalidate";
   }
   ```

2. **Compression**:
   - Enable gzip/brotli compression
   - Pre-compress assets during build

3. **CDN Configuration**:
   - Use CDN for global distribution
   - Configure proper cache headers
   - Enable HTTP/2 and HTTP/3

### Monitoring Performance

1. **Core Web Vitals**:
   - Largest Contentful Paint (LCP)
   - First Input Delay (FID)
   - Cumulative Layout Shift (CLS)

2. **Bundle Size Monitoring**:
   - Track bundle size over time
   - Set up alerts for size increases
   - Regular dependency audits

## Monitoring and Maintenance

### Health Checks

1. **Application Health**:
   ```javascript
   // Add to index.html
   window.healthCheck = {
     timestamp: new Date().toISOString(),
     version: import.meta.env.VITE_APP_VERSION,
     build: import.meta.env.VITE_BUILD_VERSION
   }
   ```

2. **API Connectivity**:
   - Monitor OpenAI API status
   - Implement fallback mechanisms
   - Track API response times

### Error Monitoring

1. **Client-side Errors**:
   ```javascript
   // Global error handler
   window.addEventListener('error', (event) => {
     console.error('Global error:', event.error)
     // Send to monitoring service
   })
   
   window.addEventListener('unhandledrejection', (event) => {
     console.error('Unhandled promise rejection:', event.reason)
     // Send to monitoring service
   })
   ```

2. **Performance Monitoring**:
   - Use Web Vitals API
   - Monitor resource loading times
   - Track user interactions

### Maintenance Tasks

1. **Regular Updates**:
   - Update dependencies monthly
   - Security patch updates immediately
   - Monitor for breaking changes

2. **Performance Audits**:
   - Run Lighthouse audits regularly
   - Monitor bundle size changes
   - Check for unused dependencies

3. **Security Audits**:
   ```bash
   # Check for vulnerabilities
   npm audit
   
   # Fix automatically fixable issues
   npm audit fix
   ```

### Rollback Strategy

1. **Version Tagging**:
   ```bash
   # Tag releases
   git tag -a v1.0.0 -m "Release version 1.0.0"
   git push origin v1.0.0
   ```

2. **Deployment Rollback**:
   - Keep previous builds available
   - Implement blue-green deployment
   - Have rollback procedures documented

3. **Database/Storage Rollback**:
   - Since data is client-side, focus on compatibility
   - Maintain backward compatibility for storage formats
   - Provide migration utilities if needed

---

*Last updated: January 2025*
*Version: 1.0.0*