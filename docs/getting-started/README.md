# Guía de Inicio Rápido

Esta guía te ayudará a configurar y ejecutar PapaPWA en tu entorno de desarrollo local.

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 18 o superior)
- **npm** (viene con Node.js) o **yarn**
- **Git** para clonar el repositorio
- Un editor de código (recomendamos VS Code)

### Verificar Instalaciones

```bash
# Verificar Node.js
node --version
# Debería mostrar v18.x.x o superior

# Verificar npm
npm --version
# Debería mostrar 8.x.x o superior
```

## 🚀 Instalación

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd papapwa
```

### 2. Instalar Dependencias

```bash
# Con npm
npm install

# O con yarn
yarn install
```

### 3. Ejecutar en Modo Desarrollo

```bash
# Con npm
npm run dev

# O con yarn
yarn dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🛠️ Scripts Disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| Desarrollo | `npm run dev` | Inicia el servidor de desarrollo |
| Build | `npm run build` | Construye la aplicación para producción |
| Start | `npm run start` | Inicia el servidor de producción |
| Lint | `npm run lint` | Ejecuta ESLint para revisar el código |

## 📁 Estructura del Proyecto

```
papapwa/
├── docs/                  # Documentación
├── pages/                 # Páginas de Next.js
│   ├── _app.tsx          # App principal
│   ├── _document.tsx     # Documento HTML
│   ├── index.tsx         # Página de inicio
│   └── about.tsx         # Página "Acerca de"
├── styles/               # Estilos CSS
│   ├── globals.css       # Estilos globales
│   └── *.module.css      # Estilos modulares
├── public/               # Archivos estáticos
│   ├── icons/           # Iconos PWA
│   ├── manifest.json    # Manifiesto PWA
│   └── favicon.ico      # Favicon
├── next.config.js        # Configuración Next.js
├── tsconfig.json         # Configuración TypeScript
└── package.json          # Dependencias
```

## 🔧 Configuración del Editor

### VS Code (Recomendado)

Instala estas extensiones para una mejor experiencia:

- **ES7+ React/Redux/React-Native snippets**
- **TypeScript Importer**
- **Prettier - Code formatter**
- **ESLint**
- **Auto Rename Tag**
- **Bracket Pair Colorizer**

### Configuración de VS Code

Crea `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.preferences.importModuleSpecifier": "relative",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  }
}
```

## 🌐 Acceso desde Dispositivos Móviles

Para probar la PWA en dispositivos móviles:

### 1. Obtener tu IP Local

```bash
# En Windows
ipconfig

# En macOS/Linux
ifconfig
```

### 2. Acceder desde el Móvil

Abre `http://TU_IP:3000` en el navegador móvil

### 3. Instalar la PWA

1. Abre el menú del navegador
2. Selecciona "Agregar a pantalla de inicio"
3. Confirma la instalación

## ✅ Verificar la Instalación

### 1. Página Principal
- Debe cargar sin errores
- Los estilos deben aplicarse correctamente
- La navegación debe funcionar

### 2. PWA Features
- El manifest debe ser válido
- Los service workers deben registrarse
- Debe aparecer el prompt de instalación

### 3. Responsive Design
- Debe verse bien en diferentes tamaños de pantalla
- Los elementos táctiles deben ser accesibles

## 🐛 Problemas Comunes

### Puerto 3000 en Uso

```bash
# Cambiar puerto
npm run dev -- -p 3001
```

### Errores de Dependencias

```bash
# Limpiar cache y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Problemas de TypeScript

```bash
# Verificar configuración
npm run lint
```

## 📚 Próximos Pasos

Una vez que tengas la aplicación funcionando:

1. 📖 Lee la [Documentación de Arquitectura](../architecture/README.md)
2. 🎨 Explora la [Guía de UI/UX](../ui-ux/README.md)
3. 📱 Aprende sobre [PWA Features](../pwa/README.md)
4. 🚀 Configura el [Despliegue](../deployment/README.md)

## 💡 Consejos

- Usa las herramientas de desarrollo del navegador para debuggear
- Instala React Developer Tools para inspeccionar componentes
- Mantén las dependencias actualizadas regularmente
- Usa Git para versionar tus cambios

¡Felicidades! Ya tienes PapaPWA funcionando en tu entorno local. 🎉 