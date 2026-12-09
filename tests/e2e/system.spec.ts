import { expect, test, type Page } from '@playwright/test';
import { clickSquare, dragMove, startPvc, startPvp } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
});

test("ST-01 PvP full game: Fool's mate by drag-and-drop ends in checkmate and Play Again resets", async ({ page }) => {
  await startPvp(page);
  for (const [f, t] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) await dragMove(page, f, t);
  const over = page.getByTestId('game-over');
  await expect(over).toBeVisible();
  await expect(over).toContainText('Checkmate');
  await expect(over).toContainText('Player 2 wins!');
  await expect(page.getByTestId('check-indicator')).toBeVisible();
  await over.getByRole('button', { name: 'Review Board' }).click();
  await expect(over).toBeHidden();
  await page.getByRole('button', { name: 'Show Result' }).click();
  await page.getByTestId('game-over').getByRole('button', { name: 'Play Again' }).click();
  await expect(page.getByTestId('move-history')).toContainText('No moves yet');
  await page.getByTestId('game-menu').click();
  await expect(page.getByTestId('stats')).toContainText('1'); // games played counter
});

test('ST-02 PvP stalemate scenario is detected as a draw', async ({ page }) => {
  // Fastest known stalemate (Sam Loyd, 10 moves).
  await startPvp(page);
  const moves = [['e2', 'e3'], ['a7', 'a5'], ['d1', 'h5'], ['a8', 'a6'], ['h5', 'a5'], ['h7', 'h5'], ['h2', 'h4'], ['a6', 'h6'], ['a5', 'c7'], ['f7', 'f6'], ['c7', 'd7'], ['e8', 'f7'], ['d7', 'b7'], ['d8', 'd3'], ['b7', 'b8'], ['d3', 'h7'], ['b8', 'c8'], ['f7', 'g6'], ['c8', 'e6']];
  for (const [i, [f, t]] of moves.entries()) {
    await clickSquare(page, f);
    // Wait for the piece to be selected before clicking the target (as a human would).
    await expect(page.locator(`[data-square="${f}"]`)).toHaveAttribute('aria-selected', 'true');
    await clickSquare(page, t);
    // Wait for the move to register (as a human would) before playing the next one.
    if (i < moves.length - 1) await expect(page.getByTestId('ply-count')).toHaveText(new RegExp(`^${i + 1} pl`));
  }
  const over = page.getByTestId('game-over');
  await expect(over).toContainText('Stalemate');
  await expect(over).toContainText('Draw');
});

async function playRandomHumanMove(page: Page, color: 'w' | 'b') {
  const own = page.locator(`[data-piece^="${color}"]`);
  const count = await own.count();
  const order = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (const i of order) {
    const sq = (await own.nth(i).getAttribute('data-testid'))!.replace('piece-', '');
    await clickSquare(page, sq);
    const hints = page.locator('[data-testid^="hint-"]');
    if ((await hints.count()) === 0) continue;
    const target = (await hints.first().getAttribute('data-testid'))!.replace('hint-', '');
    await clickSquare(page, target);
    const promo = page.getByTestId('promote-q');
    if (await promo.isVisible().catch(() => false)) await promo.click();
    return true;
  }
  return false;
}

test('ST-03 PvC full game against the Easy engine plays to a finished result', async ({ page }) => {
  test.setTimeout(240_000);
  await startPvc(page, 'easy');
  const over = page.getByTestId('game-over');
  for (let ply = 0; ply < 200; ply++) {
    if (await over.isVisible()) break;
    // wait for our turn
    await expect(page.getByRole('status')).toContainText(/white to move|check|checkmate|stalemate|draw/i, { timeout: 20_000 });
    if (await over.isVisible()) break;
    await playRandomHumanMove(page, 'w');
    await page.waitForTimeout(150);
  }
  await expect(over).toBeVisible({ timeout: 20_000 });
  const text = await over.innerText();
  expect(text).toMatch(/Checkmate|Stalemate|Draw|Time out/i);
  test.info().annotations.push({ type: 'result', description: text.replace(/\s+/g, ' ').slice(0, 120) });
});

test('ST-04 save and resume a game in progress after a page reload', async ({ page }) => {
  await startPvp(page);
  await dragMove(page, 'e2', 'e4');
  await dragMove(page, 'c7', 'c5');
  await page.reload();
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-continue').click();
  await expect(page.getByTestId('move-history')).toContainText('c5');
  await dragMove(page, 'g1', 'f3');
  await expect(page.getByTestId('move-history')).toContainText('Nf3');
});
