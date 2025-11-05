<template>
    <!-- ============================================
         CONTENEDOR PRINCIPAL DE LA APLICACIÓN HOST
         ============================================
         Este div es el contenedor raíz de toda la aplicación host.
         Contiene la navegación y el área donde se muestran las aplicaciones remotas.
         ============================================ -->
    <div id="host-app">
        <!-- ============================================
             BARRA DE NAVEGACIÓN
             ============================================
             Esta barra permite navegar entre las diferentes rutas:
             - / : Página de inicio
             - /app-remote : Carga RemoteButton desde app-remote
             - /app-rspack : Carga RspackButton desde app-remote-rspack
             ============================================ -->
        <nav class="navbar">
            <h1>🏠 Host App - Single-SPA + Module Federation</h1>
            <div class="nav-links">
                <!-- Botón para navegar a la página de inicio -->
                <button 
                    @click="navigateTo('/')" 
                    :class="{ active: currentRoute === '/' }"
                    class="nav-button"
                >
                    🏠 Inicio
                </button>
                
                <!-- Botón para navegar a /app-remote -->
                <!-- Cuando se hace clic, Single-SPA detecta el cambio de ruta -->
                <!-- y carga automáticamente el componente RemoteButton -->
                <button 
                    @click="navigateTo('/app-remote')" 
                    :class="{ active: currentRoute === '/app-remote' }"
                    class="nav-button"
                >
                    📦 App Remote (Webpack)
                </button>
                
                <!-- Botón para navegar a /app-rspack -->
                <!-- Similar al anterior, pero carga RspackButton desde app-remote-rspack -->
                <button 
                    @click="navigateTo('/app-rspack')" 
                    :class="{ active: currentRoute === '/app-rspack' }"
                    class="nav-button"
                >
                    ⚡ App Rspack
                </button>
            </div>
        </nav>

        <!-- ============================================
             CONTENIDO PRINCIPAL
             ============================================
             Aquí se muestra el contenido según la ruta actual.
             Vue usa v-if para mostrar/ocultar secciones basado en currentRoute.
             ============================================ -->
        <main class="main-content">
            <!-- ============================================
                 PÁGINA DE INICIO (Ruta: /)
                 ============================================
                 Se muestra cuando currentRoute === '/'
                 Esta es la página principal del host que explica el proyecto.
                 ============================================ -->
            <div v-if="currentRoute === '/'" class="home-page">
                <h2>Bienvenido a la Aplicación Host</h2>
                <p>Esta es la aplicación principal que usa Single-SPA para cargar módulos remotos.</p>
                
                <!-- Tarjetas informativas sobre las aplicaciones remotas -->
                <div class="info-cards">
                    <div class="card">
                        <h3>📦 App Remote</h3>
                        <p>Aplicación remota construida con Webpack</p>
                        <p><strong>Puerto:</strong> 8081</p>
                        <p><strong>Ruta:</strong> <code>/app-remote</code></p>
                        <button @click="navigateTo('/app-remote')" class="card-button">
                            Ver App Remote
                        </button>
                    </div>
                    
                    <div class="card">
                        <h3>⚡ App Rspack</h3>
                        <p>Aplicación remota construida con Rspack</p>
                        <p><strong>Puerto:</strong> 8082</p>
                        <p><strong>Ruta:</strong> <code>/app-rspack</code></p>
                        <button @click="navigateTo('/app-rspack')" class="card-button">
                            Ver App Rspack
                        </button>
                    </div>
                </div>

                <!-- Demostración de uso de utilidades compartidas -->
                <div class="utils-demo">
                    <h3>Utilidades compartidas</h3>
                    <!-- message viene de app-remote/utils usando Module Federation -->
                    <!-- Esto demuestra que puedes compartir no solo componentes, sino funciones -->
                    <p>{{ message }}</p>
                </div>
            </div>

            <!-- ============================================
                 CONTENEDOR PARA APP REMOTE
                 ============================================
                 Este div es donde Single-SPA montará el componente RemoteButton.
                 
                 IMPORTANTE: El id debe coincidir exactamente con el containerId
                 que se pasa a createVueLifecycle() en lifecycles.js
                 
                 Flujo:
                 1. Usuario navega a /app-remote
                 2. currentRoute se actualiza a '/app-remote'
                 3. v-if hace que este div aparezca en el DOM
                 4. Single-SPA detecta que activeWhen() retorna true para app-remote
                 5. Single-SPA llama a mount() del lifecycle
                 6. mount() busca este elemento por ID y monta RemoteButton aquí
                 ============================================ -->
            <div 
                v-if="currentRoute === '/app-remote'" 
                id="single-spa-application:app-remote"
                class="remote-app-container"
            >
                <!-- Mensaje de carga que se muestra antes de que Single-SPA monte el componente -->
                <!-- Una vez que mount() se ejecuta, este contenido será reemplazado por RemoteButton -->
                <div class="loading">Cargando App Remote...</div>
            </div>

            <!-- ============================================
                 CONTENEDOR PARA APP REMOTE RSPACK
                 ============================================
                 Similar al anterior, pero para app-remote-rspack.
                 Single-SPA montará RspackButton aquí cuando la ruta sea /app-rspack.
                 ============================================ -->
            <div 
                v-if="currentRoute === '/app-rspack'" 
                id="single-spa-application:app-remote-rspack"
                class="remote-app-container"
            >
                <!-- Mensaje de carga que se reemplazará por RspackButton -->
                <div class="loading">Cargando App Rspack...</div>
            </div>
        </main>
    </div>
