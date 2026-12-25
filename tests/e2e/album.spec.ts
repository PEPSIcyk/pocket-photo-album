import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { expect, test, type Locator, type Page } from '@playwright/test';

const SCREENSHOT_DIR =
  'C:\\Users\\Lenovo\\.gemini\\antigravity\\scratch\\teamwork_tmp\\7d342310-c0d5-4d09-8fb3-0f5cf19686cf\\screenshots';

// Pure-Node deterministic PNG generator for black-box upload testing
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createSolidPngBuffer(
  width: number,
  height: number,
  rgb: [number, number, number],
): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < width; x += 1) {
      const px = rowStart + 1 + x * 3;
      raw[px] = rgb[0];
      raw[px + 1] = rgb[1];
      raw[px + 2] = rgb[2];
    }
  }

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function attachErrorCollectors(page: Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message || String(err));
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const loc = msg.location()?.url;
      consoleErrors.push(loc ? `${msg.text()} (${loc})` : msg.text());
    }
  });

  return {
    assertZeroErrors: () => {
      expect(pageErrors, `Uncaught pageerror(s): ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Console error(s): ${consoleErrors.join(' | ')}`).toEqual([]);
    },
  };
}

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    dims.scrollWidth,
    `Horizontal overflow detected at "${contextLabel}": scrollWidth=${dims.scrollWidth} > innerWidth=${dims.innerWidth}`,
  ).toBeLessThanOrEqual(dims.innerWidth);
}

async function getComputedFontFamily(locator: Locator): Promise<string> {
  return locator.evaluate((el) => window.getComputedStyle(el).fontFamily);
}

async function assertPagesHaveAtMostThreePhotos(page: Page) {
  const counts = await page.locator('.scrapbook-page').evaluateAll((pages) =>
    pages.map((p) => p.querySelectorAll('.photo-slot').length),
  );
  expect(counts.length).toBeGreaterThan(0);
  for (const count of counts) {
    expect(count).toBeLessThanOrEqual(3);
  }
}

