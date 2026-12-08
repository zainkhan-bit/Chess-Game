/**
 * Captures real screenshots of the running application for the documentation
 * (docs/screenshots). These are generated from the actual build, not mock-ups.
 */
import { expect, test } from '@playwright/test';
import { clickMove, clickSquare, dragMove, startPvc, startPvp } from './helpers';

const out = (name: string) => `docs/screenshots/${name}.png`;

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
});

test('SS screens', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out('01-welcome') });
  await page.getByTestId('play-now').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('02-main-menu') });
  await page.getByTestId('menu-new-game').click();
  await page.locator('#white-name').fill('Zain');
  await page.locator('#black-name').fill('Sameer');
  await page.waitForTimeout(500);
  await page.screenshot({ path: out('03-game-mode') });
  await page.getByTestId('mode-pvc').click();
  await page.getByTestId('mode-next').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('04-ai-difficulty') });

  // Game screen mid-game with selection + legal moves (PvP to control the position).
  await startPvp(page);
  for (const [f, t] of [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4'], ['g8', 'f6'], ['f3', 'g5'], ['d7', 'd5'], ['e4', 'd5'], ['c6', 'a5']]) await clickMove(page, f, t);
  await clickSquare(page, 'c4');
  await page.waitForTimeout(700);
  await page.screenshot({ path: out('05-game-screen') });
  await clickSquare(page, 'c4');

  // Check indication
  await clickMove(page, 'c4', 'b5');
  await page.waitForTimeout(900);
  await page.screenshot({ path: out('05b-check') });

  // Game over (Scholar's mate)
  await startPvp(page);
  for (const [f, t] of [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6'], ['f1', 'c4'], ['g8', 'f6'], ['h5', 'f7']]) await dragMove(page, f, t);
  await expect(page.getByTestId('game-over')).toBeVisible();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: out('06-game-over') });

  // Promotion dialog
  await startPvp(page);
  for (const [f, t] of [['h2', 'h4'], ['g7', 'g5'], ['h4', 'g5'], ['g8', 'f6'], ['g5', 'f6'], ['h7', 'h5'], ['f6', 'e7'], ['h5', 'h4'], ['e7', 'd8']]) await clickMove(page, f, t);
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('05c-promotion') });

  // Instructions + settings
  await page.goto('./');
  await page.getByRole('button', { name: 'How to Play' }).first().click();
  await page.getByRole('button', { name: 'The pieces' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('07-instructions') });
  await page.goto('./');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('08-settings') });

  // Light theme + emerald board, PvC vs Stockfish
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.getByRole('radio', { name: 'Emerald' }).click();
  await startPvc(page, 'hard');
  await clickMove(page, 'd2', 'd4');
  await expect(page.getByTestId('move-history').locator('li span').nth(2)).not.toHaveText('', { timeout: 20_000 });
  await clickSquare(page, 'g1');
  await page.waitForTimeout(700);
  await page.screenshot({ path: out('09-light-theme-vs-stockfish') });

  // Mobile
  await page.evaluate(() => localStorage.clear());
  await page.setViewportSize({ width: 390, height: 844 });
  await startPvp(page);
  await clickMove(page, 'e2', 'e4');
  await clickSquare(page, 'd7');
  await page.waitForTimeout(600);
  await page.screenshot({ path: out('10-mobile'), fullPage: true });
});

test('SS online lobby', async ({ page }) => {
  await page.goto('./');
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-new-game').click();
  await page.getByTestId('mode-online').click();
  await page.locator('#white-name').fill('Zain');
  await page.getByTestId('mode-next').click();
  await page.getByTestId('online-create').click();
  await expect(page.getByTestId('online-code')).toHaveText(/^[A-Z2-9]{6}$/);
  await page.waitForTimeout(700);
  await page.screenshot({ path: out('11-online-lobby') });
});
