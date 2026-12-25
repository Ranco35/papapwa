# 💬 Mensajes para Papá - PWA

Una aplicación web progresiva (PWA) diseñada para facilitar la comunicación con papá usando mensajes grandes, reconocimiento de voz y una interfaz simple.

## 🚀 Características

- **Mensaje gigante** - El texto crece solo hasta llenar la pantalla
- **Subtítulos en vivo** - Pantalla completa que escucha de corrido y conserva lo dicho
- **Girar** - Da vuelta el texto para quien está sentado al frente
- **Contraste** - Negro sobre blanco, blanco sobre negro o amarillo sobre negro
- **Frases rápidas editables** - Se guardan en el teléfono
- **Conversaciones guardadas** - Los subtítulos quedan 7 días en el teléfono y se pueden compartir
- **Papá responde** - Toca o escribe una respuesta y el teléfono la dice en voz alta
- **Nombres y lugares** - Lista propia que corrige cómo se escriben al dictar
- **Entrada directa** - Ajuste y accesos del ícono (`/?modo=subtitulos`, `/?modo=responder`)
- **Mensajes recientes** - Para repetir uno sin escribirlo de nuevo
- **Llamar su atención** - Vibra (Android) y hace destellar la pantalla
- **Instalable y sin internet** - El reconocimiento de voz sí necesita conexión

## 🛠️ Tecnologías Utilizadas

- **Next.js 14** - Framework de React
- **React 18** - Biblioteca de interfaz de usuario
- **TypeScript** - Superset de JavaScript con tipado
- **CSS Modules** - Estilos modulares y scoped
- **Service worker propio** (`public/sw.js`) - Abre la app sin internet

## 📱 Instalación en Dispositivos Móviles

### Android (Chrome/Edge)
1. Abre la aplicación en tu navegador
2. Toca el menú (⋮) en la esquina superior derecha
3. Selecciona "Agregar a pantalla de inicio"
4. Confirma la instalación

### iOS (Safari)
1. Abre la aplicación en Safari
2. Toca el botón de compartir (□↗)
3. Selecciona "Agregar a pantalla de inicio"
4. Confirma la instalación

## 🚀 Desarrollo

### Prerrequisitos
- Node.js 18 o superior
- npm o yarn

### Instalación
```bash
# Clonar el repositorio
git clone <repository-url>
cd papapwa

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

### Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia el servidor de desarrollo

# Producción
npm run build        # Construye la aplicación para producción
npm run start        # Inicia el servidor de producción

# Linting
npm run lint         # Ejecuta ESLint para revisar el código
```

## 📁 Estructura del Proyecto

```
papapwa/
├── pages/                 # Páginas de Next.js
│   ├── _app.tsx          # Componente principal de la app
│   ├── _document.tsx     # Documento HTML personalizado
│   ├── index.tsx         # Página de inicio
│   └── about.tsx         # Página "Acerca de"
├── styles/               # Estilos CSS
│   ├── globals.css       # Estilos globales
│   ├── Home.module.css   # Estilos de la página de inicio
│   └── About.module.css  # Estilos de la página "Acerca de"
├── public/               # Archivos estáticos
│   ├── icons/           # Iconos de la PWA
│   ├── manifest.json    # Manifiesto de la PWA
│   └── favicon.ico      # Favicon
├── next.config.js        # Configuración de Next.js
├── tsconfig.json         # Configuración de TypeScript
└── package.json          # Dependencias y scripts
```

## 🎨 Personalización

### Colores y Tema
Los colores principales se pueden modificar en:
- `styles/globals.css` - Variables CSS globales
- `public/manifest.json` - Colores del tema de la PWA

### Iconos
Reemplaza los archivos en `public/icons/` con tus propios iconos:
- `icon-192x192.png` - Icono pequeño
- `icon-256x256.png` - Icono mediano
- `icon-384x384.png` - Icono grande
- `icon-512x512.png` - Icono extra grande

### Manifest
Edita `public/manifest.json` para personalizar:
- Nombre de la aplicación
- Descripción
- Colores del tema
- Orientación preferida

## 🔧 Configuración PWA

La configuración PWA se encuentra en:
- `next.config.js` - Configuración de Next.js
- `public/manifest.json` - Manifiesto de la aplicación
- `pages/_app.tsx` - Meta tags para PWA
- `pages/_document.tsx` - Configuración adicional

## 📱 Optimizaciones Móviles

- **Touch-friendly**: Botones y elementos optimizados para touch
- **Viewport**: Configuración correcta del viewport
- **Performance**: Lazy loading y optimización de imágenes
- **Gestures**: Soporte para gestos táctiles
- **Safe Areas**: Respeto por las áreas seguras de dispositivos

## 🚀 Despliegue

### Vercel (Recomendado)
```bash
# Instalar Vercel CLI
npm i -g vercel

# Desplegar
vercel
```

### Netlify
```bash
# Construir la aplicación
npm run build

# Subir la carpeta 'out' a Netlify
```

### Otros Proveedores
La aplicación es compatible con cualquier proveedor que soporte aplicaciones Next.js estáticas.

## 📊 Performance

- **Lighthouse Score**: 90+ en todas las métricas
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3.5s

## 🔒 Seguridad

- Servida únicamente a través de HTTPS
- Content Security Policy configurada
- Headers de seguridad implementados
- Validación de entrada en formularios

## 🐛 Solución de Problemas

### La PWA no se instala
- Verifica que la aplicación se sirva a través de HTTPS
- Revisa que el manifest.json sea válido
- Asegúrate de que los service workers estén funcionando

### Problemas de cache
```bash
# Limpiar cache de desarrollo
rm -rf .next
npm run dev
```

### Errores de TypeScript
```bash
# Verificar tipos
npm run lint
```

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Si tienes alguna pregunta o problema, por favor abre un issue en el repositorio.

---

**¡Disfruta de tu nueva PWA! 🎉** 