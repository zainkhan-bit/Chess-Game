import { expect, test } from '@playwright/test';
import { clickMove, clickSquare, dragMove, pieceAt, startPvc, startPvp } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
});

test('UI-01 navigation between all eight screens', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Classic chess/ })).toBeVisible();
  await page.getByRole('button', { name: 'How to Play' }).first().click();
  await expect(page.getByRole('heading', { name: 'Objective' })).toBeVisible();
  for (const tab of ['The pieces', 'Special moves', 'Check & draws', 'Controls']) {
    await page.getByRole('button', { name: tab }).click();
    await expect(page.getByRole('heading', { name: tab, exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByTestId('play-now').click();
  await expect(page.getByRole('heading', { name: 'Ready for a game?' })).toBeVisible();
  await expect(page.getByTestId('menu-continue')).toBeDisabled();
  await page.getByTestId('menu-new-game').click();
  await expect(page.getByRole('heading', { name: 'Choose a game mode' })).toBeVisible();
  await page.getByTestId('mode-pvc').click();
  await page.getByTestId('mode-next').click();
  await expect(page.getByRole('heading', { name: 'Choose difficulty' })).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).first().click();
  await expect(page.getByRole('heading', { name: 'Choose a game mode' })).toBeVisible();
});

test('UI-02 click-to-move with legal-move hints and illegal move rejection', async ({ page }) => {
  await startPvp(page);
  await clickSquare(page, 'g1');
  await expect(page.getByTestId('hint-f3')).toBeVisible();
  await expect(page.getByTestId('hint-h3')).toBeVisible();
  await clickSquare(page, 'g4'); // illegal target: deselects
  await expect(page.getByTestId('hint-f3')).toHaveCount(0);
  await expect(page.getByTestId('move-history')).toContainText('No moves yet');
  await clickMove(page, 'g1', 'f3');
  await expect(page.getByTestId('move-history')).toContainText('Nf3');
  await expect(pieceAt(page, 'f3')).toHaveAttribute('data-piece', 'wn');
});

test('UI-03 drag-and-drop moves and snaps back on illegal drop', async ({ page }) => {
  await startPvp(page);
  await dragMove(page, 'e2', 'e5'); // illegal
  await expect(page.getByTestId('move-history')).toContainText('No moves yet');
  await expect(pieceAt(page, 'e2')).toHaveAttribute('data-piece', 'wp');
  await dragMove(page, 'e2', 'e4');
  await expect(page.getByTestId('move-history')).toContainText('e4');
  await dragMove(page, 'e7', 'e5');
  await expect(page.getByTestId('move-history')).toContainText('e5');
});

test('UI-04 keyboard play: arrows + Enter', async ({ page }) => {
  await startPvp(page);
  await page.locator('[data-square="e2"]').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('move-history')).toContainText('e4');
});

test('UI-05 flip board changes orientation', async ({ page }) => {
  await startPvp(page);
  const before = await page.locator('[data-square="a1"]').boundingBox();
  await page.getByTestId('btn-flip').click();
  const after = await page.locator('[data-square="a1"]').boundingBox();
  expect(after!.y).toBeLessThan(before!.y);
  expect(after!.x).toBeGreaterThan(before!.x);
});

test('UI-06 Player vs Computer uses the real Stockfish engine and replies', async ({ page }) => {
  const wasm = page.waitForResponse((r) => r.url().includes('stockfish-19-lite-single.wasm') && r.ok());
  await startPvc(page, 'medium');
  await wasm;
  await clickMove(page, 'e2', 'e4');
  await expect(page.getByTestId('move-history').locator('li').first().locator('span').nth(2)).not.toHaveText('', { timeout: 15_000 });
  await expect(page.getByText(/built-in engine is playing/)).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText(/white to move/i);
  // undo takes back both plies
  await page.getByTestId('btn-undo').click();
  await expect(page.getByTestId('move-history')).toContainText('No moves yet');
});

test('UI-07 playing Black: the computer opens the game', async ({ page }) => {
  await startPvc(page, 'easy', 'Black');
  await expect(page.getByTestId('move-history').locator('li')).toHaveCount(1, { timeout: 15_000 });
  const a8 = await page.locator('[data-square="a8"]').boundingBox();
  const a1 = await page.locator('[data-square="a1"]').boundingBox();
  expect(a8!.y).toBeGreaterThan(a1!.y); // board is shown from Black's side
});

test('UI-08 settings persist and apply (theme, board, legal hints)', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('radio', { name: 'Light' }).click();
  await page.getByRole('radio', { name: 'Emerald' }).click();
  await page.getByRole('switch', { name: 'Show legal moves' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-board', 'emerald');
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-new-game').click();
  await page.getByTestId('mode-next').click();
  await clickSquare(page, 'e2');
  await expect(page.getByTestId('hint-e4')).toHaveCount(0);
});

test('UI-09 responsive layout on a phone-sized screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await startPvp(page);
  const board = await page.getByTestId('chessboard').boundingBox();
  expect(board!.width).toBeGreaterThan(330);
  expect(board!.width).toBeLessThanOrEqual(390);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await dragMove(page, 'd2', 'd4');
  await expect(page.getByTestId('move-history')).toContainText('d4');
});

test('UI-10 clock counts down when a time control is set', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('radio', { name: '5 min' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await startPvp(page);
  await expect(page.getByTestId('clock-w')).toHaveText('05:00');
  await clickMove(page, 'e2', 'e4');
  await page.waitForTimeout(2200);
  await expect(page.getByTestId('clock-b')).not.toHaveText('05:00');
  await expect(page.getByTestId('clock-w')).toHaveText('05:00');
});

test('UI-11 no console errors during a game', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await startPvc(page, 'easy');
  await clickMove(page, 'd2', 'd4');
  await expect(page.getByTestId('move-history').locator('li span').nth(2)).not.toHaveText('', { timeout: 15_000 });
  expect(errors).toEqual([]);
});
