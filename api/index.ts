// Entry Vercel Serverless Function untuk mengekspor seluruh route /api/* Hono
import { handle } from 'hono/vercel'
import { app } from '../src/server/app.js'

export default handle(app)
