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
    exchange?: string;
    fullExchangeName?: string;
    financialCurrency?: string;
    firstTradeDateMilliseconds?: number;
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
    assetProfile?: {
      longBusinessSummary?: string;
      sector?: string;
      industry?: string;
      country?: string;
      city?: string;
      state?: string;
      fullTimeEmployees?: number;
      website?: string;
      phone?: string;
      companyOfficers?: Array<{
        name: string;
        title: string;
        age?: number;
        yearBorn?: number;
        totalPay?: number;
        exercisedValue?: number;
        unexercisedValue?: number;
      }>;
    };
    summaryDetail?: {
      dividendRate?: number;
      dividendYield?: number;
      exDividendDate?: string;
      payoutRatio?: number;
      fiveYearAvgDividendYield?: number;
      trailingAnnualDividendRate?: number;
      trailingAnnualDividendYield?: number;
      marketCap?: number;
      priceToSalesTrailing12Months?: number;
      fiftyDayAverage?: number;
      twoHundredDayAverage?: number;
      beta?: number;
      volume?: number;
      averageVolume?: number;
      currency?: string;
    };
    calendarEvents?: {
      exDividendDate?: string;
      dividendDate?: string;
      earnings?: {
        earningsDate?: string[];
        isEarningsDateEstimate?: boolean;
        earningsAverage?: number;
        earningsLow?: number;
        earningsHigh?: number;
        revenueAverage?: number;
        revenueLow?: number;
        revenueHigh?: number;
      };
    };
    earningsTrend?: {
      trend?: Array<{
        period?: string;
        endDate?: string | null;
        growth?: number | null;
        earningsEstimate?: {
          avg?: number | null;
          growth?: number | null;
          numberOfAnalysts?: number | null;
        };
        revenueEstimate?: {
          avg?: number | null;
          growth?: number | null;
          numberOfAnalysts?: number | null;
        };
      }>;
    };
    majorHoldersBreakdown?: {
      insidersPercentHeld?: number;
      institutionsPercentHeld?: number;
      institutionsFloatPercentHeld?: number;
      institutionsCount?: number;
    };
    institutionOwnership?: {
      ownershipList?: Array<{
        organization?: string;
        pctHeld?: number;
        position?: number;
        value?: number;
        pctChange?: number;
        reportDate?: string;
      }>;
    };
    insiderHolders?: {
      holders?: Array<{
        name?: string;
        relation?: string;
        transactionDescription?: string;
        latestTransDate?: string;
        positionDirect?: number;
      }>;
    };
    netSharePurchaseActivity?: {
      period?: string;
      buyInfoCount?: number;
      buyInfoShares?: number;
      buyPercentInsiderShares?: number;
      sellInfoCount?: number;
      sellInfoShares?: number;
      sellPercentInsiderShares?: number;
      netInfoCount?: number;
      netInfoShares?: number;
      netPercentInsiderShares?: number;
      totalInsiderShares?: number;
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
      operatingCashflow?: number;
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
        endDate?: string;
        totalRevenue?: number;
        grossProfit?: number;
        netIncome?: number;
        operatingIncome?: number;
        ebit?: number;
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
