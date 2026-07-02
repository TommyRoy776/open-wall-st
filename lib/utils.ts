import type { StockData, SnowflakeScore } from '@/types/stock';

export function fmt(n: number | undefined | null, decimals = 2): string {
  if (n == null || isNaN(n)) return '—';
  return n.toFixed(decimals);
}

export function fmtPercent(n: number | undefined | null): string {
  if (n == null || isNaN(n)) return '—';
  return `${(n * 100).toFixed(1)}%`;
}

export function fmtLargeNumber(n: number | undefined | null): string {
  if (n == null || isNaN(n)) return '—';
  if (Math.abs(n) >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

export function fmtPrice(n: number | undefined | null, currency = 'USD'): string {
  if (n == null || isNaN(n)) return '—';
  const sym = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  if (n >= 1000) return `${sym}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  return `${sym}${n.toFixed(2)}`;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function calcSnowflakeScore(data: StockData): SnowflakeScore {
  const fd = data.summary?.financialData;
  const ks = data.summary?.defaultKeyStatistics;

  // VALUE score (0–2): PE ratio, P/B
  let valueScore = 1; // neutral default
  const pe = ks?.forwardPE ?? ks?.trailingPE;
  const pb = ks?.priceToBook;
  if (pe != null) {
    if (pe < 15) valueScore += 0.5;
    else if (pe < 25) valueScore += 0.2;
    else if (pe > 40) valueScore -= 0.3;
    else if (pe > 60) valueScore -= 0.6;
  }
  if (pb != null) {
    if (pb < 1) valueScore += 0.3;
    else if (pb < 3) valueScore += 0.1;
    else if (pb > 10) valueScore -= 0.3;
  }
  valueScore = Math.max(0, Math.min(2, valueScore));

  // GROWTH score (0–2): revenue growth, earnings growth
  let growthScore = 1;
  const revGrowth = fd?.revenueGrowth;
  const earGrowth = fd?.earningsGrowth ?? ks?.earningsQuarterlyGrowth;
  if (revGrowth != null) {
    growthScore += clamp01(revGrowth / 0.2) * 0.5;
    if (revGrowth < 0) growthScore -= 0.5;
  }
  if (earGrowth != null) {
    growthScore += clamp01(earGrowth / 0.25) * 0.5;
    if (earGrowth < 0) growthScore -= 0.4;
  }
  growthScore = Math.max(0, Math.min(2, growthScore));

  // HEALTH score (0–2): current ratio, debt/equity, free cash flow
  let healthScore = 1;
  const currentRatio = fd?.currentRatio;
  const d2e = fd?.debtToEquity;
  const fcf = fd?.freeCashflow;
  if (currentRatio != null) {
    if (currentRatio >= 2) healthScore += 0.5;
    else if (currentRatio >= 1.5) healthScore += 0.3;
    else if (currentRatio < 1) healthScore -= 0.4;
  }
  if (d2e != null) {
    if (d2e < 30) healthScore += 0.3;
    else if (d2e > 100) healthScore -= 0.4;
    else if (d2e > 200) healthScore -= 0.6;
  }
  if (fcf != null && fcf > 0) healthScore += 0.2;
  healthScore = Math.max(0, Math.min(2, healthScore));

  // INCOME score (0–2): dividends, profit margins
  let incomeScore = 0.8;
  // NB: quote.dividendYield is pre-multiplied by 100 by Yahoo (e.g. 0.37 = 0.37%),
  // while summaryDetail.dividendYield is a plain fraction (e.g. 0.0037) — use the latter.
  const divYield = data.summary?.summaryDetail?.dividendYield;
  const profitMargin = fd?.profitMargins;
  if (divYield != null) {
    if (divYield >= 0.04) incomeScore += 0.8;
    else if (divYield >= 0.02) incomeScore += 0.5;
    else if (divYield > 0) incomeScore += 0.2;
  }
  if (profitMargin != null) {
    if (profitMargin >= 0.2) incomeScore += 0.4;
    else if (profitMargin >= 0.1) incomeScore += 0.2;
    else if (profitMargin < 0) incomeScore -= 0.4;
  }
  incomeScore = Math.max(0, Math.min(2, incomeScore));

  // PAST performance (0–2): ROE, ROA
  let pastScore = 1;
  const roe = fd?.returnOnEquity;
  const roa = fd?.returnOnAssets;
  if (roe != null) {
    if (roe >= 0.20) pastScore += 0.5;
    else if (roe >= 0.10) pastScore += 0.2;
    else if (roe < 0) pastScore -= 0.5;
  }
  if (roa != null) {
    if (roa >= 0.10) pastScore += 0.3;
    else if (roa >= 0.05) pastScore += 0.1;
    else if (roa < 0) pastScore -= 0.3;
  }
  pastScore = Math.max(0, Math.min(2, pastScore));

  const scores = {
    value: parseFloat(valueScore.toFixed(2)),
    growth: parseFloat(growthScore.toFixed(2)),
    health: parseFloat(healthScore.toFixed(2)),
    income: parseFloat(incomeScore.toFixed(2)),
    past: parseFloat(pastScore.toFixed(2)),
    total: 0,
  };
  scores.total = parseFloat(
    ((scores.value + scores.growth + scores.health + scores.income + scores.past) / 10 * 100).toFixed(1)
  );

  return scores;
}

export function scoreColor(score: number, max = 2): string {
  const ratio = score / max;
  if (ratio >= 0.75) return '#4ade80';
  if (ratio >= 0.5) return '#fbbf24';
  return '#f87171';
}

export function getRecommendationLabel(key: string | undefined): { label: string; color: string } {
  switch (key?.toLowerCase()) {
    case 'strongbuy':
    case 'strong_buy':
      return { label: 'Strong Buy', color: '#4ade80' };
    case 'buy':
      return { label: 'Buy', color: '#86efac' };
    case 'hold':
      return { label: 'Hold', color: '#fbbf24' };
    case 'sell':
      return { label: 'Sell', color: '#f87171' };
    case 'strongsell':
    case 'strong_sell':
      return { label: 'Strong Sell', color: '#ef4444' };
    default:
      return { label: 'N/A', color: '#8892a4' };
  }
}
