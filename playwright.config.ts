import { defineConfig, devices } from '@playwright/test';

/**
 * UI / system tests run against the production build served by `vite preview`.
 * The online tests use a local PeerJS server and a local Nostr relay (started below) instead of public ones.
 * Set CHROME_PATH to use a locally installed Chrome instead of Playwright's bundled browser.
 */
const executablePath = process.env.CHROME_PATH;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: 'tests/e2e-report', open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      // Local PeerJS signalling server so the online tests do not depend on the public cloud server.
      command: 'npx peerjs --host 127.0.0.1 --port 9000 --path /',
      port: 9000,
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      // Local Nostr relay for the second matchmaking route (Trystero).
      command: 'node scripts/test-nostr-relay.mjs',
      port: 7777,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      // Local MQTT broker for the third route (relay without a direct connection).
      command: 'node scripts/test-mqtt-broker.mjs',
      port: 8883,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: 'npm run build && npx vite preview --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 120_000,
      env: { VITE_PEER_HOST: '127.0.0.1', VITE_PEER_PORT: '9000', VITE_PEER_PATH: '/', VITE_PEER_SECURE: 'false', VITE_NOSTR_RELAYS: 'ws://127.0.0.1:7777', VITE_RELAY_BROKERS: 'ws://127.0.0.1:8883/mqtt' },
    },
  ],
});
