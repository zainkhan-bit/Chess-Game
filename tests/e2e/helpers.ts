import { expect, type Page } from '@playwright/test';

export async function squareCenter(page: Page, sq: string) {
  const box = await page.locator(`[data-square="${sq}"]`).boundingBox();
  if (!box) throw new Error(`square ${sq} not visible`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Clicks the screen at the centre of a square (hits the piece on top, like a real user). */
export async function clickSquare(page: Page, sq: string) {
  const c = await squareCenter(page, sq);
  await page.mouse.click(c.x, c.y);
}

export async function clickMove(page: Page, from: string, to: string) {
  await clickSquare(page, from);
  await clickSquare(page, to);
}

export async function dragMove(page: Page, from: string, to: string) {
  const a = await squareCenter(page, from);
  const b = await squareCenter(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 });
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
}

export async function startPvp(page: Page) {
  await page.goto('./');
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-new-game').click();
  await page.getByTestId('mode-pvp').click();
  await page.getByTestId('mode-next').click();
  await expect(page.getByTestId('chessboard')).toBeVisible();
}

export async function startPvc(page: Page, level: 'easy' | 'medium' | 'hard', color: 'White' | 'Black' = 'White') {
  await page.goto('./');
  await page.getByTestId('play-now').click();
  await page.getByTestId('menu-new-game').click();
  await page.getByTestId('mode-pvc').click();
  await page.getByTestId('mode-next').click();
  await page.getByTestId(`level-${level}`).click();
  await page.getByRole('radio', { name: color }).click();
  await page.getByTestId('start-pvc').click();
  await expect(page.getByTestId('chessboard')).toBeVisible();
}

export const pieceAt = (page: Page, sq: string) => page.locator(`[data-testid="piece-${sq}"]`).last();
