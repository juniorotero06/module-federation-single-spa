// ============================================
// ROUTER SIMPLE PARA NAVEGACIÓN
// ============================================
// Este archivo proporciona funciones simples para manejar la navegación
// entre rutas en la aplicación host.
//
// ¿Por qué no usar Vue Router?
// En este caso, Single-SPA maneja el routing de las aplicaciones remotas,
// pero necesitamos funciones simples para navegar desde el componente host.
//
// Nota: Este es un router muy básico. Para aplicaciones más complejas,
// podrías considerar usar Vue Router o una librería de routing más completa.
// ============================================

// Variable para almacenar la ruta actual
// Se actualiza cuando el usuario navega o cuando cambia la URL
let currentRoute = window.location.pathname;

// ============================================
// FUNCIÓN: navigateTo
// ============================================
// Navega a una nueva ruta programáticamente.
// Esta función:
// 1. Cambia la URL usando window.history.pushState()
// 2. Actualiza la variable currentRoute
// 3. Dispara el evento 'popstate' para que Single-SPA detecte el cambio
//
// Parámetros:
//   - path: La ruta a la que navegar (ej: '/app-remote', '/app-rspack')
//
// Ejemplo de uso:
//   navigateTo('/app-remote');
// ============================================
export function navigateTo(path) {
  // pushState() cambia la URL sin recargar la página
  // Parámetros:
  //   - state: Estado asociado con la nueva entrada (null = sin estado)
  //   - title: Título de la página (ignorado por la mayoría de navegadores)
  //   - url: La nueva URL
  window.history.pushState(null, '', path);
  
  // Actualizar la variable local con la nueva ruta
  currentRoute = path;
  
  // Disparar el evento 'popstate' manualmente
  // Single-SPA escucha este evento para saber cuándo debe reroutear
  // Sin este evento, Single-SPA no sabría que la ruta cambió
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// ============================================
// FUNCIÓN: getCurrentRoute
// ============================================
// Obtiene la ruta actual del navegador.
// Útil para mostrar qué ruta está activa en la UI.
//
// Retorna: String con la ruta actual (ej: '/app-remote')
// ============================================
export function getCurrentRoute() {
  // window.location.pathname contiene la ruta actual
  // Ejemplos:
  //   - http://localhost:8080/ → '/'
  //   - http://localhost:8080/app-remote → '/app-remote'
  return window.location.pathname;
}

// ============================================
// ESCUCHAR CAMBIOS DE RUTA
// ============================================
// Escucha el evento 'popstate' que se dispara cuando:
// 1. El usuario hace clic en los botones de retroceso/avanzar del navegador
// 2. Se llama a window.history.back() o window.history.forward()
//
// Cuando esto ocurre, actualizamos currentRoute para mantener
// la sincronización con la URL real.
// ============================================
window.addEventListener('popstate', () => {
  // Actualizar currentRoute con la ruta actual del navegador
  currentRoute = window.location.pathname;
});

