import { defineConfig } from 'cf/config'

const domain = process.env.PEELBYTE_DOMAIN

export default defineConfig({
  worker: {
    name: 'peelbyte-preview',
    compatibilityDate: '2026-12-01',
    domains: domain ? [domain] : undefined,
    previewUrls: true,
  },
})
