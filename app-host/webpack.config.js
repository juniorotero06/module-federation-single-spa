const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { VueLoaderPlugin } = require('vue-loader');
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  mode: 'development',
  entry: './src/main.js',
  devServer: {
    port: 8080,
  },
  output: {
    publicPath: 'auto',
  },
  resolve: {
    extensions: ['.vue', '.js'],
  },
  module: {
    rules: [
      {
        test: /\.vue$/,
        loader: 'vue-loader',
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
      },
      {
        test: /\.css$/,
        use: [
          'style-loader',
          'css-loader'
        ],
      }
    ],
  },
  plugins: [
    new VueLoaderPlugin(),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
    new ModuleFederationPlugin({
        name: 'app_host',
        remotes: {
            app_remote: 'app_remote@http://localhost:8081/remoteEntry.js',
            app_remote_rspack: 'app_remote_rspack@http://localhost:8082/remoteEntry.js',
        },
        shared: {
            vue: { singleton: true, eager: false, requiredVersion: '3.5.22' },
            pinia: { singleton: true, eager: false },
        }
    }),
  ],
};
