import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The browser only talks to Vite; requests to /api are forwarded to Express.
const proxy = { '/api': process.env.API_URL || 'http://localhost:3000' }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
