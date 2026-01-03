import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:6006',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // 启动 Storybook 作为 webServer
  webServer: {
    command: 'npm run storybook',
    url: 'http://localhost:6006',
    // 本地开发时复用已运行的服务器（不会重新启动）
    // CI 环境会启动新服务器
    reuseExistingServer: !process.env.CI,
    timeout: 20 * 1000,
  },
});
