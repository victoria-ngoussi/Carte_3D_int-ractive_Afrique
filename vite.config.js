import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Three.js et les outils géo vont dans des fichiers séparés : l'intro s'affiche
// pendant qu'ils se téléchargent, et le navigateur les garde en cache entre deux versions.
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[/\\](three|three-conic-polygon-geometry)[/\\]/ },
            { name: 'geo', test: /node_modules[/\\](d3-[a-z]+|topojson-client|earcut)[/\\]/ },
          ],
        },
      },
    },
  },
})
