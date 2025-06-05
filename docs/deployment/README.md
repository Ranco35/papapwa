# Despliegue - Deployment Guide

Guía completa para desplegar PapaPWA en diferentes plataformas y entornos.

## 🚀 Opciones de Despliegue

### 1. Vercel (Recomendado)

Vercel es la plataforma oficial de Next.js y ofrece la mejor integración.

#### Despliegue Automático

```bash
# Instalar Vercel CLI
npm i -g vercel

# Inicializar proyecto
vercel

# Seguir las instrucciones interactivas
```

#### Configuración Manual

1. Conecta tu repositorio en [vercel.com](https://vercel.com)
2. Selecciona el framework: **Next.js**
3. Configura las variables de entorno si es necesario
4. Deploy automático en cada push

#### Variables de Entorno en Vercel

```bash
# En el dashboard de Vercel o via CLI
vercel env add NEXT_PUBLIC_API_URL production
```

### 2. Netlify

Netlify ofrece excelente soporte para aplicaciones estáticas.

#### Configuración

Crea `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "out"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/manifest.json"
  [headers.values]
    Cache-Control = "public, max-age=31536000"
```

#### Despliegue

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Build y deploy
npm run build
netlify deploy --prod --dir=out
```

### 3. GitHub Pages

Para proyectos open source con GitHub Pages.

#### Configuración

Actualiza `next.config.js`:

```javascript
const isProd = process.env.NODE_ENV === 'production'
const repoName = 'papapwa' // Nombre de tu repositorio

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
})

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  trailingSlash: true,
  assetPrefix: isProd ? `/${repoName}/` : '',
  basePath: isProd ? `/${repoName}` : '',
  images: {
    unoptimized: true
  }
}

module.exports = withPWA(nextConfig)
```

#### GitHub Actions

Crea `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./out
```

### 4. Firebase Hosting

Google Firebase ofrece hosting rápido y CDN global.

#### Configuración

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Inicializar proyecto
firebase init hosting

# Configurar firebase.json
```

`firebase.json`:

```json
{
  "hosting": {
    "public": "out",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "/sw.js",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=0, must-revalidate"
          }
        ]
      },
      {
        "source": "**/*.@(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      }
    ]
  }
}
```

#### Despliegue

```bash
# Build y deploy
npm run build
firebase deploy
```

## ⚙️ Configuración de Producción

### Variables de Entorno

Crea `.env.production`:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.papapwa.com
NEXT_PUBLIC_APP_URL=https://papapwa.com

# Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# PWA Configuration
NEXT_PUBLIC_PWA_NAME=PapaPWA
NEXT_PUBLIC_PWA_SHORT_NAME=PapaPWA
```

### Optimizaciones de Build

Actualiza `next.config.js`:

```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  buildExcludes: [/manifest$/, /icons$/],
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 365 * 24 * 60 * 60 // 1 year
        }
      }
    }
  ]
})

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
  },
  experimental: {
    optimizeCss: true
  },
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 31536000
  }
}

module.exports = withPWA(nextConfig)
```

## 🔒 HTTPS y Seguridad

### Headers de Seguridad

Configura headers en tu plataforma de hosting:

```javascript
// next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
          }
        ]
      }
    ]
  }
}
```

### SSL/TLS

- **Vercel**: SSL automático
- **Netlify**: SSL automático
- **Firebase**: SSL automático
- **Custom**: Usar Let's Encrypt o Cloudflare

## 📊 Monitoreo y Analytics

### Google Analytics

```tsx
// lib/gtag.ts
export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID

export const pageview = (url: string) => {
  window.gtag('config', GA_TRACKING_ID, {
    page_path: url,
  })
}

export const event = ({ action, category, label, value }: {
  action: string
  category: string
  label?: string
  value?: number
}) => {
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  })
}
```

Agregar en `_document.tsx`:

```tsx
import Script from 'next/script'
import { GA_TRACKING_ID } from '../lib/gtag'

export default function Document() {
  return (
    <Html>
      <Head>
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
        />
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_TRACKING_ID}', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

### Web Vitals

```tsx
// pages/_app.tsx
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

function sendToAnalytics(metric: any) {
  const body = JSON.stringify(metric)
  const url = '/api/analytics'
  
  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, body)
  } else {
    fetch(url, { body, method: 'POST', keepalive: true })
  }
}

export function reportWebVitals(metric: any) {
  if (process.env.NODE_ENV === 'production') {
    sendToAnalytics(metric)
  }
}
```

## 🧪 Testing en Producción

### Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Use Node.js 18
        uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Run Lighthouse CI
        run: |
          npm install -g @lhci/cli@0.12.x
          lhci autorun
```

`lighthouserc.js`:

```javascript
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm start',
      url: ['http://localhost:3000'],
      numberOfRuns: 3
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
        'categories:pwa': ['warn', { minScore: 0.9 }]
      }
    }
  }
}
```

### PWA Testing

```bash
# Instalar PWA testing tools
npm install -g pwa-asset-generator lighthouse

# Test PWA features
lighthouse https://your-domain.com --only-categories=pwa --output=json

# Validate manifest
npx web-app-manifest-validator https://your-domain.com/manifest.json
```

## 🔄 CI/CD Pipeline

### GitHub Actions Completo

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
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
      - name: Run linter
        run: npm run lint
      - name: Run type check
        run: npx tsc --noEmit
      - name: Build
        run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 📈 Performance Optimization

### Bundle Analysis

```bash
# Analizar bundle
npm install -g @next/bundle-analyzer

# En next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer(withPWA(nextConfig))

# Ejecutar análisis
ANALYZE=true npm run build
```

### CDN Configuration

```javascript
// next.config.js para CDN
const nextConfig = {
  assetPrefix: process.env.NODE_ENV === 'production' 
    ? 'https://cdn.papapwa.com' 
    : '',
  images: {
    domains: ['cdn.papapwa.com'],
    loader: 'custom',
    loaderFile: './lib/imageLoader.js'
  }
}
```

## 🚨 Rollback Strategy

### Vercel Rollback

```bash
# Listar deployments
vercel ls

# Rollback a deployment específico
vercel rollback [deployment-url]
```

### Manual Rollback

1. Mantener tags de Git para releases
2. Usar feature flags para nuevas funcionalidades
3. Monitorear métricas post-deployment
4. Tener plan de rollback documentado

---

¡Tu PWA está lista para producción! 🚀🌟 