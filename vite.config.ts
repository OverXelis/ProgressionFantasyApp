import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { ViteDevServer } from 'vite'

function shutdownPlugin() {
  return {
    name: 'shutdown-plugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/__shutdown') {
          res.writeHead(200, { 'Content-Type': 'text/plain' })
          res.end('Server shutting down...')
          setTimeout(() => {
            server.close()
            process.exit(0)
          }, 100)
          return
        }
        next()
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), shutdownPlugin()],
  server: {
    port: 3000,
    open: true
  }
})
