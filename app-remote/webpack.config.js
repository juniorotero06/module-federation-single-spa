// ============================================
// IMPORTS - Importación de módulos necesarios
// ============================================

// Importa el módulo 'path' de Node.js para trabajar con rutas de archivos
// (NOTA: Hay un typo aquí, debería ser 'require' no 'requeire')
const path = require('path');

// Plugin que genera automáticamente un archivo HTML y lo inyecta con los bundles de JS
// Útil para desarrollo: crea el index.html con los scripts necesarios
const HtmlWebpackPlugin = require('html-webpack-plugin');

// Plugin necesario para procesar archivos .vue (componentes de Vue)
// Compila los archivos Single File Components (.vue) de Vue.js
const { VueLoaderPlugin } = require('vue-loader');

// ⭐ ESTE ES EL PLUGIN CLAVE PARA FEDERACIÓN DE MÓDULOS ⭐
// ModuleFederationPlugin permite que esta aplicación "exponga" sus módulos
// para que otras aplicaciones puedan importarlos en tiempo de ejecución
// Esto es lo que hace posible la federación de módulos
const { ModuleFederationPlugin } = require('webpack').container;

// ============================================
// CONFIGURACIÓN DE WEBPACK
// ============================================
module.exports = {
    // Modo de desarrollo: optimiza para velocidad de compilación y debugging
    // No minifica el código, mantiene nombres de variables originales
    mode: 'development',
    
    // Punto de entrada de la aplicación: el archivo principal que se ejecuta primero
    // Webpack comienza a construir el grafo de dependencias desde aquí
    entry: './src/main.js',
    
    // Configuración del servidor de desarrollo
    devServer: {
        // Puerto donde se ejecutará la aplicación remota
        // Importante: debe ser diferente al puerto de la app host (generalmente 8080)
        // La app host se conectará a este puerto para cargar módulos remotos
        port: 8081,
    },
    
    // Configuración de salida de los archivos compilados
    output: {
        // 'auto' detecta automáticamente la ruta pública correcta
        // Es crucial para Module Federation: determina cómo se cargan los módulos remotos
        // Si la app está en /app, publicPath será /app/, si está en raíz, será /
        publicPath: 'auto',
    },
    
    // Configuración de resolución de módulos
    resolve: {
        // Extensiones de archivo que Webpack intentará resolver automáticamente
        // Permite importar sin especificar la extensión: import Component from './Component'
        extensions: ['.vue', '.js', '.json'],
    },
    
    // Reglas de carga (loaders) para procesar diferentes tipos de archivos
    module: {
        rules: [
            {
                // Procesa archivos que terminan en .vue (componentes de Vue)
                test:/\.vue$/,
                // vue-loader convierte archivos .vue en JavaScript que el navegador puede ejecutar
                loader: 'vue-loader',
            },
            {
                // Procesa archivos JavaScript
                test: /\.js$/,
                // Excluye node_modules: no procesa código de dependencias instaladas
                // Solo procesa tu código fuente (puede ser transpilado con Babel si es necesario)
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                },
            },
        ],
    },
    
    // ============================================
    // PLUGINS - Extienden la funcionalidad de Webpack
    // ============================================
    plugins: [
        // Plugin necesario para que vue-loader funcione correctamente
        // Debe estar presente siempre que uses vue-loader
        new VueLoaderPlugin(),
        
        // Genera el archivo HTML final con los scripts inyectados
        // Usa './public/index.html' como plantilla base
        new HtmlWebpackPlugin({
            template: './public/index.html',
        }),
        
        // ⭐⭐⭐ PLUGIN DE FEDERACIÓN DE MÓDULOS ⭐⭐⭐
        // Este plugin es el corazón de la federación de módulos
        new ModuleFederationPlugin({
            // Nombre único de esta aplicación remota
            // Otras aplicaciones usarán este nombre para referenciar esta app
            // Ejemplo: app-host importará desde 'app-remote/RemoteButton'
            name: 'app_remote',
            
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
                
                // Expone un componente Vue llamado RemoteButton
                // Otra app puede hacer: import RemoteButton from 'app_remote/RemoteButton'
                './RemoteButton': './src/components/RemoteButton.vue',
                
                // Expone utilidades JavaScript
                // Otra app puede hacer: import { algunaFuncion } from 'app_remote/utils'
                './utils': './src/utils.js',
            },
            
            // ⭐ SHARED: Define dependencias compartidas entre aplicaciones
            // IMPORTANTE: Evita duplicar código y asegura compatibilidad
            shared: {
                // Vue se compartirá como SINGLETON (una sola instancia)
                // Esto significa que todas las apps (host y remote) usarán la MISMA instancia de Vue
                // 'singleton: true' evita errores de múltiples instancias de Vue
                // 'requiredVersion' especifica la versión mínima requerida
                vue: { 
                    singleton: true,           // Solo una instancia de Vue en toda la aplicación federada
                    eager: false,
                    requiredVersion: '3.5.22'  // Versión mínima requerida de Vue
                },
                
                // Pinia (gestor de estado de Vue) también como singleton
                // Todas las apps comparten el mismo store de Pinia
                pinia: { 
                    singleton: true,  // Solo una instancia de Pinia
                    eager: false
                }
            }
        })
    ]

}