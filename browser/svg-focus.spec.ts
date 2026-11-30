import {
  test,
  expect,
  devices,
  type Locator,
  type Page,
  type TestInfo,
} from '@playwright/test';

async function settled(page: Page): Promise<void> {
  await expect(page.locator('#batch-status')).toHaveAttribute(
    'data-phase',
    'complete',
  );
}
async function evaluations(page: Page): Promise<number> {
  return Number(
    await page.locator('#batch-status').getAttribute('data-evaluations'),
  );
}
async function painted(page: Page, previous: number): Promise<void> {
  await expect.poll(() => evaluations(page)).toBeGreaterThan(previous);
  await settled(page);
}
async function geometricFocus(identity: Locator): Promise<void> {
  await expect(identity).toBeFocused();
  await expect(identity).toHaveCSS('outline-style', 'none');
  const indicator = identity.locator(':scope > polygon');
  await expect(indicator).toHaveCSS('stroke-width', '0.13px');
  await expect(indicator).toHaveCSS(
    'stroke',
    /rgb\((195, 122, 27|146, 85, 7)\)/,
  );
}
async function touchEdit(
  page: Page,
  cell: Locator,
  info: TestInfo,
  label: string,
): Promise<void> {
  // Typing before touching also exercises focus-visible modality restoration.
  await page.locator('#q').fill('2');
  const previous = await evaluations(page);
  const oldCell = await cell.elementHandle();
  if (!oldCell) throw new Error('Cell missing');
  await cell.tap();
  await page.locator('#board').screenshot({
    path: info.outputPath(`${label}-after-touch.png`),
  });
  await geometricFocus(cell);
  await painted(page, previous);
  await expect
    .poll(() => oldCell.evaluate((node) => node.isConnected))
    .toBe(false);
  await geometricFocus(cell);
  await page.locator('#board').screenshot({
    path: info.outputPath(`${label}-after-evaluation.png`),
  });
  await oldCell.dispose();
}

