// ============================================
// CONFIGURACIÓN DE SINGLE-SPA
// ============================================
// Este archivo es el corazón de la integración entre Single-SPA y Module Federation.
// Aquí se registran las aplicaciones remotas para que Single-SPA pueda:
// 1. Detectar cuándo debe cargar cada aplicación (basado en la ruta)
// 2. Cargar el componente remoto usando Module Federation
// 3. Montar/desmontar el componente Vue en el DOM cuando sea necesario
//
// ¿Qué es Single-SPA?
// Single-SPA es un framework que permite que múltiples aplicaciones frontend
// coexistan en la misma página, cada una corriendo en su propio contexto.
// Se combina con Module Federation para crear una arquitectura de microfrontends.
// ============================================

import { registerApplication, start } from 'single-spa';

// ============================================
// FUNCIÓN PARA CREAR LIFECYCLE DE SINGLE-SPA DESDE COMPONENTE VUE
// ============================================
// Esta función crea un objeto con los métodos que Single-SPA necesita para
// gestionar el ciclo de vida de una aplicación Vue remota.
//
// Parámetros:
//   - componentLoader: Función asíncrona que carga el componente remoto usando Module Federation
//   - containerId: ID del elemento DOM donde se montará el componente
//
// Retorna: Objeto con métodos bootstrap, mount y unmount
// ============================================
function createVueLifecycle(componentLoader, containerId) {
  // Variable para almacenar la instancia de la aplicación Vue
  // Se usa para poder desmontarla cuando sea necesario
  let app = null;

  // Retornar objeto con los métodos del ciclo de vida que Single-SPA requiere
  return {
    // ============================================
    // BOOTSTRAP: Inicialización
    // ============================================
    // Se ejecuta UNA SOLA VEZ cuando la aplicación se carga por primera vez.
    // Aquí puedes hacer configuraciones iniciales, pero generalmente no es necesario.
    // Single-SPA espera que esta función retorne una promesa o undefined.
    // ============================================
    bootstrap: async () => {
      console.log(`🚀 Bootstrap: Cargando aplicación en ${containerId}...`);
      // En este caso, no necesitamos hacer nada en bootstrap,
      // pero podemos agregar lógica de inicialización si es necesario
    },

    // ============================================
    // MOUNT: Montar la aplicación
    // ============================================
    // Se ejecuta cuando la ruta coincide y la aplicación debe mostrarse.
    // Aquí es donde:
    // 1. Obtenemos el contenedor del DOM
    // 2. Cargamos Vue dinámicamente (para evitar cargarlo antes de tiempo)
    // 3. Cargamos el componente remoto usando Module Federation
    // 4. Creamos una instancia de Vue y montamos el componente
    // ============================================
    mount: async (props) => {
      console.log(`📦 Mount: Montando aplicación en ${containerId}...`);
      
      // Paso 1: Obtener el elemento del DOM donde se montará el componente
      // El containerId debe coincidir con el ID del elemento en App.vue
      const domElement = document.getElementById(containerId);
      if (!domElement) {
        console.error(`❌ Error: No se encontró el contenedor con ID: ${containerId}`);
        console.error(`💡 Asegúrate de que existe un elemento con id="${containerId}" en App.vue`);
        return;
      }
      
      // Paso 2: Limpiar cualquier contenido previo en el contenedor
      // Esto es importante para evitar conflictos si el componente se monta varias veces
      domElement.innerHTML = '';
      
      // Paso 3: Cargar Vue dinámicamente
      // Usamos import() dinámico para cargar Vue solo cuando sea necesario (lazy loading)
      // Esto reduce el tamaño del bundle inicial
      const { createApp, h } = await import('vue');
      
      // Paso 4: Cargar el componente remoto usando Module Federation
      // componentLoader es una función que hace el import() del módulo remoto
      // Ejemplo: await import('app_remote/RemoteButton')
      const module = await componentLoader();
      
      // Los módulos pueden exportar el componente de diferentes formas:
      // - module.default: Si el componente es la exportación por defecto
      // - module: Si el componente está en la raíz del módulo
      const component = module.default || module;
      
      // Paso 5: Crear una instancia de Vue con el componente remoto
      // createApp() crea una nueva instancia de aplicación Vue
      // h() es la función render de Vue que crea elementos virtuales
      app = createApp({
        render: () => h(component)
      });
      
      // Paso 6: Montar la aplicación Vue en el elemento del DOM
      // Esto renderiza el componente y lo muestra en la página
      app.mount(domElement);
      
      console.log(`✅ Aplicación montada correctamente en ${containerId}`);
    },

    // ============================================
    // UNMOUNT: Desmontar la aplicación
    // ============================================
    // Se ejecuta cuando la ruta cambia y la aplicación ya no debe mostrarse.
    // Aquí debemos:
    // 1. Desmontar la instancia de Vue para limpiar recursos
    // 2. Limpiar el contenedor del DOM
    // Esto es importante para evitar memory leaks
    // ============================================
    unmount: async () => {
      console.log(`🗑️ Unmount: Desmontando aplicación de ${containerId}...`);
      
      // Si existe una instancia de Vue, desmontarla
      // unmount() elimina todos los event listeners, watchers, etc.
      if (app) {
        app.unmount();
        app = null; // Limpiar la referencia para liberar memoria
      }
      
      // Limpiar el contenedor del DOM
      // Esto asegura que no queden elementos residuales
      const domElement = document.getElementById(containerId);
      if (domElement) {
        domElement.innerHTML = '';
      }
      
      console.log(`✅ Aplicación desmontada correctamente de ${containerId}`);
    }
  };
}

