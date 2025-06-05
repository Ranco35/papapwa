# UI/UX Design - Interfaz Optimizada para Móviles

Esta documentación cubre el sistema de diseño, componentes y mejores prácticas de UX implementadas en PapaPWA.

## 🎨 Sistema de Diseño

### Paleta de Colores

```css
/* Colores Principales */
--primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--primary-blue: #667eea;
--primary-purple: #764ba2;

/* Colores de Superficie */
--surface-glass: rgba(255, 255, 255, 0.95);
--surface-overlay: rgba(255, 255, 255, 0.1);
--surface-border: rgba(255, 255, 255, 0.2);

/* Colores de Texto */
--text-primary: #333333;
--text-secondary: #666666;
--text-light: rgba(255, 255, 255, 0.9);

/* Estados */
--shadow-light: 0 8px 32px rgba(0, 0, 0, 0.1);
--shadow-medium: 0 12px 40px rgba(0, 0, 0, 0.15);
--shadow-button: 0 4px 15px rgba(102, 126, 234, 0.4);
```

### Tipografía

```css
/* Font Stack */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;

/* Escalas de Tamaño */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */

/* Responsive con clamp() */
--title-size: clamp(2rem, 5vw, 3.5rem);
--subtitle-size: clamp(1rem, 3vw, 1.5rem);
```

### Espaciado

```css
/* Sistema de Espaciado (8px base) */
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-5: 1.25rem;  /* 20px */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-10: 2.5rem;  /* 40px */
--space-12: 3rem;    /* 48px */
```

## 📱 Mobile-First Design

### Breakpoints

```css
/* Mobile First Approach */
/* Base: 320px - 767px (Mobile) */

@media (min-width: 768px) {
  /* Tablet: 768px - 1023px */
}

@media (min-width: 1024px) {
  /* Desktop: 1024px+ */
}

/* Specific Mobile Optimizations */
@media (max-width: 480px) {
  /* Small Mobile: < 480px */
}
```

### Touch Targets

```css
/* Minimum Touch Target: 44px x 44px */
.touch-target {
  min-height: 44px;
  min-width: 44px;
  padding: 12px 24px;
}

/* Button Optimizations */
.button {
  padding: 12px 24px;
  border-radius: 25px;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

/* Touch Feedback */
@media (hover: none) and (pointer: coarse) {
  .button:active {
    transform: scale(0.95);
  }
}
```

## 🎭 Glassmorphism Design

### Efectos de Cristal

```css
.glass-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.glass-overlay {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}
```

### Gradientes

```css
/* Fondo Principal */
.gradient-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Botones */
.gradient-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.gradient-button:hover {
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}
```

## 🧩 Componentes UI

### Cards

```tsx
// Card Component
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, hover = true }) => {
  return (
    <div className={`
      bg-white/95 backdrop-blur-lg border border-white/20 
      rounded-3xl p-8 shadow-lg transition-all duration-300
      ${hover ? 'hover:transform hover:-translate-y-2 hover:shadow-xl' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};
```

### Buttons

```tsx
// Button Component
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  onClick,
  disabled = false 
}) => {
  const baseClasses = "font-semibold rounded-full transition-all duration-300 touch-manipulation";
  
  const variants = {
    primary: "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl",
    secondary: "bg-white/10 text-white border border-white/20 hover:bg-white/20",
    ghost: "text-blue-600 hover:bg-blue-50"
  };
  
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};
```

### Navigation

```tsx
// Navigation Component
const Navigation: React.FC = () => {
  return (
    <nav className="text-center p-4 bg-white/5">
      <Link href="/about" className="
        inline-block text-white/90 font-medium px-6 py-3 
        rounded-full bg-white/10 border border-white/20 
        transition-all duration-300 hover:bg-white/20 
        hover:-translate-y-1 hover:shadow-lg
      ">
        Acerca de
      </Link>
    </nav>
  );
};
```

## 📐 Layout Patterns

### Grid System

```css
/* Responsive Grid */
.responsive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

/* Mobile Adjustments */
@media (max-width: 768px) {
  .responsive-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}
```

### Container

```css
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

