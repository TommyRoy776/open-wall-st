'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { StockData } from '@/types/stock';
import { calcSnowflakeScore, fmtPrice, fmtLargeNumber, fmtPercent, scoreColor } from '@/lib/utils';
import {
  ValuationSection,
  FutureGrowthSection,
  PastPerformanceSection,
  FinancialHealthSection,
  DividendSection,
  ManagementSection,
  OwnershipSection,
  OtherInfoSection,
} from '@/components/StockSections';

const SnowflakeChart = dynamic(() => import('@/components/SnowflakeChart'), { ssr: false });
const PriceChart = dynamic(() => import('@/components/PriceChart'), { ssr: false });

function SkeletonBlock({ w = '100%', h = 20 }: { w?: string | number; h?: number }) {
  return <div className="skeleton" style={{ width: w, height: h }} />;
}

const SECTIONS: { id: string; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'valuation', label: 'Valuation' },
  { id: 'future-growth', label: 'Future Growth' },
  { id: 'past-performance', label: 'Past Performance' },
  { id: 'financial-health', label: 'Financial Health' },
  { id: 'dividend', label: 'Dividend' },
  { id: 'management', label: 'Management' },
  { id: 'ownership', label: 'Ownership' },
  { id: 'other-information', label: 'Other Information' },
];

export default function StockPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const router = useRouter();
  const [data, setData] = useState<StockData | null>(null);
  const [fetchedTicker, setFetchedTicker] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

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

  useEffect(() => {
    if (loading || !data) return;
    const onScroll = () => {
      const threshold = 140;
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = sectionRefs.current[s.id];
        if (!el) continue;
        if (el.getBoundingClientRect().top - threshold <= 0) current = s.id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [loading, data]);

  const q = data?.quote;
  const profile = data?.summary?.summaryProfile;
  const scores = data ? calcSnowflakeScore(data) : null;
  const isUp = (q?.regularMarketChangePercent || 0) >= 0;
  const divYield = data?.summary?.summaryDetail?.dividendYield;

  const jumpTo = (id: string) => {
    const el = sectionRefs.current[id];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', maxWidth: 1280, margin: '0 auto', padding: '24px 20px' }}>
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
                      {divYield ? fmtPercent(divYield) : '—'}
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

      {/* Section nav + content */}
      {!loading && data && (
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24, alignItems: 'start' }}>
          {/* Sticky nav */}
          <nav style={{ position: 'sticky', top: 20, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => jumpTo(s.id)}
                style={{
                  textAlign: 'left',
                  padding: '9px 14px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  fontSize: 13.5,
                  fontWeight: activeSection === s.id ? 600 : 400,
                  background: activeSection === s.id ? 'var(--accent-dim)' : 'transparent',
                  color: activeSection === s.id ? 'var(--accent)' : 'var(--text-muted)',
                  borderLeft: activeSection === s.id ? '2px solid var(--accent)' : '2px solid transparent',
                  transition: 'all 0.15s',
                }}
              >
                {s.label}
              </button>
            ))}
          </nav>

          {/* Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            <section
              id="overview"
              ref={el => { sectionRefs.current['overview'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Overview</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
                  <div>
                    <h3 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                      Price History (1 Year)
                    </h3>
                    <PriceChart data={data} />
                  </div>

                  {profile?.longBusinessSummary && (
                    <div>
                      <h3 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                        About
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {profile.longBusinessSummary}
                      </p>
                    </div>
                  )}
                </div>

                {scores && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14, alignSelf: 'flex-start' }}>
                      Snowflake Score
                    </h3>
                    <SnowflakeChart scores={scores} size={220} />
                  </div>
                )}
              </div>
            </section>

            <section
              id="valuation"
              ref={el => { sectionRefs.current['valuation'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Valuation</h2>
              <ValuationSection data={data} />
            </section>

            <section
              id="future-growth"
              ref={el => { sectionRefs.current['future-growth'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Future Growth</h2>
              <FutureGrowthSection data={data} />
            </section>

            <section
              id="past-performance"
              ref={el => { sectionRefs.current['past-performance'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Past Performance</h2>
              <PastPerformanceSection data={data} />
            </section>

            <section
              id="financial-health"
              ref={el => { sectionRefs.current['financial-health'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Financial Health</h2>
              <FinancialHealthSection data={data} />
            </section>

            <section
              id="dividend"
              ref={el => { sectionRefs.current['dividend'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Dividend</h2>
              <DividendSection data={data} />
            </section>

            <section
              id="management"
              ref={el => { sectionRefs.current['management'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Management</h2>
              <ManagementSection data={data} />
            </section>

            <section
              id="ownership"
              ref={el => { sectionRefs.current['ownership'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Ownership</h2>
              <OwnershipSection data={data} />
            </section>

            <section
              id="other-information"
              ref={el => { sectionRefs.current['other-information'] = el; }}
              className="card fade-in-up"
              style={{ padding: '24px 28px', scrollMarginTop: 20 }}
            >
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', marginBottom: 18 }}>Other Information</h2>
              <OtherInfoSection data={data} />
            </section>
          </div>
        </div>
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
