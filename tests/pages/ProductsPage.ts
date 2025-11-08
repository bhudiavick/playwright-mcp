import { Page } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/products');
  }

  // Clicks the first product link found on the products listing.
  async clickFirstProduct() {
    
    // Wait for client-rendered product links to appear (site uses JS to render products)
    await this.page.waitForSelector('a[href^="/products/"]', { timeout: 15000 });
    const link = this.page.locator('a[href^="/products/"]').first();
    await link.click();
  }
}
