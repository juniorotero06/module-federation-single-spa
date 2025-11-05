// ============================================
// IMPORTS - Importación de módulos necesarios para Rspack
// ============================================

// Importa el módulo 'path' de Node.js para trabajar con rutas de archivos
const path = require('path');

// Plugin de Vue para procesar archivos .vue (componentes de Vue)
// Rspack usa vue-loader igual que Webpack, con el mismo VueLoaderPlugin
// ⚠️ NOTA: No existe @rspack/plugin-vue, se usa vue-loader directamente
// Este plugin es necesario para que vue-loader procese correctamente los archivos .vue
const { VueLoaderPlugin } = require('vue-loader');

// ⭐ PLUGIN CLAVE PARA FEDERACIÓN DE MÓDULOS EN RSPACK ⭐
// ModuleFederationPlugin de @module-federation/enhanced es la versión mejorada
// que funciona tanto con Webpack como con Rspack
// Permite que esta aplicación "exponga" sus módulos para otras apps
const { ModuleFederationPlugin } = require('@module-federation/enhanced/rspack');

// ============================================
// CONFIGURACIÓN DE RSPACK
// ============================================
module.exports = {
  // Modo de desarrollo: optimiza para velocidad de compilación y debugging
  // No minifica el código, mantiene nombres de variables originales
  mode: 'development',
  
  // Punto de entrada de la aplicación: el archivo principal que se ejecuta primero
  // Rspack comienza a construir el grafo de dependencias desde aquí
  entry: './src/main.js',
  
  // Configuración de salida de los archivos compilados
  output: {
    // Ruta donde se guardarán los archivos compilados (dist/)
    path: path.resolve(__dirname, 'dist'),
    
    // 'auto' detecta automáticamente la ruta pública correcta
    // CRUCIAL para Module Federation: determina cómo se cargan los módulos remotos
    // Si la app está en /app, publicPath será /app/, si está en raíz, será /
    publicPath: 'auto',
  },

  // ============================================
  // BUILTINS - Funcionalidades integradas de Rspack
  // ============================================
  builtins: {
    // Configuración integrada para generar HTML (equivalente a HtmlWebpackPlugin)
    // En Rspack, builtins.html es la forma nativa de generar HTML, diferente a Webpack
    html: [
      {
        // Plantilla HTML base - ubicada en la carpeta public/ (convención estándar)
        // La carpeta public/ contiene archivos estáticos que se copian al build final
        // Es la misma convención que usa app-host: './public/index.html'
        template: './public/index.html',
      },
    ],
  },

  // ============================================
  // MÓDULOS - Reglas de carga (loaders) para procesar archivos
  // ============================================
  module: {
    rules: [
      {
        // Procesa archivos que terminan en .vue (componentes de Vue)
        test: /\.vue$/,
        use: [
          {
            // vue-loader convierte archivos .vue en JavaScript ejecutable
            // Rspack soporta vue-loader v17 internamente
            loader: 'vue-loader',
          },
        ],
      },
      {
        // Procesa archivos JavaScript
        test: /\.js$/,
        // Excluye node_modules: no procesa código de dependencias instaladas
        // Solo procesa tu código fuente (transpilado con Babel si es necesario)
        exclude: /node_modules/,
        // Babel transpila JavaScript moderno a código compatible con navegadores
        use: 'babel-loader',
      },
    ],
  },

  // ============================================
  // PLUGINS - Extienden la funcionalidad de Rspack
  // ============================================
  plugins: [
    // Plugin necesario para que vue-loader funcione correctamente en Rspack
    // Debe estar presente siempre que uses vue-loader
    new VueLoaderPlugin(),
    
    // ⭐⭐⭐ PLUGIN DE FEDERACIÓN DE MÓDULOS ⭐⭐⭐
    // Este plugin es el corazón de la federación de módulos en Rspack
    new ModuleFederationPlugin({
      // Nombre único de esta aplicación remota
      // ⚠️ IMPORTANTE: Debe coincidir EXACTAMENTE con el nombre usado en app-host
      // En app-host se referencia como: 'app_remote_rspack@http://localhost:8082/remoteEntry.js'
      name: 'app_remote_rspack',
      
      // Nombre del archivo que se genera y contiene la "entrada remota"
      // Este archivo expone los módulos para que otras apps los carguen
      // Se carga en tiempo de ejecución cuando otra app lo necesita
      filename: 'remoteEntry.js',
      
      // ⭐ EXPOSES: Define qué módulos esta app "expone" al exterior
      // Es como crear una API pública de tu aplicación
      // Otras aplicaciones pueden importar estos módulos como si fueran paquetes npm
      exposes: {
        // Clave: nombre público del módulo (lo que otras apps usarán para importar)
        // Valor: ruta al archivo real en tu aplicación
        
        // Expone el componente RspackButton.vue
        // Otra app puede hacer: import RspackButton from 'app_remote_rspack/RspackButton'
        './RspackButton': './src/components/RspackButton.vue',
      },
      
      // ⭐ SHARED: Define dependencias compartidas entre aplicaciones
      // IMPORTANTE: Evita duplicar código y asegura compatibilidad
      // ⚠️ Debe coincidir con la configuración de app-host para evitar conflictos
      shared: {
        // Vue se compartirá como SINGLETON (una sola instancia)
        // Todas las apps (host y remote) usarán la MISMA instancia de Vue
        vue: { 
          singleton: true,           // Solo una instancia de Vue en toda la aplicación federada
          // ⚠️ eager: false es mejor para lazy loading y evitar conflictos
          // Si el host tiene eager: false, debe ser false aquí también
          eager: false,
          // ⚠️ IMPORTANTE: Debe coincidir con la versión requerida en app-host
          // Si no coincide, puede causar errores de compatibilidad
          requiredVersion: '^3.5.22'  // Versión requerida de Vue (usa ^ para permitir parches)
        },
      },
    }),
  ],

  // ============================================
  // RESOLVE - Configuración de resolución de módulos
  // ============================================
  resolve: {
    // Extensiones de archivo que Rspack intentará resolver automáticamente
    // Permite importar sin especificar la extensión: import Component from './Component'
    extensions: ['.js', '.vue'],
    
    // Alias para rutas: permite usar '@' en lugar de rutas relativas
    // Ejemplo: import Component from '@/components/Component' en lugar de '../../../components/Component'
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  // ============================================
  // DEV SERVER - Configuración del servidor de desarrollo
  // ============================================
  devServer: {
    // ⚠️ IMPORTANTE: El puerto debe coincidir con el configurado en app-host
    // En app-host está configurado como: 'app_remote_rspack@http://localhost:8082/remoteEntry.js'
    // Por lo tanto, este puerto DEBE ser 8082, no 4300
    port: 8082,
    
    // Habilita Hot Module Replacement (HMR)
    // Permite recargar módulos sin refrescar toda la página durante desarrollo
    hot: true,
  },
};

