const { merge } = require('webpack-merge')
const common = require('./webpack.common.js')
const path = require('path')

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
  devServer: {
    host: '127.0.0.1',
    port: 8080,
    static: false,
    // Preserve the mini-app host so Rails validates the original POST origin.
    proxy: [{
      context: ['/api/v1/articles', '/api/v1/mini_session', '/api/v1/mood_entries',
        '/users', '/articles', '/mood_entries', '/assets', '/uploads', '/rails'],
      target: 'http://127.0.0.1:3000',
      changeOrigin: false
    }]
  },
  output: {
    path: path.resolve(__dirname, 'dev_build')
  }
})
