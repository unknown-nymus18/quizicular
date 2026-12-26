import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Link previews need the full address of the image. Netlify sets URL to the
// site's main address when it builds; it is empty when building locally.
const siteUrl = {
  name: 'site-url',
  transformIndexHtml: (html: string) =>
    html.replaceAll('__SITE_URL__', process.env.URL ?? ''),
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), siteUrl],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://quizicular.onrender.com',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: '',
      }
    }
  }
})
