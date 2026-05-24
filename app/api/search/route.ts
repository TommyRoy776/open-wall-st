import { NextRequest, NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2';

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q');
  if (!query || query.length < 2) return NextResponse.json([]);

  try {
    const yf = new yahooFinance();
    const results = await yf.search(query, {
      newsCount: 0,
      quotesCount: 8,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const quotes = ((results?.quotes as any[]) || [])
      .filter((q: { quoteType?: string }) => ['EQUITY', 'ETF'].includes(q.quoteType || ''))
      .slice(0, 6);
    return NextResponse.json(quotes);
  } catch {
    return NextResponse.json([]);
  }
}