for (const profile of ['generic', 'memoir'] as const)
  for (const orientation of ['pointy', 'flat'] as const)
    test(`${profile} ${orientation}: touch focus stays on geometry across zoom and evaluation`, async ({
      browser,
      browserName,
      baseURL,
    }, info) => {
      if (!baseURL) throw new Error('Missing browser base URL');
      const context = await browser.newContext({
        ...devices[browserName === 'chromium' ? 'Pixel 7' : 'iPhone 13'],
        baseURL,
        locale: 'en-US',
      });
      try {
        const page = await context.newPage();
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto('/');
        await settled(page);
        if (profile === 'memoir') {
          await page.locator('#ruleset').selectOption('memoir44.refresh2025');
          await settled(page);
        }
        await page.locator('#orientation').selectOption(orientation);
        const cell = page.locator('[data-cell="2,0"]');
        const nativeHighlight = await cell.evaluate((node) =>
          getComputedStyle(node).getPropertyValue(
            '-webkit-tap-highlight-color',
          ),
        );
        // Capture every pointer/render-restored focus, including before completion.
        const events = await page.evaluateHandle(() => {
          const samples: { identity: string | null; outline: string }[] = [];
          document
            .getElementById('board')
            ?.addEventListener('focusin', (event) => {
              const node = event.target;
              if (
                node instanceof SVGElement &&
                node.matches('[data-cell],[data-edge]')
              )
                samples.push({
                  identity:
                    node.getAttribute('data-cell') ??
                    node.getAttribute('data-edge'),
                  outline: getComputedStyle(node).outlineStyle,
                });
            });
          return samples;
        });
        const types = ['infantry', 'armor', 'artillery'] as const;
        const terrains = ['Hill', 'Forest', 'Town'];
        for (const [index, zoom] of ['fit', 'in', 'out'].entries()) {
          await page.locator('#fit').click();
          if (zoom === 'in') {
            await page.locator('#zoom-in').click();
            await page.locator('#zoom-in').click();
          } else if (zoom === 'out') await page.locator('#zoom-out').click();
          if (profile === 'generic') {
            await page.locator('#mode').selectOption('add-obstacle');
            await touchEdit(page, cell, info, zoom);
            await expect(cell.locator('.obstacle-symbol')).toHaveText(
              index === 0 ? '■' : `■${index + 1}`,
            );
          } else {
            const type = types[index];
            const terrain = terrains[index];
            if (!type || !terrain) throw new Error('Missing fixture');
            await page
              .getByRole('button', { name: 'Unit palette', exact: true })
              .click();
            await page
              .getByRole('button', {
                name: `Place ${type[0]?.toUpperCase()}${type.slice(1)}`,
                exact: true,
              })
              .click();
            await touchEdit(page, cell, info, `${zoom}-unit`);
            await expect(cell.locator(`.unit-${type}`)).toHaveCount(1);
            await page
              .getByRole('button', { name: 'Terrain palette', exact: true })
              .click();
            await page
              .getByRole('button', { name: `Paint ${terrain}`, exact: true })
              .click();
            await touchEdit(page, cell, info, `${zoom}-terrain`);
            await expect(cell).toHaveClass(
              new RegExp(`terrain-${terrain.toLowerCase()}`),
            );
            await expect(cell.locator(`.unit-${type}`)).toHaveCount(1);
          }
          await expect(cell).toHaveCSS(
            '-webkit-tap-highlight-color',
            nativeHighlight,
          );
          await page.locator('#mode').selectOption('inspect');
          await cell.tap();
          await geometricFocus(cell);
          await expect(page.locator('#selections')).toContainText(
            'Target: 2,0',
          );
          // Ordinary native controls keep focus and their own indicator.
          await page.locator('#q').tap();
          await expect(page.locator('#q')).toBeFocused();
          await expect(cell).not.toBeFocused();
        }
        if (profile === 'generic') {
          await page.locator('#mode').selectOption('edge');
          const edge = page.locator('[data-edge="1,0|2,0"]');
          // A vertical SVG line has a zero-width box; use a real hit-tested tap.
          await cell.scrollIntoViewIfNeeded();
          const bounds = await edge.boundingBox();
          if (!bounds) throw new Error('Missing edge bounds');
          const point = {
            x: bounds.x + bounds.width / 2,
            y: bounds.y + bounds.height / 2,
          };
          expect(
            await page.evaluate(
              ({ x, y }) =>
                document
                  .elementFromPoint(x, y)
                  ?.closest('[data-edge]')
                  ?.getAttribute('data-edge'),
              point,
            ),
          ).toBe('1,0|2,0');
          await page.touchscreen.tap(point.x, point.y);
          await expect(edge).toBeFocused();
          await expect(edge).toHaveCSS('outline-style', 'none');
          await expect(page.locator('#edge-features')).toContainText('1,0|2,0');
          await expect(edge).toHaveCSS(
            'stroke',
            /rgb\((195, 122, 27|146, 85, 7)\)/,
          );
        }
        const samples = await events.jsonValue();
        expect(samples.length).toBeGreaterThan(3);
        expect(samples.every((sample) => sample.outline === 'none')).toBe(true);
        await info.attach('focus-events', {
          body: JSON.stringify(samples, null, 2),
          contentType: 'application/json',
        });
        await events.dispose();
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const profile of ['generic', 'memoir'] as const)
  test(`${profile}: keyboard cell, edge and root focus remain visible`, async ({
    page,
  }, info) => {
    await page.goto('/');
    await settled(page);
    if (profile === 'memoir') {
      await page.locator('#ruleset').selectOption('memoir44.refresh2025');
      await settled(page);
    }
    for (const orientation of ['pointy', 'flat']) {
      await page.locator('#orientation').selectOption(orientation);
      await page.locator('#board').focus();
      await page.keyboard.press('Home');
      const cell = page.locator('#board [data-cell]:focus');
      await expect(cell).toHaveCount(1);
      expect(
        await cell.evaluate((node) => node.matches(':focus-visible')),
      ).toBe(true);
      await geometricFocus(cell);
      await expect(cell.locator(':scope > polygon')).not.toHaveCSS(
        'stroke-dasharray',
        'none',
      );
      await page.keyboard.press('PageDown');
      await geometricFocus(page.locator('#board [data-cell]:focus'));
      await page.locator('[data-cell="2,0"]').focus();
      await page.keyboard.press('Control+ArrowRight');
      await expect(page.locator('[data-cell="3,0"]')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('#selections')).toContainText('Target: 3,0');
      await geometricFocus(page.locator('[data-cell="3,0"]'));
      await page.locator('#board').screenshot({
        path: info.outputPath(`keyboard-${orientation}-cell.png`),
      });
      const before = await page.locator('#board').getAttribute('viewBox');
      await page.keyboard.press('ArrowRight');
      expect(await page.locator('#board').getAttribute('viewBox')).not.toBe(
        before,
      );
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() =>
          document.getElementById('board')?.contains(document.activeElement),
        ),
      ).toBe(false);
      await page.locator('#board').focus();
      await expect(page.locator('#board')).toHaveCSS('outline-style', 'solid');
      await expect(page.locator('#board')).toHaveCSS('outline-width', '3px');
      await page.locator('#zoom-in').focus();
      await expect(page.locator('#zoom-in')).toHaveCSS(
        'outline-style',
        'solid',
      );
    }
    if (profile === 'generic') {
      await page.locator('#mode').selectOption('edge');
      await page.locator('#board').focus();
      await page.keyboard.press('End');
      const edge = page.locator('#board [data-edge]:focus');
      await expect(edge).toHaveCount(1);
      await expect(edge).toHaveCSS('outline-style', 'none');
      await expect(edge).toHaveCSS('stroke', 'rgb(146, 85, 7)');
      await expect(edge).not.toHaveCSS('stroke-dasharray', 'none');
      await page.keyboard.press('Enter');
      await expect(edge).toBeFocused();
      await expect(page.locator('#edge-features')).not.toBeEmpty();
      await page
        .locator('#board')
        .screenshot({ path: info.outputPath('keyboard-edge.png') });
    }
  });

