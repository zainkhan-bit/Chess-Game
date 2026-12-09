import { expect, test, type Page } from '@playwright/test';
import { clickMove, dragMove } from './helpers';

async function openLobby(page: Page, name: string) {
  await page.goto('./');
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-new-game').click();
  await page.getByTestId('mode-online').click();
  await page.getByTestId('mode-next').click();
  await page.locator('#online-name').fill(name);
}

test('ON-01 two browsers play online with a join code (real WebRTC, both matchmaking routes on)', async ({ browser }) => {
  const hostCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const host = await hostCtx.newPage();
  const guest = await guestCtx.newPage();

  await openLobby(host, 'Zain');
  await host.getByRole('radiogroup', { name: 'You play' }).getByRole('radio', { name: 'White' }).click();
  await host.getByTestId('online-create').click();
  const code = (await host.getByTestId('online-code').innerText()).trim();
  expect(code).toMatch(/^[A-Z2-9]{6}$/);

  await openLobby(guest, 'Sameer');
  await guest.getByTestId('join-code').fill(code.toLowerCase());
  await guest.getByTestId('online-join').click();

  await expect(host.getByText('Online game · you play White')).toBeVisible({ timeout: 20_000 });
  await expect(guest.getByText('Online game · you play Black')).toBeVisible({ timeout: 20_000 });
  await expect(host.getByText('Sameer')).toBeVisible();

  // Fool's mate across the network, mixing click and drag.
  await clickMove(host, 'f2', 'f3');
  await expect(guest.getByTestId('move-history')).toContainText('f3');
  await dragMove(guest, 'e7', 'e5');
  await expect(host.getByTestId('move-history')).toContainText('e5');
  await clickMove(host, 'g2', 'g4');
  await expect(guest.getByTestId('move-history')).toContainText('g4');
  await clickMove(guest, 'd8', 'h4');
  await expect(host.getByTestId('game-over')).toContainText('Sameer wins!');
  await expect(guest.getByTestId('game-over')).toContainText('Sameer wins!');

  // Rematch swaps colours.
  await host.getByTestId('play-again').click();
  await expect(host.getByText('Online game · you play Black')).toBeVisible();
  await expect(guest.getByText('Online game · you play White')).toBeVisible();

  // Closing one browser tab is noticed by the other.
  await guest.close({ runBeforeUnload: true });
  await expect(host.getByRole('status')).toContainText('Opponent left', { timeout: 20_000 });
  await hostCtx.close();
  await guestCtx.close();
});

test('ON-02 invite link opens the lobby with the code filled in; unknown code shows an error', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./?join=k7q2mx');
  await expect(page.getByTestId('join-code')).toHaveValue('K7Q2MX');
  await page.getByTestId('online-join').click();
  await expect(page.getByTestId('join-error')).toContainText('No game found', { timeout: 60_000 });
});

/** Connects two fresh browsers with only one matchmaking route enabled, then plays two moves. */
async function connectWithRoute(browser: import('@playwright/test').Browser, route: 'peerjs' | 'nostr' | 'relay' | 'all', peerServerDown = false, noDirectLink = false) {
  const ctxs = [await browser.newContext(), await browser.newContext()];
  for (const c of ctxs) {
    if (route !== 'all') await c.addInitScript((r) => localStorage.setItem('royal-gambit:signalling', r), route);
    if (noDirectLink) {
      // Simulate a network where direct device-to-device (WebRTC) connections never succeed.
      await c.addInitScript(() => {
        // @ts-expect-error test-only override
        delete window.RTCPeerConnection;
      });
    }
    if (peerServerDown) {
      // Simulate the public PeerJS server being unreachable (the failure reported by a user).
      await c.route(/127\.0\.0\.1:9000/, (r) => r.abort());
      await c.routeWebSocket(/127\.0\.0\.1:9000/, (ws) => ws.close());
    }
  }
  const [host, guest] = await Promise.all(ctxs.map((c) => c.newPage()));
  await openLobby(host, 'Host');
  await host.getByRole('radiogroup', { name: 'You play' }).getByRole('radio', { name: 'White' }).click();
  await host.getByTestId('online-create').click();
  const code = (await host.getByTestId('online-code').innerText({ timeout: 20_000 })).trim();
  await openLobby(guest, 'Guest');
  await guest.getByTestId('join-code').fill(code);
  await guest.getByTestId('online-join').click();
  await expect(guest.getByText('Online game · you play Black')).toBeVisible({ timeout: 30_000 });
  await clickMove(host, 'e2', 'e4');
  await expect(guest.getByTestId('move-history')).toContainText('e4');
  await clickMove(guest, 'e7', 'e5');
  await expect(host.getByTestId('move-history')).toContainText('e5');
  await Promise.all(ctxs.map((c) => c.close()));
}

test('ON-03 online game connects through the Nostr relay route alone (PeerJS server unavailable)', async ({ browser }) => {
  await connectWithRoute(browser, 'nostr');
});

test('ON-04 online game connects through the PeerJS route alone (relays unavailable)', async ({ browser }) => {
  await connectWithRoute(browser, 'peerjs');
});

test('ON-05 when the PeerJS server is down, the game still connects automatically through the relays', async ({ browser }) => {
  await connectWithRoute(browser, 'all', true);
});

test('ON-06 online game connects through the broker relay route alone', async ({ browser }) => {
  await connectWithRoute(browser, 'relay');
});

test('ON-07 when direct connections are impossible (strict network), the game still connects through the relay', async ({ browser }) => {
  await connectWithRoute(browser, 'all', false, true);
});
