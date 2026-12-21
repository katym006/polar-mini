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
    // Polar Mini only needs read access to public content and the current diary.
    proxy: [{
      context: (pathname, req) => ['GET', 'HEAD'].includes(req.method) &&
        /^\/(api\/v1\/(articles|mood_entries)|articles|assets|uploads|rails)(\/|$)/.test(pathname),
      target: 'http://127.0.0.1:3000',
      changeOrigin: false
    }]
  },
  output: {
    path: path.resolve(__dirname, 'dev_build')
  }
})