test('pointer drags and cancellation retain capture safety and bounded focus', async ({
  browser,
  browserName,
  baseURL,
}) => {
  if (!baseURL) throw new Error('Missing browser base URL');
  const context = await browser.newContext({
    ...devices[browserName === 'chromium' ? 'Pixel 7' : 'iPhone 13'],
    baseURL,
    locale: 'en-US',
  });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await settled(page);
    await page.locator('#mode').selectOption('add-obstacle');
    const cell = page.locator('[data-cell="2,0"]');
    await cell.scrollIntoViewIfNeeded();
    const bounds = await cell.boundingBox();
    if (!bounds) throw new Error('Missing cell bounds');
    const point = {
      x: bounds.x + bounds.width / 2,
      y: bounds.y + bounds.height / 2,
    };
    const before = await page.locator('#board').getAttribute('viewBox');
    const count = await evaluations(page);
    await page.locator('#board').evaluate((node) => {
      node.addEventListener('pointerdown', (event) => {
        if (event instanceof PointerEvent)
          node.setAttribute('data-test-pointer', String(event.pointerId));
      });
    });
    const captured = () =>
      page
        .locator('#board')
        .evaluate((node) =>
          node.hasPointerCapture(
            Number(node.getAttribute('data-test-pointer')),
          ),
        );
    if (browserName === 'chromium') {
      const client = await context.newCDPSession(page);
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [point],
      });
      await expect.poll(captured).toBe(true);
      await expect(cell).toBeFocused();
      await expect(cell).toHaveCSS('outline-style', 'none');
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: point.x + 40, y: point.y + 10 }],
      });
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      const current = await cell.boundingBox();
      if (!current) throw new Error('Missing panned cell');
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [
          {
            x: current.x + current.width / 2,
            y: current.y + current.height / 2,
          },
        ],
      });
      await expect.poll(captured).toBe(true);
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchCancel',
        touchPoints: [],
      });
      await client.detach();
    } else {
      // WebKit's driver supports real touch taps but not touch-move injection.
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
      await expect.poll(captured).toBe(true);
      await page.mouse.move(point.x + 40, point.y + 10);
      await page.mouse.up();
    }
    await expect.poll(captured).toBe(false);
    await expect(page.locator('#board')).not.toHaveClass(/panning/);
    expect(await page.locator('#board').getAttribute('viewBox')).not.toBe(
      before,
    );
    expect(await evaluations(page)).toBe(count);
    await expect(cell.locator('.obstacle-symbol')).toHaveCount(0);
    await cell.tap();
    await painted(page, count);
    await geometricFocus(cell);
    await expect(cell.locator('.obstacle-symbol')).toHaveText('■');
  } finally {
    await context.close();
  }
});
