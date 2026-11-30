import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resources } from '../web/i18n.js';
const prefix = '/gordoshex/';
async function settled(page: Page): Promise<void> {
  await expect(page.locator('#batch-status')).toHaveAttribute(
    'data-phase',
    'complete',
  );
}
async function at(page: Page, q: string, r: string): Promise<void> {
  await page.locator('#q').fill(q);
  await page.locator('#r').fill(r);
  await page.locator('#coordinate button').click();
}
for (const language of ['en', 'es'] as const)
  test.describe(language, () => {
    test.use({ locale: language === 'es' ? 'es-CO' : 'en-US' });
    const labels = resources[language];
    test('direct subpath navigation loads production JS, CSS and favicon without external requests or root fallback', async ({
      page,
      request,
    }) => {
      const requested: string[] = [],
        failures: string[] = [],
        errors: string[] = [];
      page.on('request', (item) => requested.push(item.url()));
      page.on('response', (item) => {
        if (item.status() >= 400)
          failures.push(`${item.status()} ${item.url()}`);
      });
      page.on('requestfailed', (item) => failures.push(item.url()));
      page.on('pageerror', (error) => errors.push(error.message));
      const response = await page.goto(prefix);
      expect(response?.status()).toBe(200);
      await settled(page);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('h1')).toHaveText('GordosHex');
      await expect(page.locator('#board-count')).toContainText('117');
      await expect(page.locator('header')).toHaveCSS(
        'background-color',
        'rgb(23, 51, 64)',
      );
      for (const selector of [
        'script[type="module"]',
        'link[rel="stylesheet"]',
        'link[rel="icon"]',
      ]) {
        const attribute = selector.startsWith('script') ? 'src' : 'href';
        const path = await page.locator(selector).getAttribute(attribute);
        expect(path).toBeTruthy();
        expect(path?.startsWith(prefix)).toBe(true);
        if (!path) throw new Error('Missing asset');
        const asset = await request.get(path);
        expect(asset.status()).toBe(200);
        if (selector.includes('icon')) {
          expect(asset.headers()['content-type']).toContain('image/svg+xml');
          expect(await asset.text()).toContain('<svg');
        }
      }
      const license = await request.get(prefix + 'LICENSE');
      expect(license.status()).toBe(200);
      expect(await license.text()).toBe(
        readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'),
      );
      const manifest: unknown = JSON.parse(
        readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
      );
      const lock: unknown = JSON.parse(
        readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'),
      );
      expect(manifest).toMatchObject({ version: '0.1.1' });
      expect(lock).toMatchObject({
        version: '0.1.1',
        packages: { '': { version: '0.1.1' } },
      });
      await page.goto(prefix + 'index.html');
      await settled(page);
      expect(requested.length).toBeGreaterThanOrEqual(3);
      for (const url of requested)
        expect(url.startsWith('http://127.0.0.1:4175' + prefix), url).toBe(
          true,
        );
      expect(failures).toEqual([]);
      expect(errors).toEqual([]);
      expect((await request.get('/')).status()).toBe(404);
      expect((await request.get('/assets/not-present.js')).status()).toBe(404);
      expect((await request.get(prefix + 'not-present.js')).status()).toBe(404);
    });
    test('generic contact policies, editing, range and language persistence work at the repository subpath', async ({
      page,
    }) => {
      const external: string[] = [];
      page.on('request', (item) => {
        if (!item.url().startsWith('http://127.0.0.1:4175' + prefix))
          external.push(item.url());
      });
      await page.goto(prefix);
      await settled(page);
      for (const policy of [
        'generic.interior-only',
        'generic.interior-and-edge',
        'generic.any-contact',
      ]) {
        await page.locator('#ruleset').selectOption(policy);
        await settled(page);
        await expect(page.locator('[data-cell="2,0"]')).toHaveClass(/blocked/);
        await expect(page.locator('#target-inspection')).toContainText(
          '[1/4, 3/4]',
        );
      }
      await page.locator('#mode').selectOption('add-obstacle');
      await at(page, '3', '0');
      await settled(page);
      await page.locator('#mode').selectOption('inspect');
      await at(page, '4', '0');
      await expect(
        page.locator('#target-inspection .evidence.blocking'),
      ).toHaveCount(2);
      await page.locator('#unlimited').uncheck();
      await page.locator('#radius').fill('2');
      await settled(page);
      await expect(page.locator('[data-cell="4,0"]')).toHaveClass(
        /out-of-range/,
      );
      const count = await page
        .locator('#batch-status')
        .getAttribute('data-evaluations');
      const camera = await page.locator('#board').getAttribute('viewBox');
      const other = language === 'en' ? 'es' : 'en';
      await page.locator('#language').selectOption(other);
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      expect(
        await page.locator('#batch-status').getAttribute('data-evaluations'),
      ).toBe(count);
      expect(await page.locator('#board').getAttribute('viewBox')).toBe(camera);
      await page.reload();
      await settled(page);
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      await expect(page.locator('#unlimited')).toBeChecked();
      expect(external).toEqual([]);
    });
    test('Memoir artillery keeps blocked physical LOS separate from requirements and has valid project links', async ({
      page,
    }) => {
      const requested: string[] = [];
      page.on('request', (item) => requested.push(item.url()));
      await page.goto(prefix);
      await settled(page);
      await page.locator('#ruleset').selectOption('memoir44.refresh2025');
      await settled(page);
      await page
        .getByRole('button', { name: labels['memoir.tab.unit'], exact: true })
        .click();
      await page
        .getByRole('button', {
          name: labels['memoir.place'] + ' ' + labels['memoir.unit.artillery'],
          exact: true,
        })
        .click();
      await at(page, '0', '0');
      await settled(page);
      const target = page.locator('[data-cell="2,0"]');
      await expect(target).toHaveAttribute('data-physical-los', 'blocked');
      await expect(target).toHaveAttribute('data-range', 'in-range');
      await expect(target).toHaveAttribute('data-engine-visible', 'false');
      await expect(target).toHaveClass(/requirements-met/);
      await expect(target.locator('.exemption-symbol')).toHaveText('A');
      await expect(page.locator('#target-inspection')).toContainText(
        labels['memoir.artillery-note'],
      );
      await page.locator('#unlimited').uncheck();
      await page.locator('#radius').fill('1');
      await settled(page);
      await expect(target).toHaveClass(/out-of-range/);
      await expect(target.locator('.exemption-symbol')).toHaveCount(0);
      await expect(target).toHaveAttribute('data-physical-los', 'blocked');
      await expect(
        page.locator(
          'footer a[href="https://github.com/dosgordosjuegan/gordoshex"]',
        ),
      ).toHaveCount(1);
      await expect(
        page.locator(
          'footer a[href="https://www.youtube.com/@DosGordosJuegan"]',
        ),
      ).toHaveCount(1);
      for (const url of requested)
        expect(url.startsWith('http://127.0.0.1:4175' + prefix), url).toBe(
          true,
        );
    });
  });
