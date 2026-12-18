import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:'tests',
  webServer:{command:'npm run dev -- --host 127.0.0.1 --port 5198 --strictPort',url:'http://127.0.0.1:5198'},
  use:{channel:'chrome',baseURL:'http://127.0.0.1:5198',trace:'retain-on-failure',viewport:{width:960,height:540}}
})
