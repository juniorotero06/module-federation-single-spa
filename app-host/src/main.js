// ============================================
// PUNTO DE ENTRADA DE LA APLICACIÓN HOST
// ============================================
// Este es el archivo principal que se ejecuta cuando la aplicación carga.
// Aquí se inicializa todo el sistema:
// 1. Se carga Vue
// 2. Se registran las aplicaciones remotas con Single-SPA
// 3. Se monta el componente principal del host (App.vue)
//
// Orden de ejecución:
// 1. Este archivo se ejecuta primero
// 2. Se carga Vue dinámicamente (lazy loading)
// 3. Se importa lifecycles.js (registra aplicaciones con Single-SPA)
// 4. Se importa App.vue (componente principal)
// 5. Se monta App.vue en el DOM
// ============================================

// ============================================
// PASO 1: Cargar Vue dinámicamente
// ============================================
// Usamos import() dinámico en lugar de import estático para:
// - Reducir el tamaño del bundle inicial
// - Cargar Vue solo cuando sea necesario
// - Mejorar el tiempo de carga inicial
// ============================================
import('vue').then(({ createApp }) => {
    // ============================================
    // PASO 2: Registrar aplicaciones con Single-SPA
    // ============================================
    // Es IMPORTANTE que lifecycles.js se importe ANTES de montar App.vue
    // porque Single-SPA necesita estar configurado antes de que el usuario
    // pueda navegar a las rutas de las aplicaciones remotas.
    //
    // lifecycles.js hace lo siguiente:
    // - Registra app-remote con Single-SPA
    // - Registra app-remote-rspack con Single-SPA
    // - Inicia Single-SPA con start()
    // ============================================
    import('./lifecycles.js').then(() => {
        // ============================================
        // PASO 3: Cargar y montar el componente principal
        // ============================================
        // App.vue es el componente principal del host que contiene:
        // - La barra de navegación
        // - Los contenedores donde Single-SPA montará las aplicaciones remotas
        // - La lógica de navegación
        // ============================================
        import('./App.vue').then(({ default: App }) => {
            // Crear una nueva instancia de aplicación Vue
            // createApp() es la función de Vue 3 para crear aplicaciones
            const app = createApp(App);
            
            // Montar la aplicación en el elemento con id="app"
            // Este elemento debe existir en public/index.html
            // mount() renderiza el componente y lo muestra en la página
            app.mount('#app');
            
            console.log('✅ Aplicación Host montada correctamente');
        });
    });
});
