import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function preloadCurrentRoute(): Plugin {
  return {
    name: 'preload-current-route',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        if (!context.bundle) return []
        const paths: Record<string, string> = { HomePage: '/', DiscoverPage: '/discover', PlanPage: '/plan', GuessPage: '/guess' }
        const files: Record<string, string> = {}
        for (const chunk of Object.values(context.bundle)) {
          if (chunk.type === 'chunk' && paths[chunk.name]) files[paths[chunk.name]] = '/' + chunk.fileName
        }
        // Fetch only the requested route while the main bundle is still loading.
        // Leave the other routes for idle prefetch after the first page commits.
        return [{
          tag: 'script',
          attrs: { 'data-route-preload': '' },
          children: `(()=>{const routes=${JSON.stringify(files)};const file=routes[location.pathname];if(file){const link=document.createElement('link');link.rel='modulepreload';link.crossOrigin='anonymous';link.href=file;document.head.append(link)}})()`,
          injectTo: 'head',
        }]
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadCurrentRoute()],
})
