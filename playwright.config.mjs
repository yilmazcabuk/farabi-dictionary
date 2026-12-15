import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: "npm run build && npx next start -H 127.0.0.1 -p 3100",
    env: { VERCEL_ENV: "production", FARABI_BROWSER_TEST: "1" },
    url: baseURL,
    timeout: 180_000,
  },
});
