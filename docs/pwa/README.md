# PWA Features - Progressive Web App

Esta sección documenta todas las características de Progressive Web App implementadas en PapaPWA.

## 🎯 ¿Qué es una PWA?

Una Progressive Web App (PWA) es una aplicación web que utiliza tecnologías web modernas para ofrecer una experiencia similar a la de una aplicación nativa. Las PWAs combinan lo mejor de las aplicaciones web y móviles.

## ✨ Características Implementadas

### 📱 Instalabilidad
- ✅ Manifest.json configurado
- ✅ Service Worker registrado
- ✅ Prompt de instalación automático
- ✅ Iconos en múltiples resoluciones
- ✅ Splash screen personalizada

### 🔄 Funcionalidad Offline
- ✅ Cache de recursos estáticos
- ✅ Cache de páginas visitadas
- ✅ Estrategia de cache inteligente
- ✅ Fallback para contenido offline

### ⚡ Performance
- ✅ Precarga de recursos críticos
- ✅ Lazy loading de imágenes
- ✅ Compresión de assets
- ✅ Optimización de bundle

### 🔒 Seguridad
- ✅ HTTPS requerido
- ✅ Service Worker seguro
- ✅ Content Security Policy

## 📄 Configuración del Manifest

El archivo `public/manifest.json` define las características de la PWA:

```json
{
  "name": "PapaPWA",
  "short_name": "PapaPWA",
  "description": "Progressive Web App creada con Next.js",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ]
}
```

### Propiedades Importantes

| Propiedad | Descripción | Valor |
|-----------|-------------|-------|
| `name` | Nombre completo de la app | "PapaPWA" |
| `short_name` | Nombre corto para pantalla de inicio | "PapaPWA" |
| `display` | Modo de visualización | "standalone" |
| `start_url` | URL de inicio | "/" |
| `theme_color` | Color del tema | "#000000" |
| `background_color` | Color de fondo | "#ffffff" |
| `orientation` | Orientación preferida | "portrait-primary" |

## 🔧 Service Worker

El Service Worker se configura automáticamente con `next-pwa`. La configuración está en `next.config.js`:

```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  buildExcludes: [/manifest$/, /icons$/],
  disable: process.env.NODE_ENV === 'development'
})
```

### Estrategias de Cache

1. **Cache First**: Para recursos estáticos (CSS, JS, imágenes)
2. **Network First**: Para contenido dinámico
3. **Stale While Revalidate**: Para recursos que cambian ocasionalmente

## 🖼️ Iconos y Assets

### Tamaños Requeridos

| Tamaño | Uso | Archivo |
|--------|-----|---------|
| 192x192 | Icono estándar | `icon-192x192.png` |
| 256x256 | Icono mediano | `icon-256x256.png` |
| 384x384 | Icono grande | `icon-384x384.png` |
| 512x512 | Icono extra grande | `icon-512x512.png` |

### Generación de Iconos

Puedes usar herramientas como:
- [PWA Asset Generator](https://github.com/onderceylan/pwa-asset-generator)
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- [PWA Builder](https://www.pwabuilder.com/)

```bash
# Ejemplo con pwa-asset-generator
npx pwa-asset-generator logo.svg public/icons
```

## 📱 Instalación en Dispositivos

### Android (Chrome/Edge)

1. Visita la aplicación en el navegador
2. Aparecerá un banner de instalación automáticamente
3. O usa el menú: "Agregar a pantalla de inicio"
4. Confirma la instalación

### iOS (Safari)

1. Abre la aplicación en Safari
2. Toca el botón de compartir (□↗)
3. Selecciona "Agregar a pantalla de inicio"
4. Personaliza el nombre si es necesario
5. Toca "Agregar"

### Desktop (Chrome/Edge)

1. Busca el ícono de instalación en la barra de direcciones
2. Haz clic en "Instalar"
3. La app se abrirá en una ventana independiente

## 🔍 Detección de Instalación

El código para detectar si la PWA puede instalarse:

```typescript
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

useEffect(() => {
  const handler = (e: Event) => {
    e.preventDefault()
    setDeferredPrompt(e as BeforeInstallPromptEvent)
  }

  window.addEventListener('beforeinstallprompt', handler)
  return () => window.removeEventListener('beforeinstallprompt', handler)
}, [])
```

## 🧪 Testing PWA Features

### Chrome DevTools

1. Abre DevTools (F12)
2. Ve a la pestaña "Application"
3. Revisa:
   - **Manifest**: Validación del manifest.json
   - **Service Workers**: Estado y cache
   - **Storage**: Local storage y cache

### Lighthouse Audit

```bash
# Instalar Lighthouse CLI
npm install -g lighthouse

# Ejecutar audit PWA
lighthouse http://localhost:3000 --only-categories=pwa
```

### PWA Testing Checklist

- [ ] Manifest válido y accesible
- [ ] Service Worker registrado
- [ ] Funciona offline
- [ ] Instalable en dispositivos
- [ ] Iconos en todas las resoluciones
- [ ] HTTPS habilitado
- [ ] Responsive design
- [ ] Performance > 90 en Lighthouse

## 🚀 Optimizaciones Avanzadas

### 1. Precarga de Rutas

```typescript
import { useRouter } from 'next/router'

const router = useRouter()

// Precargar ruta importante
useEffect(() => {
  router.prefetch('/about')
}, [router])
```

### 2. Cache Personalizado

```javascript
// En next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/api\.example\.com\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60 // 24 hours
        }
      }
    }
  ]
})
```

### 3. Push Notifications

```typescript
// Solicitar permisos
const requestNotificationPermission = async () => {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }
  return false
}

// Enviar notificación
const sendNotification = (title: string, options?: NotificationOptions) => {
  if ('serviceWorker' in navigator && 'Notification' in window) {
    navigator.serviceWorker.ready.then(registration => {
      registration.showNotification(title, options)
    })
  }
}
```

## 📊 Métricas y Analytics

### Core Web Vitals

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### PWA Metrics

- **Time to Interactive**: < 3.5s
- **First Contentful Paint**: < 1.5s
- **Speed Index**: < 3.0s

## 🐛 Troubleshooting

### Service Worker No Se Registra

```javascript
// Verificar en DevTools > Application > Service Workers
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(registration => console.log('SW registered'))
    .catch(error => console.log('SW registration failed'))
}
```

### Manifest No Se Detecta

1. Verifica que el archivo esté en `/public/manifest.json`
2. Revisa la sintaxis JSON
3. Confirma que esté enlazado en `_document.tsx`

### PWA No Se Instala

1. Debe servirse a través de HTTPS
2. Manifest debe ser válido
3. Service Worker debe estar registrado
4. Debe cumplir criterios de instalabilidad

## 📚 Recursos Adicionales

- [PWA Checklist](https://web.dev/pwa-checklist/)
- [Workbox Documentation](https://developers.google.com/web/tools/workbox)
- [Next.js PWA Examples](https://github.com/vercel/next.js/tree/canary/examples/progressive-web-app)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)

---

¡Tu PWA está lista para ofrecer una experiencia nativa en la web! 🚀 