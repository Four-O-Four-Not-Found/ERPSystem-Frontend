import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Group the core UI framework ecosystem
            if (
              id.includes('react') || 
              id.includes('react-dom') || 
              id.includes('react-router') ||
              id.includes('@mui') || 
              id.includes('@emotion') || 
              id.includes('radix-ui') ||
              id.includes('lucide-react')
            ) {
              return 'vendor-framework';
            }
            // Group heavy animation libraries
            if (id.includes('motion') || id.includes('framer-motion')) {
              return 'vendor-animations';
            }
            // Group visualization libraries
            if (id.includes('recharts') || id.includes('leaflet') || id.includes('d3')) {
              return 'vendor-viz';
            }
            // Isolate Supabase client
            if (id.includes('supabase')) {
              return 'vendor-supabase';
            }
            // Group utilities and pickers
            if (
              id.includes('date-fns') || 
              id.includes('redux') || 
              id.includes('datepicker') || 
              id.includes('day-picker')
            ) {
              return 'vendor-utils';
            }
            return 'vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
