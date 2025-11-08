import { Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    // Prefer client-side navigation (click header cart) to preserve in-memory SPA state
    const headerCart = this.page.locator('a[data-test-id="header-cart-button"], a[href="/cart"]').first();
    if (await headerCart.count()) {
      await headerCart.click();
      return;
    }
    await this.page.goto('/cart');
  }

  async getFirstItemName(): Promise<string> {
    // Common cart item selectors (supports data-test-id and class-based layouts)
    const selectors = [
      '[data-test-id="cart-item"] h3',
      '[data-test-id="cart-item"] .product-name',
      '.cart-item h3',
      '.cart-item .name',
      '[data-test-id="cart-item"] .text-lg',
    ];
    for (const sel of selectors) {
      const el = this.page.locator(sel).first();
      if (await el.count()) return (await el.textContent())?.trim() ?? '';
    }
    // Fallback: first product-like text in cart
    const fallback = this.page.locator('main :is(h1,h2,h3,p,span)').filter({ hasText: /\w/ }).first();
    return (await fallback.textContent())?.trim() ?? '';
  }

  async getFirstItemPrice(): Promise<string> {
    const selectors = [
      '[data-test-id="cart-item"] p:has-text("$")',
      '[data-test-id="cart-item"] .price',
      '.cart-item .price',
      '.cart-item .total',
      '[data-test-id="cart-item"] .text-lg',
    ];
    for (const sel of selectors) {
      const el = this.page.locator(sel).filter({ hasText: /\d/ }).first();
      if (await el.count()) return (await el.textContent())?.trim() ?? '';
    }
    const fallback = this.page.locator('main').first();
    const txt = await fallback.textContent();
    const m = txt?.match(/\$?\s?\d{1,3}(?:[.,]\d{2})?/);
    return m ? m[0].trim() : '';
  }

  async proceedToCheckout() {
    const btn = this.page.getByRole('button', { name: /checkout|proceed to checkout/i });
    if (await btn.count()) {
      await btn.first().click();
      return;
    }
    // Fallback: look for link
    const link = this.page.locator('a[href*="/checkout"]').first();
    if (await link.count()) await link.click();
  }
}