// ============================================
// REGISTRO DE APLICACIÓN REMOTA: app-remote
// ============================================
// Registra la aplicación remota "app-remote" con Single-SPA.
// Esta aplicación se cargará cuando la ruta sea /app-remote
//
// Flujo:
// 1. Usuario navega a /app-remote
// 2. Single-SPA detecta que activeWhen() retorna true
// 3. Ejecuta app() para obtener los lifecycles
// 4. Llama a bootstrap() (una vez)
// 5. Llama a mount() para mostrar el componente
// 6. Cuando el usuario navega a otra ruta, llama a unmount()
// ============================================
registerApplication({
  // Nombre único de la aplicación (debe coincidir con el nombre en webpack.config.js)
  name: 'app-remote',
  
  // ============================================
  // FUNCIÓN APP: Carga los lifecycles
  // ============================================
  // Esta función DEBE retornar una promesa que resuelve con los lifecycles,
  // o los lifecycles directamente.
  // Single-SPA la ejecuta cuando necesita cargar la aplicación.
  // ============================================
  app: async () => {
    // Retornar los lifecycles usando nuestra función helper
    // createVueLifecycle() crea un objeto con bootstrap, mount y unmount
    return createVueLifecycle(
      // componentLoader: Función que carga el componente remoto
      // Usa Module Federation para importar el componente desde app-remote
      // 'app_remote/RemoteButton' es el nombre que definimos en webpack.config.js
      async () => {
        // Este import() es especial: no es un import normal de Node.js
        // Es un import que Module Federation intercepta y redirige al remoteEntry.js
        // de app-remote (http://localhost:8081/remoteEntry.js)
        const module = await import('app_remote/RemoteButton');
        return module;
      },
      // containerId: ID del elemento DOM donde se montará el componente
      // Este ID debe coincidir con el id del div en App.vue
      'single-spa-application:app-remote'
    );
  },
  
  // ============================================
  // FUNCIÓN ACTIVEWHEN: Determina cuándo activar la app
  // ============================================
  // Esta función se ejecuta cada vez que la ruta cambia.
  // Retorna true si la aplicación debe estar activa en esa ruta.
  // ============================================
  activeWhen: (location) => {
    // Retornar true si la ruta es exactamente /app-remote
    // o si comienza con /app-remote/ (para sub-rutas)
    return location.pathname === '/app-remote' || location.pathname.startsWith('/app-remote/');
  }
});

// ============================================
// REGISTRO DE APLICACIÓN REMOTA: app-remote-rspack
// ============================================
// Registra la aplicación remota "app-remote-rspack" con Single-SPA.
// Esta aplicación se cargará cuando la ruta sea /app-rspack
//
// Nota: Esta aplicación usa Rspack en lugar de Webpack, pero funciona
// exactamente igual gracias a Module Federation Enhanced.
// ============================================
registerApplication({
  // Nombre único de la aplicación (debe coincidir con el nombre en rspack.config.js)
  name: 'app-remote-rspack',
  
  // Función que retorna los lifecycles de Single-SPA
  app: async () => {
    return createVueLifecycle(
      // Cargar el componente RspackButton desde app-remote-rspack
      // 'app_remote_rspack/RspackButton' es el nombre que definimos en rspack.config.js
      async () => {
        // Module Federation cargará este módulo desde http://localhost:8082/remoteEntry.js
        const module = await import('app_remote_rspack/RspackButton');
        return module;
      },
      // ID del contenedor donde se montará el componente
      'single-spa-application:app-remote-rspack'
    );
  },
  
  // Función que determina cuándo activar esta aplicación
  activeWhen: (location) => {
    // Activar cuando la ruta sea /app-rspack o /app-rspack/...
    return location.pathname === '/app-rspack' || location.pathname.startsWith('/app-rspack/');
  }
});

// ============================================
// INICIALIZAR SINGLE-SPA
// ============================================
// Una vez que todas las aplicaciones están registradas,
// debemos llamar a start() para que Single-SPA comience a funcionar.
//
// IMPORTANTE: start() debe llamarse DESPUÉS de registrar todas las aplicaciones.
// ============================================
start({
  // urlRerouteOnly: true
  // Solo reroutea cuando la URL cambia realmente, no en eventos de navegación programáticos.
  // Esto mejora el rendimiento y evita loops infinitos.
  urlRerouteOnly: true,
  
  // logLevel: 'warn'
  // Nivel de logging para debugging. Opciones: 'warn', 'error', 'debug', 'info'
  // 'warn' muestra solo advertencias y errores, no información de debug
  logLevel: 'warn'
});

console.log('✅ Single-SPA iniciado correctamente');
console.log('📋 Aplicaciones registradas:');
console.log('   - app-remote (ruta: /app-remote)');
console.log('   - app-remote-rspack (ruta: /app-rspack)');

