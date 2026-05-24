'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { StockData } from '@/types/stock';
import { calcSnowflakeScore, fmtPrice, fmtLargeNumber, fmtPercent, scoreColor } from '@/lib/utils';

const SnowflakeChart = dynamic(() => import('@/components/SnowflakeChart'), { ssr: false });
const PriceChart = dynamic(() => import('@/components/PriceChart'), { ssr: false });
const FinancialMetrics = dynamic(() => import('@/components/FinancialMetrics'), { ssr: false });
const AnalystSection = dynamic(() => import('@/components/AnalystSection'), { ssr: false });
const EarningsChart = dynamic(() => import('@/components/EarningsChart'), { ssr: false });

type Tab = 'overview' | 'financials' | 'analysts' | 'earnings';

function SkeletonBlock({ w = '100%', h = 20 }: { w?: string | number; h?: number }) {
  return <div className="skeleton" style={{ width: w, height: h }} />;
}

export default function StockPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const router = useRouter();
  const [data, setData] = useState<StockData | null>(null);
  const [fetchedTicker, setFetchedTicker] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('overview');

  const loading = fetchedTicker !== ticker;

  useEffect(() => {
    if (!ticker) return;
    const controller = new AbortController();
    fetch(`/api/stock?ticker=${ticker.toUpperCase()}`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => {
        if (d.error) throw new Error(d.error);
        setData(d);
        setError('');
        setFetchedTicker(ticker);
      })
      .catch(e => {
        if (e.name !== 'AbortError') {
          setError(e.message);
          setData(null);
          setFetchedTicker(ticker);
        }
      });
    return () => controller.abort();
  }, [ticker]);

  const q = data?.quote;
  const profile = data?.summary?.summaryProfile;
  const scores = data ? calcSnowflakeScore(data) : null;
  const isUp = (q?.regularMarketChangePercent || 0) >= 0;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'financials', label: 'Financials' },
    { id: 'analysts', label: 'Analysts' },
    { id: 'earnings', label: 'Earnings' },
  ];

  return (
    <div style={{ minHeight: '100vh', maxWidth: 1100, margin: '0 auto', padding: '24px 20px' }}>
      {/* Back + header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button
          onClick={() => router.push('/')}
          style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '8px 14px', cursor: 'pointer',
            color: 'var(--text-secondary)', fontSize: 13, fontFamily: 'DM Sans',
            display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-bright)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          ← Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="20" height="20" viewBox="0 0 36 36" fill="none">
            <polygon points="18,2 22,14 34,14 24,22 28,34 18,26 8,34 12,22 2,14 14,14" fill="#4ade80" opacity="0.9"/>
          </svg>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18 }}>
            Open <span style={{ background: 'linear-gradient(135deg,#4ade80,#86efac)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Wall St</span>
          </span>
        </div>
      </div>

      {!loading && error && (
        <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: 12, padding: '16px 20px', color: 'var(--red)', marginBottom: 24 }}>
          Failed to load stock data: {error}
        </div>
      )}

      {/* Stock header */}
      <div className="card fade-in-up" style={{ padding: '24px 28px', marginBottom: 20 }}>
        {loading ? (
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <SkeletonBlock w={60} h={60} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <SkeletonBlock w={200} h={28} />
              <SkeletonBlock w={140} h={16} />
            </div>
          </div>
        ) : q && (
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {/* Ticker badge */}
            <div style={{
              width: 64, height: 64, borderRadius: 14,
              background: 'var(--accent-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800, color: 'var(--accent)', fontFamily: 'Syne',
              flexShrink: 0, letterSpacing: '0.04em',
            }}>
              {ticker?.slice(0, 4).toUpperCase()}
            </div>

            {/* Company info */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
                {q.longName || q.shortName || ticker}
              </h1>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                {profile?.sector && <span className="badge badge-blue">{profile.sector}</span>}
                {profile?.industry && <span className="badge badge-purple">{profile.industry}</span>}
                {profile?.country && <span className="badge">{profile.country}</span>}
              </div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Syne' }}>
                    {fmtPrice(q.regularMarketPrice, q.currency)}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                    <span style={{ color: isUp ? 'var(--accent)' : 'var(--red)', fontSize: 14, fontWeight: 600 }}>
                      {isUp ? '▲' : '▼'} {Math.abs(q.regularMarketChange || 0).toFixed(2)}
                    </span>
                    <span className={`badge ${isUp ? 'badge-green' : 'badge-red'}`}>
                      {isUp ? '+' : ''}{(q.regularMarketChangePercent || 0).toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>MARKET CAP</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{fmtLargeNumber(q.marketCap)}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>52W RANGE</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      {fmtPrice(q.fiftyTwoWeekLow)} – {fmtPrice(q.fiftyTwoWeekHigh)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>P/E</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{q.trailingPE?.toFixed(1) || '—'}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>DIV YIELD</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      {q.dividendYield ? fmtPercent(q.dividendYield) : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Score pill */}
            {scores && (
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '12px 20px', background: 'var(--bg)',
                borderRadius: 14, border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Score</div>
                <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'Syne', color: scoreColor(scores.total, 100) }}>
                  {scores.total.toFixed(0)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>/ 100</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'DM Sans',
              fontSize: 14,
              fontWeight: tab === t.id ? 600 : 400,
              background: tab === t.id ? 'var(--accent-dim)' : 'transparent',
              color: tab === t.id ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'all 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {!loading && data && (
        <>
          {tab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Price chart */}
                <div className="card fade-in-up-delay-1" style={{ padding: '20px 24px' }}>
                  <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                    Price History (1 Year)
                  </h2>
                  <PriceChart data={data} />
                </div>

                {/* Company description */}
                {profile?.longBusinessSummary && (
                  <div className="card fade-in-up-delay-2" style={{ padding: '20px 24px' }}>
                    <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                      About
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {profile.longBusinessSummary}
                    </p>
                    <div style={{ display: 'flex', gap: 20, marginTop: 16, flexWrap: 'wrap' }}>
                      {profile.employees && (
                        <div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>EMPLOYEES</div>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>{profile.employees.toLocaleString()}</div>
                        </div>
                      )}
                      {profile.website && (
                        <div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>WEBSITE</div>
                          <a href={profile.website} target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 14, fontWeight: 600, color: 'var(--blue)', textDecoration: 'none' }}>
                            {profile.website.replace('https://', '').replace('http://', '')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Day stats */}
                <div className="card fade-in-up-delay-3" style={{ padding: '20px 24px' }}>
                  <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                    Today's Stats
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                    {[
                      { label: 'Open', value: fmtPrice(q?.regularMarketOpen, q?.currency) },
                      { label: 'Day High', value: fmtPrice(q?.regularMarketDayHigh, q?.currency) },
                      { label: 'Day Low', value: fmtPrice(q?.regularMarketDayLow, q?.currency) },
                      { label: 'Volume', value: q?.regularMarketVolume ? (q.regularMarketVolume / 1e6).toFixed(2) + 'M' : '—' },
                      { label: '52W High', value: fmtPrice(q?.fiftyTwoWeekHigh, q?.currency) },
                      { label: '52W Low', value: fmtPrice(q?.fiftyTwoWeekLow, q?.currency) },
                    ].map(item => (
                      <div key={item.label}>
                        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>{item.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 600 }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Snowflake sidebar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {scores && (
                  <div className="card fade-in-up-delay-2" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
                      Snowflake Score
                    </h2>
                    <SnowflakeChart scores={scores} size={260} />
                    <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.5 }}>
                      Composite score based on value, growth, health, income & past performance
                    </div>
                  </div>
                )}

                {/* Quick stats */}
                <div className="card fade-in-up-delay-3" style={{ padding: '20px' }}>
                  <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                    Key Metrics
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { label: 'Revenue', value: fmtLargeNumber(data.summary?.financialData?.totalRevenue) },
                      { label: 'Profit Margin', value: fmtPercent(data.summary?.financialData?.profitMargins) },
                      { label: 'ROE', value: fmtPercent(data.summary?.financialData?.returnOnEquity) },
                      { label: 'Rev Growth', value: fmtPercent(data.summary?.financialData?.revenueGrowth) },
                      { label: 'Free Cash Flow', value: fmtLargeNumber(data.summary?.financialData?.freeCashflow) },
                      { label: 'Debt/Equity', value: (data.summary?.financialData?.debtToEquity?.toFixed(1)) || '—' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{item.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'financials' && (
            <div className="card fade-in-up" style={{ padding: '24px 28px' }}>
              <FinancialMetrics data={data} />
            </div>
          )}

          {tab === 'analysts' && (
            <div className="card fade-in-up" style={{ padding: '24px 28px' }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 20 }}>Analyst Recommendations</h2>
              <AnalystSection data={data} />
            </div>
          )}

          {tab === 'earnings' && (
            <div className="card fade-in-up" style={{ padding: '24px 28px' }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 20 }}>Quarterly EPS</h2>
              <EarningsChart data={data} />
            </div>
          )}
        </>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
          <div className="card" style={{ padding: '24px', height: 340 }}>
            <SkeletonBlock h={14} w={120} />
            <div style={{ marginTop: 20 }}>
              <SkeletonBlock h={180} />
            </div>
          </div>
          <div className="card" style={{ padding: '24px', height: 340 }}>
            <SkeletonBlock h={14} w={100} />
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
              <SkeletonBlock h={240} w={240} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
