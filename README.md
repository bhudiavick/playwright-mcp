# Playwright tests for Valentino's Magic Beans

This project contains a simple Playwright + TypeScript test that:
- Opens the products page
- Clicks the first product
- Extracts the product name and price
- Adds the product to the cart
- Verifies name and price in the cart and checkout

How to run:

1. Install dependencies:

```powershell
npm install
npx playwright install
```

2. Run tests:

```powershell
npm test
```

Notes:
- Tests use CSS selectors and fallbacks to be resilient across small markup differences.
- The test expects the site at https://valentinos-magic-beans.click to be available.