</template>

<script setup>
// ============================================
// SCRIPT SETUP - LÓGICA DEL COMPONENTE
// ============================================
// Este bloque contiene toda la lógica JavaScript del componente.
// Vue 3 Composition API con <script setup> hace el código más limpio.
// ============================================

// Importar funciones de Vue
// - ref: Crea una variable reactiva (se actualiza cuando cambia)
// - onMounted: Hook que se ejecuta cuando el componente se monta en el DOM
// - onUnmounted: Hook que se ejecuta cuando el componente se desmonta
import { ref, onMounted, onUnmounted } from 'vue';

// Importar funciones del router personalizado
import { navigateTo, getCurrentRoute } from './router';

// Importar función desde módulo remoto usando Module Federation
// 'app_remote/utils' es un módulo expuesto por app-remote
// Esto demuestra que puedes importar no solo componentes, sino también utilidades
import { sayHello } from 'app_remote/utils';

// ============================================
// VARIABLES REACTIVAS
// ============================================
// currentRoute: Almacena la ruta actual de la aplicación
// ref() hace que esta variable sea reactiva, es decir, cuando cambia,
// Vue automáticamente actualiza la UI que depende de ella
// ============================================
const currentRoute = ref(window.location.pathname);

// message: Ejemplo de uso de una función desde un módulo remoto
// sayHello() viene de app-remote/utils.js
// Esto demuestra que Module Federation permite compartir no solo componentes,
// sino también funciones de utilidad
const message = sayHello('Junior');

// ============================================
// FUNCIÓN: updateRoute
// ============================================
// Actualiza la variable currentRoute con la ruta actual del navegador.
// Se llama cuando el usuario navega (botones de navegación o botones del navegador).
// ============================================
function updateRoute() {
    // getCurrentRoute() obtiene la ruta actual de window.location.pathname
    // currentRoute.value = ... actualiza la variable reactiva
    // .value es necesario porque ref() retorna un objeto con una propiedad .value
    currentRoute.value = getCurrentRoute();
}

// ============================================
// HOOK: onMounted
// ============================================
// Se ejecuta cuando el componente se monta en el DOM (cuando aparece en la página).
// Aquí configuramos los event listeners necesarios.
// ============================================
onMounted(() => {
    // Escuchar el evento 'popstate' que se dispara cuando:
    // - El usuario hace clic en retroceso/avanzar del navegador
    // - Se llama a window.history.back() o window.history.forward()
    // Cuando esto ocurre, actualizamos currentRoute para que la UI se actualice
    window.addEventListener('popstate', updateRoute);
    
    // Asegurarnos de que currentRoute tenga el valor correcto al inicio
    updateRoute();
});

// ============================================
// HOOK: onUnmounted
// ============================================
// Se ejecuta cuando el componente se desmonta del DOM (cuando se elimina de la página).
// Aquí limpiamos los event listeners para evitar memory leaks.
// ============================================
onUnmounted(() => {
    // Remover el event listener para evitar memory leaks
    // Es importante limpiar los listeners cuando el componente se desmonta
    window.removeEventListener('popstate', updateRoute);
});
</script>

<style scoped>
#host-app {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.navbar {
    background: rgba(0, 0, 0, 0.3);
    padding: 1rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    backdrop-filter: blur(10px);
}

.navbar h1 {
    margin: 0;
    font-size: 1.5rem;
}

.nav-links {
    display: flex;
    gap: 1rem;
}

.nav-button {
    padding: 0.5rem 1rem;
    background: rgba(255, 255, 255, 0.2);
    border: 2px solid transparent;
    border-radius: 8px;
    color: white;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.3s;
}

.nav-button:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
}

.nav-button.active {
    background: rgba(255, 255, 255, 0.4);
    border-color: white;
    font-weight: bold;
}

.main-content {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
}

.home-page h2 {
    text-align: center;
    margin-bottom: 2rem;
    font-size: 2.5rem;
}

.info-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin: 2rem 0;
}

.card {
    background: rgba(255, 255, 255, 0.1);
    padding: 2rem;
    border-radius: 12px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.card h3 {
    margin-top: 0;
    font-size: 1.5rem;
}

.card p {
    margin: 0.5rem 0;
}

.card code {
    background: rgba(0, 0, 0, 0.3);
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    font-family: monospace;
}

.card-button {
    margin-top: 1rem;
    padding: 0.75rem 1.5rem;
    background: white;
    color: #667eea;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    transition: transform 0.2s;
}

.card-button:hover {
    transform: scale(1.05);
}

.utils-demo {
    margin-top: 2rem;
    padding: 1.5rem;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    text-align: center;
}

.remote-app-container {
    min-height: 400px;
    padding: 2rem;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    backdrop-filter: blur(10px);
    display: flex;
    justify-content: center;
    align-items: center;
}

.loading {
    font-size: 1.2rem;
    opacity: 0.8;
}
</style>