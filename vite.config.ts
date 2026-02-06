import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/fund': {
        target: 'http://fundgz.1234567.com.cn',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/fund/, ''),
      },
      '/api/search': {
        target: 'http://fundsuggest.eastmoney.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/search/, ''),
      },
      '/api/history': {
        target: 'http://api.fund.eastmoney.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/history/, ''),
      },
      '/api/eastmoney': {
        target: 'http://fund.eastmoney.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/eastmoney/, ''),
      },
      '/api/holdings': {
        target: 'http://fundf10.eastmoney.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/holdings/, ''),
      },
      '/api/funddetail': {
        target: 'http://fundf10.eastmoney.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/funddetail/, ''),
      },
      '/api/stock': {
        target: 'http://qt.gtimg.cn',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/stock/, ''),
      },
      '/api/itick': {
        target: 'https://api-free.itick.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/itick/, ''),
      },
      '/api/itick-alt': {
        target: 'https://api-free.itick.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/itick-alt/, ''),
      },
    },
  },
})
