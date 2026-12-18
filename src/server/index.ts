// Entry server lokal PecahBon: menjalankan API Hono + Vite dev middleware / static dist di port 3000
import 'dotenv/config'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { getRequestListener, serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { app } from './app.js'
import { initDb } from './db/client.js'

const port = Number(process.env.PORT || 3000)
const isDevMode = process.argv.includes('--dev')

async function startServer(): Promise<void> {
  try {
    await initDb()
    console.log('[Server] Skema database siap.')

    if (isDevMode) {
      // Mode development: jalankan Vite middleware + Hono API dalam 1 server di port 3000
      const honoListener = getRequestListener(app.fetch)
      const { createServer: createViteServer } = await import('vite')

      let viteMiddlewares: ((req: any, res: any) => void) | null = null
      const httpServer = createServer((req, res) => {
        const url = req.url || '/'
        if (url.startsWith('/api')) {
          honoListener(req, res)
          return
        }
        if (viteMiddlewares) {
          viteMiddlewares(req, res)
        }
      })

      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: { server: httpServer },
        },
        appType: 'spa',
      })
      viteMiddlewares = vite.middlewares

      httpServer.on('error', (err: NodeJS.ErrnoException) => {
        console.error('[Server] Error server dev:', err.message)
        process.exit(1)
      })

      const shutdownDev = async () => {
        await vite.close()
        httpServer.close(() => process.exit(0))
      }
      process.once('SIGINT', shutdownDev)
      process.once('SIGTERM', shutdownDev)

      httpServer.listen(port, () => {
        console.log(
          `[Server] PecahBon (Dev) berjalan di http://localhost:${port}`,
        )
      })
      return
    }

    // Mode produksi lokal: sajikan file statis hasil build Vite dari folder dist/
    const distDir = resolve(process.cwd(), 'dist')
    if (existsSync(distDir)) {
      app.use('/*', serveStatic({ root: './dist' }))
      app.get('*', serveStatic({ path: './dist/index.html' }))
    }

    const server = serve({
      fetch: app.fetch,
      port,
    })

    server.on('error', (err: NodeJS.ErrnoException) => {
      console.error('[Server] Error server produksi:', err.message)
      process.exit(1)
    })

    const shutdownProd = () => {
      server.close(() => process.exit(0))
    }
    process.once('SIGINT', shutdownProd)
    process.once('SIGTERM', shutdownProd)

    console.log(`[Server] PecahBon berjalan di http://localhost:${port}`)
  } catch (err) {
    console.error('[Server] Gagal menjalankan server:', err)
    process.exit(1)
  }
}

startServer()
