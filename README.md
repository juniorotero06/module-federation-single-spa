# 🚀 Federación de Módulos (Module Federation) + Single-SPA

> **Repositorio:** `module-federation-single-spa-vue`  
> **Descripción:** Ejemplo completo de arquitectura de microfrontends usando Module Federation con Vue.js, Webpack y Rspack, integrado con Single-SPA para routing dinámico entre aplicaciones remotas.

Este proyecto demuestra cómo implementar **Module Federation** con Vue.js, utilizando Webpack y Rspack, **combinado con Single-SPA** para routing entre microfrontends. Es un ejemplo educativo que muestra cómo múltiples aplicaciones independientes pueden compartir código en tiempo de ejecución y cargarse en rutas distintas.

## 📚 ¿Qué es Module Federation?

**Module Federation** es una tecnología de Webpack 5 que permite que aplicaciones JavaScript independientes se comuniquen y compartan código dinámicamente en tiempo de ejecución. Es especialmente útil para arquitecturas de **microfrontends**.

### Ventajas principales:

- ✅ **Despliegue independiente**: Cada aplicación puede desplegarse sin afectar a las demás
- ✅ **Reutilización de código**: Compartir componentes y utilidades entre aplicaciones
- ✅ **Equipos independientes**: Cada equipo puede trabajar en su propia aplicación
- ✅ **Carga bajo demanda**: Los módulos se cargan solo cuando se necesitan
- ✅ **Compatibilidad**: Funciona con diferentes bundlers (Webpack, Rspack)

## 📁 Estructura del Proyecto

```
Fereacion de modulos/
│
├── app-host/              # 🏠 Aplicación Host (Principal)
│   ├── src/
│   │   ├── App.vue       # Componente principal con navegación y Single-SPA
│   │   ├── main.js       # Punto de entrada con Single-SPA
│   │   ├── lifecycles.js # Configuración de Single-SPA para módulos remotos
│   │   └── router.js     # Router simple para navegación
│   ├── webpack.config.js # Configuración de Webpack con Module Federation
│   └── package.json
│
├── app-remote/            # 📦 Aplicación Remota (Webpack)
│   ├── src/
│   │   ├── components/
│   │   │   └── RemoteButton.vue  # Componente expuesto
│   │   ├── utils.js              # Utilidades expuestas
│   │   ├── App.vue
│   │   └── main.js
│   ├── webpack.config.js # Configuración que EXPONE módulos
│   └── package.json
│
└── app-remote-rspack/     # ⚡ Aplicación Remota (Rspack)
    ├── src/
    │   ├── components/
    │   │   └── RspackButton.vue  # Componente expuesto
    │   ├── App.vue
    │   └── main.js
    ├── rspack.config.js   # Configuración Rspack que EXPONE módulos
    └── package.json
```

## 🎯 Aplicaciones del Proyecto

### 1. **app-host** (Puerto 8080)
Aplicación principal que **consume** módulos de las aplicaciones remotas usando **Single-SPA** para routing.

**Características:**
- Es la aplicación "host" que orquesta todo
- Usa **Single-SPA** para cargar módulos remotos en rutas distintas
- Carga módulos de `app-remote` y `app-remote-rspack` según la ruta
- Usa Webpack con Module Federation Plugin
- Puerto: **8080**
- **Rutas:**
  - `/` → Página de inicio del host
  - `/app-remote` → Carga RemoteButton desde app-remote
  - `/app-rspack` → Carga RspackButton desde app-remote-rspack

### 2. **app-remote** (Puerto 8081)
Aplicación remota que **expone** componentes y utilidades usando Webpack.

**Módulos expuestos:**
- `./RemoteButton` → Componente RemoteButton.vue
- `./utils` → Archivo utils.js

### 3. **app-remote-rspack** (Puerto 8082)
Aplicación remota que **expone** componentes usando Rspack (alternativa más rápida a Webpack).

**Módulos expuestos:**
- `./RspackButton` → Componente RspackButton.vue

## 🚀 Cómo Ejecutar el Proyecto

### Requisitos Previos

