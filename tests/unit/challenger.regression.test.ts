import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(__dirname, '../..');

describe('Gate 2 challenger regression checks', () => {
  it('declares an explicit favicon in index.html to avoid /favicon.ico 404 console errors', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
    expect(html).toMatch(/<link\b[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*>/i);
  });

  it('does not paint an opaque border-image fill over .polka-surface and .dotgrid-surface cards', () => {
    const css = fs.readFileSync(
      path.join(ROOT_DIR, 'src/styles/scrapbook.css'),
      'utf-8',
    );
    const scallopBlocks = [
      css.match(/\.scallop-frame\s*\{[^}]*\}/)?.[0] ?? '',
      css.match(/\.album-cover__label\s*\{[^}]*\}/)?.[0] ?? '',
    ];

    for (const block of scallopBlocks) {
      expect(block.length).toBeGreaterThan(0);
      const hasFillSlice = /border-image-slice\s*:[^;]*\bfill\b/i.test(block);
      const hasOpaqueCenter = /M12\s+12\s+H48\s+V48\s+H12\s+Z'\s*fill='%23FCF8F0'/i.test(
        block,
      );
      expect(hasFillSlice && hasOpaqueCenter).toBe(false);
    }
  });

  it('gives .scallop-frame or .lifted-face--front an opaque card background-color so lifted front never turns transparent', () => {
    const css = fs.readFileSync(
      path.join(ROOT_DIR, 'src/styles/scrapbook.css'),
      'utf-8',
    );
    const scallopBlock = css.match(/\.scallop-frame\s*\{[^}]*\}/)?.[0] ?? '';
    const frontFaceBlock =
      css.match(/\.lifted-face--front\s*\{[^}]*\}/)?.[0] ?? '';
    const hasBg =
      /background(-color)?\s*:/i.test(scallopBlock) ||
      /background(-color)?\s*:/i.test(frontFaceBlock);
    expect(hasBg).toBe(true);
  });
});
