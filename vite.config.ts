import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: '/3D-portfolio/',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('zustand')) return 'state'
          if (
            id.includes('@react-three') ||
            id.includes('three-stdlib') ||
            id.includes('camera-controls') ||
            /[\\/]three[\\/]/.test(id) ||
            id.includes('three/addons') ||
            id.includes('three/examples') ||
            /[\\/]postprocessing([\\/]|$)/.test(id)
          )
            return 'three'
          if (id.includes('@phosphor-icons')) return undefined
          if (/[\\/]motion/.test(id)) return 'motion'
          if (id.includes('react-dom') || /[\\/]react[\\/]/.test(id) || id.includes('scheduler')) return 'react'
          return undefined
        },
      },
    },
  },
})