- Node.js (versión 16 o superior)
- npm o yarn

### Paso 1: Instalar Dependencias

Necesitas instalar las dependencias en cada aplicación:

```bash
# Instalar dependencias de app-host
cd app-host
npm install

# Instalar dependencias de app-remote
cd ../app-remote
npm install

# Instalar dependencias de app-remote-rspack
cd ../app-remote-rspack
npm install
```

### Paso 2: Ejecutar las Aplicaciones

**⚠️ IMPORTANTE:** Todas las aplicaciones deben ejecutarse **simultáneamente** para que Module Federation funcione correctamente.

Abre **3 terminales diferentes** (una para cada aplicación):

#### Terminal 1 - App Host (Puerto 8080)
```bash
cd app-host
npm run dev
```

#### Terminal 2 - App Remote (Puerto 8081)
```bash
cd app-remote
npm run dev
```

#### Terminal 3 - App Remote Rspack (Puerto 8082)
```bash
cd app-remote-rspack
npm run dev
```

### Paso 3: Acceder a la Aplicación

Una vez que todas las aplicaciones estén ejecutándose, abre tu navegador en:

```
http://localhost:8080
```

La aplicación host cargará automáticamente los módulos remotos desde los puertos 8081 y 8082.

## 📝 Comandos Disponibles

### App Host
```bash
npm run dev    # Inicia el servidor de desarrollo (puerto 8080)
npm run build  # Compila para producción
```

### App Remote
```bash
npm run dev    # Inicia el servidor de desarrollo (puerto 8081)
npm run build  # Compila para producción
```

### App Remote Rspack
```bash
npm run dev    # Inicia el servidor de desarrollo (puerto 8082)
npm run build  # Compila para producción
```

## 🎯 Single-SPA: Routing entre Microfrontends

### ¿Qué es Single-SPA?

**Single-SPA** es un framework JavaScript que permite que múltiples aplicaciones frontend coexistan en la misma página, cada una corriendo en su propio contexto. Se combina perfectamente con Module Federation para crear una arquitectura de microfrontends completa.

### ¿Por qué usar Single-SPA con Module Federation?

- ✅ **Routing inteligente**: Cada aplicación se carga solo cuando la ruta coincide
- ✅ **Carga bajo demanda**: Los módulos se cargan solo cuando se necesitan
- ✅ **Aislamiento**: Cada aplicación puede tener su propio estado y ciclo de vida
- ✅ **Navegación fluida**: Cambio de rutas sin recargar toda la página

### Cómo funciona en este proyecto

El proyecto integra Single-SPA con Module Federation de la siguiente manera:

1. **`src/lifecycles.js`**: Archivo principal de configuración de Single-SPA
   - Define las funciones de ciclo de vida (bootstrap, mount, unmount) para cada aplicación remota
   - Registra cada aplicación remota con `registerApplication()`
   - Define cuándo cada aplicación debe activarse usando `activeWhen()`
   - Inicia Single-SPA con `start()`

2. **`src/router.js`**: Router simple para navegación
   - Función `navigateTo()` para cambiar de ruta programáticamente
   - Función `getCurrentRoute()` para obtener la ruta actual
   - Maneja eventos de navegación del navegador

3. **`src/App.vue`**: Componente principal del host
   - Barra de navegación con botones para cada ruta
   - Contenedores `<div>` con IDs específicos donde Single-SPA montará los componentes
   - Lógica para mostrar/ocultar contenido según la ruta actual

4. **`src/main.js`**: Punto de entrada
   - Carga Vue dinámicamente
   - Importa `lifecycles.js` para registrar aplicaciones
   - Monta el componente `App.vue` en el DOM

### Rutas configuradas

- **`/`** → Página de inicio del host (sin aplicaciones remotas)
- **`/app-remote`** → Carga y muestra `RemoteButton` desde `app-remote` (Webpack)
- **`/app-rspack`** → Carga y muestra `RspackButton` desde `app-remote-rspack` (Rspack)

### Flujo completo de carga de una aplicación remota

