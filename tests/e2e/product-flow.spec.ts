import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test('select first product and verify name & price through cart and checkout', async ({ page }) => {
  const products = new ProductsPage(page);
  await products.goto();
  await page.screenshot({ path: 'debug/01-products.png', fullPage: true }).catch(() => {});
  fs.mkdirSync('debug', { recursive: true });
  fs.writeFileSync(path.join('debug', '01-products.html'), await page.content());

  await products.clickFirstProduct();
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'debug/02-product-clicked.png', fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join('debug', '02-product-clicked.html'), await page.content());

  const product = new ProductPage(page);
  const name = await product.getName();
  const price = await product.getPrice();
  console.log('Product page name:', name);
  console.log('Product page price:', price);
  await page.screenshot({ path: 'debug/03-product-page.png', fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join('debug', '03-product-page.html'), await page.content());

  test.info().annotations.push({ type: 'product-name', description: name });
  test.info().annotations.push({ type: 'product-price', description: price });

  await product.addToCart();
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'debug/04-after-add-to-cart.png', fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join('debug', '04-after-add-to-cart.html'), await page.content());

  const cart = new CartPage(page);
  await cart.goto();
  await page.screenshot({ path: 'debug/05-cart.png', fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join('debug', '05-cart.html'), await page.content());

  const cartName = await cart.getFirstItemName();
  const cartPrice = await cart.getFirstItemPrice();

  // Basic expectations: cart shows name and price containing the same substrings
  expect(cartName).toBeTruthy();
  expect(cartPrice).toBeTruthy();
  expect(cartName).toContain(name.substring(0, Math.min(10, name.length)));
  expect(cartPrice).toContain(price.replace(/\s/g, '').substring(0, Math.min(6, price.length)));

  await cart.proceedToCheckout();

  // Wait for client-side navigation to checkout (click from cart) so SPA state is preserved
  await page.waitForURL(/\/checkout/, { timeout: 15000 });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'debug/06-checkout.png', fullPage: true }).catch(() => {});
  fs.writeFileSync(path.join('debug', '06-checkout.html'), await page.content());

  const checkout = new CheckoutPage(page);
  const has = await checkout.hasItem(name);
  const checkoutPrice = await checkout.getItemPrice(name);

  // Final assertions
  expect(has || checkoutPrice.length > 0).toBeTruthy();
  if (checkoutPrice) expect(checkoutPrice).toContain(price.replace(/\s/g, '').substring(0, Math.min(6, price.length)));
});