@media (max-width: 768px) {
  .container {
    padding: 0 1rem;
  }
}
```

## 🎯 UX Principles

### 1. Touch-First Design

- **Minimum touch targets**: 44px x 44px
- **Adequate spacing**: Evitar elementos muy juntos
- **Visual feedback**: Animaciones en tap/click
- **Gesture support**: Swipe, pinch, scroll

### 2. Performance UX

```tsx
// Lazy Loading Images
const LazyImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  return (
    <img 
      src={src} 
      alt={alt}
      loading="lazy"
      className="transition-opacity duration-300"
    />
  );
};

// Skeleton Loading
const SkeletonCard: React.FC = () => {
  return (
    <div className="animate-pulse">
      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
    </div>
  );
};
```

### 3. Accessibility

```tsx
// Accessible Button
const AccessibleButton: React.FC<{
  children: React.ReactNode;
  onClick: () => void;
  ariaLabel?: string;
}> = ({ children, onClick, ariaLabel }) => {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    >
      {children}
    </button>
  );
};
```

### 4. Loading States

```tsx
// Loading Button
const LoadingButton: React.FC<{
  loading: boolean;
  children: React.ReactNode;
  onClick: () => void;
}> = ({ loading, children, onClick }) => {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="relative"
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      <span className={loading ? 'opacity-0' : 'opacity-100'}>
        {children}
      </span>
    </button>
  );
};
```

## 🌟 Animations & Transitions

### Micro-interactions

```css
/* Hover Effects */
.hover-lift {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

/* Button Press */
.button-press {
  transition: transform 0.1s ease;
}

.button-press:active {
  transform: scale(0.95);
}

/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.6s ease-out;
}
```

### Page Transitions

```tsx
// Page Transition Component
import { motion } from 'framer-motion';

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};
```

## 📱 Mobile Optimizations

### Safe Areas

```css
/* iOS Safe Areas */
.safe-area-top {
  padding-top: env(safe-area-inset-top);
}

.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}

/* Full Height on Mobile */
.mobile-full-height {
  min-height: 100vh;
  min-height: -webkit-fill-available;
}
```

### Scroll Behavior

```css
/* Smooth Scrolling */
html {
  scroll-behavior: smooth;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}
```

### Touch Optimizations

```css
/* Disable tap highlight */
* {
  -webkit-tap-highlight-color: transparent;
}

/* Improve touch scrolling */
body {
  -webkit-overflow-scrolling: touch;
  touch-action: manipulation;
}

/* Prevent zoom on input focus */
input, select, textarea {
  font-size: 16px;
}
```

## 🎨 Dark Mode Support

```css
/* CSS Variables for Theming */
:root {
  --bg-primary: #ffffff;
  --text-primary: #333333;
  --surface: rgba(255, 255, 255, 0.95);
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #1a1a1a;
    --text-primary: #ffffff;
    --surface: rgba(0, 0, 0, 0.95);
  }
}
```

## 📊 Performance Guidelines

### CSS Optimization

- Usa `transform` y `opacity` para animaciones
- Evita `box-shadow` en elementos que se animan
- Prefiere `will-change` para elementos que van a cambiar
- Usa `contain` para aislar cambios de layout

### Image Optimization

```tsx
// Next.js Image Component
import Image from 'next/image';

const OptimizedImage: React.FC<{
  src: string;
  alt: string;
  width: number;
  height: number;
}> = ({ src, alt, width, height }) => {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,..."
      priority={false}
    />
  );
};
```

## 🧪 Testing UI/UX

### Visual Testing

```bash
# Lighthouse para performance
lighthouse http://localhost:3000

# Accessibility testing
npm install -g @axe-core/cli
axe http://localhost:3000
```

### Device Testing

- **iOS Safari**: Simulador de Xcode
- **Android Chrome**: Android Studio Emulator
- **Real Devices**: BrowserStack o dispositivos físicos

### Responsive Testing

```css
/* Debug Responsive */
.debug-responsive::before {
  content: 'Mobile';
  position: fixed;
  top: 0;
  right: 0;
  background: red;
  color: white;
  padding: 4px 8px;
  z-index: 9999;
}

@media (min-width: 768px) {
  .debug-responsive::before {
    content: 'Tablet';
    background: orange;
  }
}

@media (min-width: 1024px) {
  .debug-responsive::before {
    content: 'Desktop';
    background: green;
  }
}
```

---

¡Tu interfaz está optimizada para ofrecer la mejor experiencia móvil! 📱✨ 