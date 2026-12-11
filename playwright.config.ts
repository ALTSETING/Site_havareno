import { defineConfig, devices } from '@playwright/test'

const basePath = `${(process.env.HAVANERO_BASE_PATH ?? '').replace(/\/+$/, '')}/`
const baseURL = `http://127.0.0.1:4179${basePath}`

export default defineConfig({
  testDir: './tests',
  use: {
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 844 },
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4179 --strictPort',
    url: baseURL,
    timeout: 60_000,
  },
})