1. Usuario hace clic en un botón de navegación o escribe una URL
2. `navigateTo()` cambia la URL usando `window.history.pushState()`
3. Se dispara el evento `popstate` que Single-SPA escucha
4. Single-SPA ejecuta `activeWhen()` para cada aplicación registrada
5. Si `activeWhen()` retorna `true`, Single-SPA ejecuta `app()` para obtener los lifecycles
6. Single-SPA llama a `bootstrap()` (una vez, la primera vez)
7. Single-SPA llama a `mount()` que:
   - Busca el contenedor en el DOM por ID
   - Carga el componente remoto usando Module Federation
   - Crea una instancia de Vue y monta el componente
8. Cuando el usuario navega a otra ruta, Single-SPA llama a `unmount()` para limpiar recursos

### Lifecycle de Single-SPA

Cada aplicación registrada tiene 3 funciones principales:

```javascript
{
  bootstrap: async () => {
    // Se ejecuta una vez cuando la app se carga por primera vez
  },
  mount: async (props) => {
    // Se ejecuta cuando la aplicación debe mostrarse
    // Aquí se monta el componente Vue
  },
  unmount: async () => {
    // Se ejecuta cuando la aplicación debe ocultarse
    // Aquí se desmonta el componente Vue
  }
}
```

## 🔧 Conceptos Clave de Module Federation

### 1. **Host y Remote**

- **Host**: La aplicación que consume módulos remotos (app-host)
- **Remote**: Las aplicaciones que exponen módulos (app-remote, app-remote-rspack)

### 2. **Exposes**

Define qué módulos una aplicación remota **expone** al exterior:

```javascript
exposes: {
  './RemoteButton': './src/components/RemoteButton.vue',
  './utils': './src/utils.js'
}
```

### 3. **Remotes**

Define qué aplicaciones remotas el host puede **consumir**:

```javascript
remotes: {
  app_remote: 'app_remote@http://localhost:8081/remoteEntry.js',
  app_remote_rspack: 'app_remote_rspack@http://localhost:8082/remoteEntry.js'
}
```

### 4. **Shared**

Define dependencias **compartidas** entre aplicaciones para evitar duplicación:

```javascript
shared: {
  vue: { 
    singleton: true,           // Solo una instancia
    eager: false,              // Carga perezosa
    requiredVersion: '3.5.22'  // Versión requerida
  },
  pinia: { singleton: true, eager: false }
}
```

**¿Por qué `singleton: true`?**
- Evita múltiples instancias de Vue/Pinia
- Todas las aplicaciones comparten la misma instancia
- Previene errores de compatibilidad

### 5. **remoteEntry.js**

Archivo generado automáticamente que contiene la "entrada remota". Este archivo expone los módulos para que otras aplicaciones los carguen.

## 💡 Cómo Usar Módulos Remotos

En la aplicación host, puedes importar módulos remotos como si fueran módulos locales:

```javascript
// Importar un componente remoto
import RemoteButton from 'app_remote/RemoteButton'
import RspackButton from 'app_remote_rspack/RspackButton'

// Importar utilidades
import { algunaFuncion } from 'app_remote/utils'
```

## 🔍 Diferencias entre Webpack y Rspack

### Webpack (app-host, app-remote)
- ✅ Estándar de la industria
- ✅ Amplio ecosistema de plugins
- ⚠️ Compilación más lenta

### Rspack (app-remote-rspack)
- ✅ **Mucho más rápido** (escrito en Rust)
- ✅ Compatible con la mayoría de plugins de Webpack
- ✅ Mejor rendimiento en desarrollo
- ⚠️ Menos plugins disponibles (aunque está creciendo)

**Nota:** Module Federation funciona perfectamente entre Webpack y Rspack gracias a `@module-federation/enhanced`.

## 🐛 Solución de Problemas

### Error: "Cannot find module 'app_remote/RemoteButton'"

**Solución:**
1. Verifica que `app-remote` esté ejecutándose en el puerto 8081
2. Verifica que el nombre en `remotes` coincida exactamente con el nombre en `app-remote`
3. Asegúrate de que `remoteEntry.js` esté accesible en `http://localhost:8081/remoteEntry.js`

