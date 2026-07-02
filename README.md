# Open wallSt — Free localhost Simply Wall St alternative 

A full-featured stock analysis app built with **Next.js 15** and **yahoo-finance2**.

## Features

- 🔍 **Live stock search** with autocomplete
- ❄️ **Snowflake chart** — pentagon radar scoring Value, Growth, Health, Income & Past performance
- 📈 **1-year price history** chart
- 📊 **Earnings chart** — quarterly EPS actual vs estimate
- 📑 **Simply Wall St-style report** — Valuation, Future Growth, Past Performance, Financial Health, Dividend, Management, Ownership & Other Information, each with a pass/fail checklist
- 👩‍💼 **Analyst recommendations** — consensus, price targets & rating distribution
- 🌙 **Dark theme** with polished UI

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/
  page.tsx              # Home / search page
  stock/[ticker]/
    page.tsx            # Stock detail page
  api/
    search/route.ts     # Yahoo Finance search API
    stock/route.ts      # Yahoo Finance quote/summary/historical API
components/
  SnowflakeChart.tsx    # Pentagon radar chart
  PriceChart.tsx        # 1Y price history (Recharts)
  EarningsChart.tsx     # Quarterly EPS chart
  StockSections.tsx     # Valuation / Growth / Performance / Health / Dividend / Management / Ownership / Other Info
  AnalystSection.tsx    # Analyst recommendations
lib/
  utils.ts              # Snowflake scoring + formatting helpers
types/
  stock.ts              # TypeScript types
```

## Snowflake Scoring

Scores each dimension 0–2 based on real financial data:
- **Value** — P/E ratio, Price/Book
- **Growth** — Revenue & earnings growth YoY
- **Health** — Current ratio, debt/equity, free cash flow
- **Income** — Dividend yield, profit margin
- **Past** — ROE, ROA

Total score = sum / 10 × 100 (0–100 scale).
