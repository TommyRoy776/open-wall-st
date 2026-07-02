import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get('ticker');
  if (!ticker) return NextResponse.json({ error: 'No ticker' }, { status: 400 });

  try {
    const yf = new yahooFinance();
    const [quote, summary, historical] = await Promise.allSettled([
      yf.quote(ticker),
      yf.quoteSummary(ticker, {
        modules: [
          'summaryProfile',
          'assetProfile',
          'summaryDetail',
          'financialData',
          'defaultKeyStatistics',
          'incomeStatementHistory',
          'balanceSheetHistory',
          'cashflowStatementHistory',
          'earnings',
          'earningsTrend',
          'calendarEvents',
          'recommendationTrend',
          'upgradeDowngradeHistory',
          'majorHoldersBreakdown',
          'institutionOwnership',
          'insiderHolders',
          'netSharePurchaseActivity',
        ],
      }),
      yf.historical(ticker, {
        period1: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        period2: new Date().toISOString().split('T')[0],
        interval: '1wk',
      }),
    ]);

    return NextResponse.json({
      quote: quote.status === 'fulfilled' ? quote.value : null,
      summary: summary.status === 'fulfilled' ? summary.value : null,
      historical: historical.status === 'fulfilled' ? historical.value : [],
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
