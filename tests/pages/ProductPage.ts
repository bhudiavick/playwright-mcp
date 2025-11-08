import { Page } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async getName(): Promise<string> {
    // Prefer headings inside <main> to avoid site header/title collisions
    const mainHeading = this.page.locator('main :is(h1,h2)').first();
    if (await mainHeading.count()) {
      const text = (await mainHeading.textContent())?.trim();
      if (text) return text;
    }

    // Try common title selectors across the page
    const candidates = [
      'h1.product-title',
      '.product-title',
      '.product-name',
      'h1',
      'h2',
    ];
    for (const sel of candidates) {
      const el = this.page.locator(sel).first();
      if (await el.count()) {
        const text = (await el.textContent())?.trim();
        if (text) return text;
      }
    }

    // Fallback: first heading-like text on page
    const heading = await this.page.locator(':is(h1,h2,h3)').first();
    return (await heading.textContent())?.trim() ?? '';
  }

  async getPrice(): Promise<string> {
    // Try specific price selectors
    const selectors = ['.price', '.product-price', '[class*="price"]', 'p:has-text("$")', 'span:has-text("$")'];
    for (const sel of selectors) {
      const el = this.page.locator(sel).first();
      if (await el.count()) {
        const text = (await el.textContent())?.trim();
        if (text && /\d/.test(text)) return text;
      }
    }

    // Fallback: scan all text nodes in main for something that looks like a price
    const all = await this.page.locator('main').innerText();
    const m = all.match(/\$?\s?\d{1,3}(?:[.,]\d{2})?/);
    return m ? m[0].trim() : '';
  }

  async addToCart() {
    // Try button by role/text
    const addBtn = this.page.getByRole('button', { name: /add to cart|add to basket|add/i });
    if (await addBtn.count()) {
      await addBtn.first().click();
      return;
    }
    // Fallback selectors
    const btn = this.page.locator('button:has-text("Add")').first();
    if (await btn.count()) await btn.click();
  }
}
