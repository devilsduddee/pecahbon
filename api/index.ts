// Entry Vercel Function (Web Fetch API) untuk meneruskan seluruh method /api/* ke Hono
import { app } from '../src/server/app.js'

function handleRequest(request: Request): Response | Promise<Response> {
  return app.fetch(request)
}

export const GET = handleRequest
export const HEAD = handleRequest
export const POST = handleRequest
export const PUT = handleRequest
export const PATCH = handleRequest
export const DELETE = handleRequest
export const OPTIONS = handleRequest
