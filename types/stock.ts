export interface StockData {
  quote: {
    symbol: string;
    shortName?: string;
    longName?: string;
    regularMarketPrice?: number;
    regularMarketChange?: number;
    regularMarketChangePercent?: number;
    regularMarketVolume?: number;
    marketCap?: number;
    fiftyTwoWeekLow?: number;
    fiftyTwoWeekHigh?: number;
    trailingPE?: number;
    forwardPE?: number;
    dividendYield?: number;
    regularMarketOpen?: number;
    regularMarketDayHigh?: number;
    regularMarketDayLow?: number;
    currency?: string;
    exchangeTimezoneName?: string;
    quoteType?: string;
  } | null;
  summary: {
    summaryProfile?: {
      longBusinessSummary?: string;
      sector?: string;
      industry?: string;
      country?: string;
      employees?: number;
      website?: string;
    };
    financialData?: {
      currentPrice?: number;
      targetHighPrice?: number;
      targetLowPrice?: number;
      targetMeanPrice?: number;
      recommendationMean?: number;
      recommendationKey?: string;
      totalCash?: number;
      totalDebt?: number;
      totalRevenue?: number;
      revenueGrowth?: number;
      grossMargins?: number;
      operatingMargins?: number;
      profitMargins?: number;
      returnOnEquity?: number;
      returnOnAssets?: number;
      freeCashflow?: number;
      currentRatio?: number;
      debtToEquity?: number;
      earningsGrowth?: number;
    };
    defaultKeyStatistics?: {
      enterpriseValue?: number;
      priceToBook?: number;
      trailingEps?: number;
      forwardEps?: number;
      pegRatio?: number;
      beta?: number;
      sharesOutstanding?: number;
      bookValue?: number;
      earningsQuarterlyGrowth?: number;
      netIncomeToCommon?: number;
      trailingPE?: number;
      forwardPE?: number;
    };
    incomeStatementHistory?: {
      incomeStatementHistory?: Array<{
        endDate?: { fmt?: string };
        totalRevenue?: { raw?: number };
        grossProfit?: { raw?: number };
        netIncome?: { raw?: number };
        operatingIncome?: { raw?: number };
        ebit?: { raw?: number };
      }>;
    };
    earnings?: {
      earningsChart?: {
        quarterly?: Array<{
          date?: string;
          actual?: number;
          estimate?: number;
        }>;
      };
    };
    recommendationTrend?: {
      trend?: Array<{
        period?: string;
        strongBuy?: number;
        buy?: number;
        hold?: number;
        sell?: number;
        strongSell?: number;
      }>;
    };
  } | null;
  historical: Array<{
    date: Date | string;
    open?: number;
    high?: number;
    low?: number;
    close?: number;
    volume?: number;
    adjClose?: number;
  }>;
}

export interface SnowflakeScore {
  value: number;      // 0-2 each axis
  growth: number;
  health: number;
  income: number;
  past: number;
  total: number;
}

export type SearchResult = {
  symbol?: string;
  shortname?: string;
  longname?: string;
  exchDisp?: string;
  typeDisp?: string;
  quoteType?: string;
};