### Error: "Multiple instances of Vue"

**Solución:**
- Asegúrate de que `shared.vue.singleton: true` esté configurado en todas las aplicaciones
- Verifica que la versión de Vue sea compatible en todas las apps

### Error: "Module not found: Can't resolve 'pinia'"

**Solución:**
- Instala `pinia` en la aplicación que muestra el error:
  ```bash
  npm install pinia
  ```

### Error: "single-spa loading function did not return a promise"

**Solución:**
- La función `app` en `registerApplication()` debe ser `async` o retornar una promesa
- Verifica que `app: async () => { ... }` esté correctamente definido en `lifecycles.js`

### Error: "No se encontró el contenedor"

**Solución:**
- Verifica que el `containerId` en `lifecycles.js` coincida exactamente con el `id` del elemento en `App.vue`
- Asegúrate de que el elemento esté visible (v-if debe ser true) antes de que Single-SPA intente montarlo

### Los cambios no se reflejan

**Solución:**
- Asegúrate de que todas las aplicaciones estén ejecutándose
- Refresca el navegador (Ctrl+F5 para limpiar caché)
- Verifica que el Hot Module Replacement (HMR) esté funcionando
- Si cambias la configuración de Single-SPA, es posible que necesites recargar completamente la página

## 📚 Recursos Adicionales

- [Documentación oficial de Module Federation](https://webpack.js.org/concepts/module-federation/)
- [Module Federation Enhanced](https://github.com/module-federation/module-federation)
- [Documentación de Rspack](https://rspack.dev/)
- [Documentación de Vue.js](https://vuejs.org/)
- [Documentación de Single-SPA](https://single-spa.js.org/)
- [Single-SPA Vue](https://single-spa.js.org/docs/ecosystem-vue)

## 📖 Archivos Principales Explicados

### app-host/src/lifecycles.js
Este es el archivo más importante para entender Single-SPA. Contiene:
- `createVueLifecycle()`: Función helper que crea los métodos de ciclo de vida (bootstrap, mount, unmount)
- `registerApplication()`: Registra cada aplicación remota con Single-SPA
- `start()`: Inicia Single-SPA después de registrar todas las aplicaciones

**Puntos clave:**
- Cada aplicación necesita un `name` único
- `app` debe retornar una promesa con los lifecycles
- `activeWhen` determina en qué rutas se activa la aplicación
- Los IDs de los contenedores deben coincidir entre `lifecycles.js` y `App.vue`

### app-host/src/router.js
Router simple que maneja la navegación:
- `navigateTo(path)`: Cambia la URL y dispara el evento que Single-SPA escucha
- `getCurrentRoute()`: Obtiene la ruta actual del navegador

### app-host/src/App.vue
Componente principal con:
- Navegación entre rutas
- Contenedores donde Single-SPA monta los componentes remotos
- Lógica para mostrar/ocultar contenido según la ruta

**Importante:** Los IDs de los contenedores (`single-spa-application:app-remote`, etc.) deben coincidir con los `containerId` en `lifecycles.js`.

## 🎓 Aprendizaje

Este proyecto está diseñado para aprender:

1. ✅ Cómo configurar Module Federation con Webpack
2. ✅ Cómo configurar Module Federation con Rspack
3. ✅ Cómo hacer que diferentes bundlers trabajen juntos
4. ✅ Conceptos de arquitectura de microfrontends
5. ✅ Compartir dependencias entre aplicaciones
6. ✅ Exponer y consumir módulos remotos
7. ✅ **Integrar Single-SPA con Module Federation**
8. ✅ **Routing entre microfrontends**
9. ✅ **Ciclo de vida de aplicaciones con Single-SPA**
10. ✅ **Combinar diferentes tecnologías (Webpack, Rspack, Vue)**
11. ✅ **Lazy loading de aplicaciones remotas**
12. ✅ **Gestión de estado entre microfrontends**

## 📄 Licencia

Este proyecto es educativo y está disponible para fines de aprendizaje.

---

**¡Disfruta explorando Module Federation!** 🚀

