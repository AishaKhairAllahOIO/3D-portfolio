import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // './' so the build works on GitHub Pages sub-paths too
  base: '/3D-portfolio/',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Split the dependency graph into stable vendor chunks: the browser can cache
        // three/postprocessing separately from the app code, and download them in
        // parallel instead of parsing one ~2 MB blob before anything renders.
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          // every 3D dependency (three, drei, three-stdlib, postprocessing, meshopt decoder)
          // in one stable, separately cached vendor chunk
          if (
            id.includes('@react-three') ||
            id.includes('zustand') ||
            id.includes('three-stdlib') ||
            id.includes('camera-controls') ||
            /[\\/]three[\\/]/.test(id) ||
            id.includes('three/addons') ||
            id.includes('three/examples') ||
            /[\\/]postprocessing([\\/]|$)/.test(id)
          )
            return 'three'
          if (id.includes('@phosphor-icons')) return undefined // stay with the chunk that uses each icon
          if (/[\\/]motion/.test(id)) return 'motion'
          if (id.includes('react-dom') || /[\\/]react[\\/]/.test(id) || id.includes('scheduler')) return 'react'
          return undefined
        },
      },
    },
  },
})
