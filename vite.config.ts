/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { CONTENT_SECURITY_POLICY } from './src/csp.ts'

export default defineConfig({
  base: '/aurora/',
  plugins: [
    react(),
    {
      name: 'aurora-csp',
      apply: 'build',
      transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY }, injectTo: 'head-prepend' }],
    },
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icone.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Aurora',
        short_name: 'Aurora',
        description: 'Receitas, condutas e cálculos de plantão, também sem internet.',
        lang: 'pt-BR',
        theme_color: '#121417',
        background_color: '#121417',
        display: 'standalone',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'] },
    }),
  ],
  // Arquivo pequeno vira texto embutido (data:) por padrão, e a regra de segurança (D29) bloqueia
  // isso só no site publicado: sem esta linha, uma imagem ou fonte nova some lá e aqui não.
  build: { assetsInlineLimit: 0 },
  test: { environment: 'node' },
})