test.describe('Pocket Photo Album - Black-box Acceptance Suite', () => {
  test('1. Cover, inner pages, overflow checks across viewports (including 375x667) & screenshots', async ({
    page,
    browser,
  }, testInfo) => {
    const errors = attachErrorCollectors(page);
    const isDesktop = testInfo.project.name === 'msedge-desktop';

    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    // Cover checks
    await expect(page.getByRole('heading', { name: '我们的日常纪念册' })).toBeVisible();
    await expect(page.getByTestId('open-book-btn')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-cover`);

    if (!isDesktop) {
      await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'cover.png'),
        fullPage: false,
      });
    }

    // Settings modal overflow check on cover
    await page.getByTestId('settings-btn').click();
    await expect(page.getByTestId('settings-modal')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-settings-modal`);
    await page.getByRole('button', { name: '关闭设置弹窗' }).click();
    await expect(page.getByTestId('settings-modal')).toBeHidden();

    // Open book -> preset inner pages with 2-3 photos per page
    await page.getByTestId('open-book-btn').click();
    await expect(page.getByTestId('page-indicator')).toBeVisible();
    await assertPagesHaveAtMostThreePhotos(page);
    const firstPagePhotoCount = await page
      .locator('.scrapbook-page')
      .first()
      .locator('.photo-slot')
      .count();
    expect(firstPagePhotoCount).toBeGreaterThanOrEqual(2);
    expect(firstPagePhotoCount).toBeLessThanOrEqual(3);
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-inner-page`);

    if (isDesktop) {
      await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'desktop-spread.png'),
        fullPage: false,
      });
    } else {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'mobile-inner-page.png'),
        fullPage: false,
      });
    }

    // Page flipping forward / backward & TOC drawer jump
    if (isDesktop) {
      await expect(page.getByTestId('page-indicator')).toContainText('第 1–2 / 4 页');
      await page.getByTestId('next-page-btn').click();
      await expect(page.getByTestId('page-indicator')).toContainText('第 3–4 / 4 页');
      await page.getByTestId('prev-page-btn').click();
      await expect(page.getByTestId('page-indicator')).toContainText('第 1–2 / 4 页');
    } else {
      await expect(page.getByTestId('page-indicator')).toContainText('第 1 / 4 页');
      await page.getByTestId('next-page-btn').click();
      await expect(page.getByTestId('page-indicator')).toContainText('第 2 / 4 页');
      await page.getByTestId('prev-page-btn').click();
      await expect(page.getByTestId('page-indicator')).toContainText('第 1 / 4 页');
    }

    // TOC drawer open, overflow check, and jump
    await page.getByTestId('toc-btn').click();
    await expect(page.getByTestId('toc-drawer')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-toc-drawer`);
    await page.getByTestId('toc-page-3').click();
    await expect(page.getByTestId('toc-drawer')).toBeHidden();
    if (isDesktop) {
      await expect(page.getByTestId('page-indicator')).toContainText('第 3–4 / 4 页');
    } else {
      await expect(page.getByTestId('page-indicator')).toContainText('第 4 / 4 页');
    }

    // Jump back to page 1 for pick-up & 3D flip tests
    await page.getByTestId('toc-btn').click();
    await page.getByTestId('toc-page-0').click();
    await expect(page.getByTestId('photo-slot-photo-1')).toBeVisible();

    // Pick up photo-1 -> lifted-card visible AND slot becomes empty
    await page.getByTestId('photo-slot-photo-1').click();
    const liftedCard = page.getByTestId('lifted-card');
    await expect(liftedCard).toBeVisible();
    await expect(liftedCard).toHaveAttribute('data-flipped', 'false');
    await expect(page.getByTestId('photo-slot-photo-1')).toHaveAttribute(
      'data-empty-slot',
      'true',
    );
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-lifted-front`);

    if (!isDesktop) {
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'lifted-front.png'),
        fullPage: false,
      });
    }

    // 3D flip to back -> shows date, weather, diary text
    await page.getByTestId('flip-card-btn').click();
    await expect(liftedCard).toHaveAttribute('data-flipped', 'true');
    await expect(page.getByTestId('lifted-back-diary')).toContainText('草莓蛋糕');
    await expect(liftedCard).toContainText('2024. 05. 18 (周六)');
    await expect(liftedCard.locator('[aria-label="晴朗"]')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-lifted-back`);

    if (!isDesktop) {
      await page.waitForTimeout(700);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'lifted-back.png'),
        fullPage: false,
      });
    }

    // Flip back to front
    await page.getByTestId('flip-card-btn').click();
    await expect(liftedCard).toHaveAttribute('data-flipped', 'false');

    // Navigate prev/next across page boundary -> empty slot syncs across pages
    await page.getByTestId('next-photo-btn').click(); // photo-2 (page 1)
    await expect(page.getByTestId('lifted-front-caption')).toContainText('巷口咖啡馆的窗边');
    await expect(page.getByTestId('photo-slot-photo-2')).toHaveAttribute(
      'data-empty-slot',
      'true',
    );
    await expect(page.getByTestId('photo-slot-photo-1')).toHaveAttribute(
      'data-empty-slot',
      'false',
    );

    await page.getByTestId('next-photo-btn').click(); // photo-3 (page 1)
    await page.getByTestId('next-photo-btn').click(); // photo-4 (page 2)
    await expect(page.getByTestId('lifted-front-caption')).toContainText('海边橘子汽水');
    await expect(page.getByTestId('photo-slot-photo-4')).toHaveAttribute(
      'data-empty-slot',
      'true',
    );

    await page.getByTestId('next-photo-btn').click(); // photo-5
    await page.getByTestId('next-photo-btn').click(); // photo-6
    await page.getByTestId('next-photo-btn').click(); // photo-7 (page 3 -> syncs even on desktop!)
    await expect(page.getByTestId('lifted-front-caption')).toContainText('周末早市的洋甘菊');
    await expect(page.getByTestId('photo-slot-photo-7')).toHaveAttribute(
      'data-empty-slot',
      'true',
    );
    if (isDesktop) {
      await expect(page.getByTestId('page-indicator')).toContainText('第 3–4 / 4 页');
    } else {
      await expect(page.getByTestId('page-indicator')).toContainText('第 3 / 4 页');
    }

    await page.getByTestId('prev-photo-btn').click(); // back to photo-6 (page 2)
    await expect(page.getByTestId('photo-slot-photo-6')).toHaveAttribute(
      'data-empty-slot',
      'true',
    );

    // Put back photo
    await page.getByTestId('put-back-btn').click();
    await expect(liftedCard).toBeHidden();
    await expect(page.getByTestId('photo-slot-photo-6')).toHaveAttribute(
      'data-empty-slot',
      'false',
    );

    // Explicit 375x667 iPhone SE small mobile portrait viewport check
    if (!isDesktop) {
      const seContext = await browser.newContext({
        viewport: { width: 375, height: 667 },
        hasTouch: true,
        isMobile: true,
      });
      const sePage = await seContext.newPage();
      const seErrors = attachErrorCollectors(sePage);

      await sePage.goto('/');
      await sePage.evaluate(() => document.fonts.ready);
      await assertNoHorizontalOverflow(sePage, '375x667-cover');

      await sePage.getByTestId('open-book-btn').click();
      await expect(sePage.getByTestId('page-indicator')).toContainText('第 1 / 4 页');
      await assertNoHorizontalOverflow(sePage, '375x667-inner-page');

      // Touch interaction: lift, flip, edit modal, share modal
      await sePage.getByTestId('photo-slot-photo-1').tap();
      await expect(sePage.getByTestId('lifted-card')).toBeVisible();
      await assertNoHorizontalOverflow(sePage, '375x667-lifted-front');

      await sePage.getByTestId('flip-card-btn').tap();
      await expect(sePage.getByTestId('lifted-card')).toHaveAttribute('data-flipped', 'true');
      await assertNoHorizontalOverflow(sePage, '375x667-lifted-back');

      await sePage.getByTestId('edit-photo-btn').tap();
      await expect(sePage.getByTestId('editor-modal')).toBeVisible();
      await assertNoHorizontalOverflow(sePage, '375x667-editor-modal');
      await sePage.getByRole('button', { name: '关闭编辑弹窗' }).tap();

      await sePage.getByTestId('put-back-btn').tap();
      await sePage.getByTestId('share-btn').tap();
      await expect(sePage.getByTestId('share-modal')).toBeVisible();
      await assertNoHorizontalOverflow(sePage, '375x667-share-modal');

      seErrors.assertZeroErrors();
      await seContext.close();
    }

    errors.assertZeroErrors();
  });

  test('2. Insert, replace, edit text, switch fonts, reload persistence & isolated share restoration', async ({
    page,
    browser,
  }, testInfo) => {
    const errors = attachErrorCollectors(page);
    const isDesktop = testInfo.project.name === 'msedge-desktop';

    const coralPng = createSolidPngBuffer(32, 24, [232, 136, 148]);
    const skyBluePng = createSolidPngBuffer(32, 24, [96, 162, 224]);

    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    // Open book and trigger quick add
    await page.getByTestId('open-book-btn').click();
    await page.getByTestId('quick-add-btn').click();
    await expect(page.getByTestId('editor-modal')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-editor-create`);

    // Upload real valid PNG buffer
    await page.getByTestId('editor-file-input').setInputFiles({
      name: 'coral-memory.png',
      mimeType: 'image/png',
      buffer: coralPng,
    });
    await expect(
      page.getByTestId('editor-modal').locator('img[src^="data:image/jpeg"]'),
    ).toBeVisible();

    const initialCaption = '测试新贴照片 · 09.10';
    const initialDiary = '晚风吹过街角，把手账的这一页填满。';
    await page.getByTestId('editor-caption-input').fill(initialCaption);
    await page.getByTestId('editor-diary-input').fill(initialDiary);
    await page.getByTestId('font-option-long-cang').click();
    await page.getByTestId('editor-save-btn').click();
    await expect(page.getByTestId('editor-modal')).toBeHidden();

    // Verify <= 3 photos per page maintained and new slot exists with Long Cang font
    await assertPagesHaveAtMostThreePhotos(page);
    const newSlot = page.locator('.photo-slot', { hasText: initialCaption });
    await expect(newSlot).toBeVisible();
    const newSlotImgSrcBefore = await newSlot.locator('img').getAttribute('src');
    expect(newSlotImgSrcBefore).toMatch(/^data:image\/jpeg/);

    const newSlotTestId = await newSlot.getAttribute('data-testid');
    expect(newSlotTestId).toBeTruthy();
    const newPhotoId = newSlotTestId!.replace('photo-slot-', '');

    await page.evaluate(() => document.fonts.ready);
    const longCangSlotFont = await getComputedFontFamily(
      page.getByTestId(`slot-caption-${newPhotoId}`),
    );
    expect(longCangSlotFont.toLowerCase()).toContain('long cang');

    // Lift newly inserted photo, open editor, replace image, edit text & switch font to ZCOOL KuaiLe
    await newSlot.click();
    await expect(page.getByTestId('lifted-card')).toBeVisible();
    await page.getByTestId('edit-photo-btn').click();
    await expect(page.getByTestId('editor-modal')).toBeVisible();

    await page.getByTestId('editor-file-input').setInputFiles({
      name: 'sky-memory.png',
      mimeType: 'image/png',
      buffer: skyBluePng,
    });

    const updatedCaption = '替换后的晴空碎片 · 09.11';
    const updatedDiary = '换上蓝色晴空照片，并切换成圆润可爱的手写字体。';
    await page.getByTestId('editor-caption-input').fill(updatedCaption);

    // Regression: ArrowLeft/ArrowRight inside editor input must NOT switch liftedPhotoId or wipe edits
    await page.getByTestId('editor-caption-input').press('ArrowLeft');
    await page.getByTestId('editor-caption-input').press('ArrowRight');
    await expect(page.getByTestId('editor-caption-input')).toHaveValue(updatedCaption);
    await expect(page.getByTestId(`photo-slot-${newPhotoId}`)).toHaveAttribute(
      'data-empty-slot',
      'true',
    );

    await page.getByTestId('editor-diary-input').fill(updatedDiary);
    await page.getByTestId('font-option-zcool-kuaile').click();
    await page.getByTestId('editor-save-btn').click();
    await expect(page.getByTestId('editor-modal')).toBeHidden();

    // Regression: Escape closes ONLY PhotoEditorModal while keeping LiftedPhotoModal open
    await page.getByTestId('edit-photo-btn').click();
    await expect(page.getByTestId('editor-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('editor-modal')).toBeHidden();
    await expect(page.getByTestId('lifted-card')).toBeVisible();
    await expect(page.getByTestId(`photo-slot-${newPhotoId}`)).toHaveAttribute(
      'data-empty-slot',
      'true',
    );

    // Verify font & text updated immediately on lifted front, lifted back, and page slot
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByTestId('lifted-front-caption')).toHaveText(updatedCaption);
    const frontFont = await getComputedFontFamily(page.getByTestId('lifted-front-caption'));
    expect(frontFont.toLowerCase()).toContain('zcool kuaile');
    expect(frontFont).not.toEqual(longCangSlotFont);

    const replacedImgSrc = await page
      .getByTestId('lifted-card')
      .locator('.lifted-front__img')
      .getAttribute('src');
    expect(replacedImgSrc).toMatch(/^data:image\/jpeg/);
    expect(replacedImgSrc).not.toEqual(newSlotImgSrcBefore);

    await page.getByTestId('flip-card-btn').click();
    await expect(page.getByTestId('lifted-card')).toHaveAttribute('data-flipped', 'true');
    await expect(page.getByTestId('lifted-back-diary')).toContainText(updatedDiary);
    const backFont = await getComputedFontFamily(page.getByTestId('lifted-back-diary'));
    expect(backFont.toLowerCase()).toContain('zcool kuaile');

    await page.getByTestId('put-back-btn').click();
    const updatedSlotFont = await getComputedFontFamily(
      page.getByTestId(`slot-caption-${newPhotoId}`),
    );
    expect(updatedSlotFont.toLowerCase()).toContain('zcool kuaile');

    // Reload persistence check (IndexedDB)
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId('open-book-btn').click();

    // Jump to page 3 (where the 11th photo was inserted) via TOC
    await page.getByTestId('toc-btn').click();
    await page.getByTestId('toc-page-2').click();

    const persistedSlot = page.getByTestId(`photo-slot-${newPhotoId}`);
    await expect(persistedSlot).toBeVisible();
    await expect(page.getByTestId(`slot-caption-${newPhotoId}`)).toHaveText(updatedCaption);
    expect(await persistedSlot.locator('img').getAttribute('src')).toEqual(replacedImgSrc);
    expect(
      (await getComputedFontFamily(page.getByTestId(`slot-caption-${newPhotoId}`))).toLowerCase(),
    ).toContain('zcool kuaile');

    await persistedSlot.click();
    await expect(page.getByTestId('lifted-front-caption')).toHaveText(updatedCaption);
    await page.getByTestId('flip-card-btn').click();
    await expect(page.getByTestId('lifted-back-diary')).toContainText(updatedDiary);
    expect(
      (await getComputedFontFamily(page.getByTestId('lifted-back-diary'))).toLowerCase(),
    ).toContain('zcool kuaile');
    await page.getByTestId('put-back-btn').click();

    // Generate #share= URL AND export .pocketalbum.json via ShareModal
    await page.getByTestId('share-btn').click();
    await expect(page.getByTestId('share-modal')).toBeVisible();
    await assertNoHorizontalOverflow(page, `${testInfo.project.name}-share-modal`);

    await page.getByTestId('generate-link-btn').click();
    const shareInput = page.getByTestId('share-link-input');
    await expect(shareInput).toHaveValue(/#share=.+/);
    const shareUrl = await shareInput.inputValue();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('export-file-btn').click(),
    ]);
    const exportedFilePath = await download.path();
    expect(exportedFilePath).toBeTruthy();
    const exportedJsonText = await fs.readFile(exportedFilePath!, 'utf8');

    // Context 1: Isolated new browser context restoring via #share= URL
    const shareViewport = isDesktop
      ? { width: 1280, height: 800 }
      : { width: 390, height: 844 };
    const shareCtx = await browser.newContext({
      viewport: shareViewport,
      hasTouch: !isDesktop,
      isMobile: !isDesktop,
    });
    const sharePage = await shareCtx.newPage();
    const shareErrors = attachErrorCollectors(sharePage);

    await sharePage.goto(shareUrl);
    await sharePage.evaluate(() => document.fonts.ready);
    await sharePage.getByTestId('open-book-btn').click();
    await sharePage.getByTestId('toc-btn').click();
    await sharePage.getByTestId('toc-page-2').click();

    const sharedSlot = sharePage.getByTestId(`photo-slot-${newPhotoId}`);
    await expect(sharedSlot).toBeVisible();
    await expect(sharePage.getByTestId(`slot-caption-${newPhotoId}`)).toHaveText(updatedCaption);
    const sharedImgSrc = await sharedSlot.locator('img').getAttribute('src');
    expect(sharedImgSrc).toMatch(/^data:image\/jpeg/);
    await sharedSlot.click();
    await expect(sharePage.getByTestId('lifted-front-caption')).toHaveText(updatedCaption);
    expect(
      (await getComputedFontFamily(sharePage.getByTestId('lifted-front-caption'))).toLowerCase(),
    ).toContain('zcool kuaile');
    await sharePage.getByTestId('flip-card-btn').click();
    await expect(sharePage.getByTestId('lifted-back-diary')).toContainText(updatedDiary);
    expect(
      (await getComputedFontFamily(sharePage.getByTestId('lifted-back-diary'))).toLowerCase(),
    ).toContain('zcool kuaile');

    shareErrors.assertZeroErrors();
    await shareCtx.close();

    // Context 2: Isolated new browser context restoring via .pocketalbum.json import
    const importCtx = await browser.newContext({
      viewport: shareViewport,
      hasTouch: !isDesktop,
      isMobile: !isDesktop,
    });
    const importPage = await importCtx.newPage();
    const importErrors = attachErrorCollectors(importPage);

    await importPage.goto('/');
    await importPage.evaluate(() => document.fonts.ready);
    await importPage.getByTestId('share-btn').click();
    await importPage.getByTestId('import-file-input').setInputFiles({
      name: 'shared-album.pocketalbum.json',
      mimeType: 'application/json',
      buffer: Buffer.from(exportedJsonText, 'utf8'),
    });
    await expect(importPage.getByTestId('share-modal')).toBeHidden();

    await importPage.getByTestId('open-book-btn').click();
    await importPage.getByTestId('toc-btn').click();
    await importPage.getByTestId('toc-page-2').click();

    const importedSlot = importPage.getByTestId(`photo-slot-${newPhotoId}`);
    await expect(importedSlot).toBeVisible();
    await expect(importPage.getByTestId(`slot-caption-${newPhotoId}`)).toHaveText(updatedCaption);
    expect(await importedSlot.locator('img').getAttribute('src')).toEqual(replacedImgSrc);

    await importedSlot.click();
    await expect(importPage.getByTestId('lifted-front-caption')).toHaveText(updatedCaption);
    expect(
      (await getComputedFontFamily(importPage.getByTestId('lifted-front-caption'))).toLowerCase(),
    ).toContain('zcool kuaile');
    await importPage.getByTestId('flip-card-btn').click();
    await expect(importPage.getByTestId('lifted-back-diary')).toContainText(updatedDiary);
    expect(
      (await getComputedFontFamily(importPage.getByTestId('lifted-back-diary'))).toLowerCase(),
    ).toContain('zcool kuaile');

    importErrors.assertZeroErrors();
    await importCtx.close();

    errors.assertZeroErrors();
  });
});
