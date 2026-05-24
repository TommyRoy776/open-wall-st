import { test, expect } from '@playwright/test';

const MOCK_STOCK: Record<string, unknown> = {
  quote: {
    symbol: 'AAPL',
    shortName: 'Apple Inc.',
    longName: 'Apple Inc.',
    regularMarketPrice: 189.84,
    regularMarketChange: 1.23,
    regularMarketChangePercent: 0.65,
    regularMarketVolume: 52_000_000,
    marketCap: 2_900_000_000_000,
    fiftyTwoWeekLow: 164.08,
    fiftyTwoWeekHigh: 237.23,
    trailingPE: 31.4,   // only here, NOT in defaultKeyStatistics
    forwardPE: 28.9,
    dividendYield: 0.005,
    regularMarketOpen: 188.5,
    regularMarketDayHigh: 190.2,
    regularMarketDayLow: 187.9,
    currency: 'USD',
  },
  summary: {
    summaryProfile: {
      sector: 'Technology',
      industry: 'Consumer Electronics',
      country: 'United States',
      employees: 150_000,
      website: 'https://www.apple.com',
      longBusinessSummary: 'Apple Inc. designs and manufactures consumer electronics.',
    },
    financialData: {
      totalRevenue: 394_000_000_000,
      revenueGrowth: 0.04,
      grossMargins: 0.44,
      operatingMargins: 0.30,
      profitMargins: 0.25,
      returnOnEquity: 1.47,
      returnOnAssets: 0.22,
      totalCash: 62_000_000_000,
      totalDebt: 111_000_000_000,
      freeCashflow: 99_000_000_000,
      currentRatio: 1.07,
      debtToEquity: 151,
      earningsGrowth: 0.13,
    },
    defaultKeyStatistics: {
      // trailingPE intentionally absent — tests the quote fallback
      forwardPE: 28.9,
      priceToBook: 46.5,
      pegRatio: 2.5,
      beta: 1.24,
      trailingEps: 6.43,
      forwardEps: 7.02,
      sharesOutstanding: 15_300_000_000,
      bookValue: 4.08,
      enterpriseValue: 2_950_000_000_000,
    },
    earnings: {
      earningsChart: {
        quarterly: [
          { date: '4Q2023', actual: { raw: 2.18 }, estimate: { raw: 2.10 } },
          { date: '1Q2024', actual: { raw: 1.53 }, estimate: { raw: 1.50 } },
          { date: '2Q2024', actual: { raw: 1.40 }, estimate: { raw: 1.35 } },
          { date: '3Q2024', actual: { raw: 1.64 }, estimate: { raw: 1.60 } },
        ],
      },
    },
  },
  historical: [],
};

test.beforeEach(async ({ page }) => {
  await page.route('/api/stock?ticker=AAPL', route =>
    route.fulfill({ json: MOCK_STOCK })
  );
});

test('financial tab shows P/E ratio from quote fallback', async ({ page }) => {
  await page.goto('/stock/AAPL');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Financials' }).click();

  // The P/E Ratio card should show the value from quote.trailingPE (31.4)
  const peCard = page.locator('div').filter({ hasText: /^P\/E Ratio$/ }).first();
  await expect(peCard.locator('..').getByText('31.40')).toBeVisible();
});

test('financial tab shows forward P/E', async ({ page }) => {
  await page.goto('/stock/AAPL');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Financials' }).click();

  const fwdCard = page.locator('div').filter({ hasText: /^Fwd P\/E$/ }).first();
  await expect(fwdCard.locator('..').getByText('28.90')).toBeVisible();
});

test('financial tab renders all four sections', async ({ page }) => {
  await page.goto('/stock/AAPL');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Financials' }).click();

  for (const section of ['Valuation', 'Growth', 'Health', 'Performance']) {
    await expect(page.getByRole('heading', { name: section, exact: true })).toBeVisible();
  }
});

test('financial tab shows no blanks for core metrics', async ({ page }) => {
  await page.goto('/stock/AAPL');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Financials' }).click();

  // None of the metric cards should show '—' for these provided values
  const labels = ['P/E Ratio', 'Fwd P/E', 'Profit Margin', 'ROE', 'Revenue'];
  for (const label of labels) {
    const card = page.locator('div').filter({ hasText: new RegExp(`^${label}$`) }).first();
    await expect(card.locator('..').getByText('—')).not.toBeVisible();
  }
});

test('header P/E comes from quote', async ({ page }) => {
  await page.goto('/stock/AAPL');
  await page.waitForLoadState('networkidle');

  // The stock header also shows P/E (page.tsx line ~155)
  const headerPE = page.locator('div').filter({ hasText: /^P\/E$/ }).first();
  await expect(headerPE.locator('..').getByText('31.4')).toBeVisible();
});
