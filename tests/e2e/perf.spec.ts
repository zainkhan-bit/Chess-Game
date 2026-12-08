import { test, expect } from '@playwright/test';
import { clickMove, startPvc } from './helpers';

// PERF-01..03: computer reply time per difficulty (NFR-02). Times include the 450 ms minimum "thinking" delay.
const LIMITS = { easy: 1500, medium: 2000, hard: 3000 } as const;

for (const [i, level] of (['easy', 'medium', 'hard'] as const).entries()) {
  test(`PERF-0${i + 1} ${level} computer replies within ${LIMITS[level]} ms`, async ({ page }) => {
    const wasm = page.waitForResponse((r) => r.url().includes('stockfish-19-lite-single.wasm') && r.ok());
    await startPvc(page, level);
    await wasm;
    await page.waitForTimeout(500); // let the engine finish its UCI handshake
    const times: number[] = [];
    for (const [from, to] of [['e2', 'e4'], ['g1', 'f3'], ['f1', 'c4']] as const) {
      await clickMove(page, from, to);
      const t0 = Date.now();
      const n = parseInt(await page.getByTestId('ply-count').innerText(), 10);
      if (n % 2 === 0) break; // our planned move was not legal after the engine's reply; stop measuring
      await expect(page.getByTestId('ply-count')).toHaveText(new RegExp(`^${n + 1} pl`), { timeout: 10_000 });
      times.push(Date.now() - t0);
    }
    console.log(`${level}: reply times ms = ${times.join(', ')}`);
    expect(times.length).toBeGreaterThan(0);
    for (const t of times) expect(t).toBeLessThan(LIMITS[level]);
  });
}
