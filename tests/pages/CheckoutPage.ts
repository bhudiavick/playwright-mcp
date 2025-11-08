import { Page } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    // Prefer client-side navigation to preserve SPA/cart state
    const proceedLink = this.page.locator('a[href="/checkout"], a[data-test-id="proceed-to-checkout"]').first();
    if (await proceedLink.count()) {
      await proceedLink.click();
      return;
    }
    await this.page.goto('/checkout');
  }

  async hasItem(name: string): Promise<boolean> {
    if (!name) return false;
    const el = this.page.locator(`text=${name}`);
    return (await el.count()) > 0;
  }

  async getItemPrice(name?: string): Promise<string> {
    if (name) {
      // Look inside the order summary for a row that contains the product name and a price
      const summary = this.page.locator('[data-test-id="order-summary"]');
      if (await summary.count()) {
        const row = summary.locator(':scope >> div').filter({ hasText: name }).first();
        if (await row.count()) {
          const priceEl = row.locator('span').filter({ hasText: /\$/ }).first();
          if (await priceEl.count()) return (await priceEl.textContent())?.trim() ?? '';
          // fallback: last span in the row
          const lastSpan = (await row.locator('span').all()).pop();
          if (lastSpan) return (await lastSpan.textContent())?.trim() ?? '';
        }
      }

      // Generic fallback: try to find a line containing the name and a $ price anywhere on the page
      const possible = this.page.locator(':scope >> span, :scope >> div').filter({ hasText: name }).first();
      if (await possible.count()) {
        const siblingPrice = possible.locator('..').locator('span').filter({ hasText: /\$/ }).first();
        if (await siblingPrice.count()) return (await siblingPrice.textContent())?.trim() ?? '';
      }
    }

    // Final fallback: scan main text for a price pattern
    const txt = await this.page.locator('main').innerText();
    const m = txt.match(/\$?\s?\d{1,3}(?:[.,]\d{2})?/);
    return m ? m[0].trim() : '';
  }
}
