'use client';
import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { StockData } from '@/types/stock';
import { fmt, fmtPercent, fmtLargeNumber, fmtPrice } from '@/lib/utils';

const AnalystSection = dynamic(() => import('@/components/AnalystSection'), { ssr: false });
const EarningsChart = dynamic(() => import('@/components/EarningsChart'), { ssr: false });

interface Props {
  data: StockData;
}

/* ---------- shared bits ---------- */

function Criterion({ pass, label, detail }: { pass: boolean | null; label: string; detail?: string }) {
  const color = pass == null ? 'var(--text-muted)' : pass ? 'var(--accent)' : 'var(--red)';
  const icon = pass == null ? '–' : pass ? '✓' : '✕';
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0' }}>
      <div style={{
        width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
        background: pass == null ? 'var(--border)' : pass ? 'var(--accent-dim)' : 'var(--red-dim)',
        color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, marginTop: 1,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{label}</div>
        {detail && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{detail}</div>}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, fontFamily: 'Syne' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function StatGrid({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 18, marginBottom: 20 }}>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{text}</div>;
}

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '4px 0 12px' }}>
      {children}
    </h3>
  );
}

/* ---------- Valuation ---------- */

export function ValuationSection({ data }: Props) {
  const q = data.quote;
  const fd = data.summary?.financialData;
  const ks = data.summary?.defaultKeyStatistics;
  const sd = data.summary?.summaryDetail;

  const pe = ks?.trailingPE ?? q?.trailingPE;
  const peg = ks?.pegRatio;
  const pb = ks?.priceToBook;
  const price = q?.regularMarketPrice;
  const targetMean = fd?.targetMeanPrice;

  return (
    <div>
      <StatGrid>
        <Stat label="Market Cap" value={fmtLargeNumber(q?.marketCap ?? sd?.marketCap)} />
        <Stat label="P/E (TTM)" value={fmt(pe)} />
        <Stat label="Forward P/E" value={fmt(ks?.forwardPE ?? q?.forwardPE)} />
        <Stat label="PEG Ratio" value={fmt(peg)} sub="< 1 may be undervalued" />
        <Stat label="Price / Book" value={fmt(pb)} />
        <Stat label="Price / Sales" value={fmt(sd?.priceToSalesTrailing12Months)} />
        <Stat label="Enterprise Value" value={fmtLargeNumber(ks?.enterpriseValue)} />
      </StatGrid>

      <SubHeading>Is this stock good value?</SubHeading>
      <Criterion
        pass={pe != null ? pe < 25 : null}
        label="Reasonable Price-to-Earnings ratio"
        detail={pe != null ? `Trading at ${pe.toFixed(1)}x earnings` : 'P/E not available'}
      />
      <Criterion
        pass={peg != null ? peg < 1.5 : null}
        label="Attractive relative to earnings growth (PEG)"
        detail={peg != null ? `PEG of ${peg.toFixed(2)}` : 'PEG not available'}
      />
      <Criterion
        pass={pb != null ? pb < 5 : null}
        label="Reasonable Price-to-Book ratio"
        detail={pb != null ? `${pb.toFixed(1)}x book value` : 'P/B not available'}
      />
      <Criterion
        pass={price != null && targetMean != null ? price < targetMean : null}
        label="Trading below analyst price target"
        detail={price != null && targetMean != null ? `Price ${fmtPrice(price, q?.currency)} vs target ${fmtPrice(targetMean, q?.currency)}` : 'No analyst coverage'}
      />

      <div style={{ marginTop: 24 }}>
        <SubHeading>Analyst Price Targets</SubHeading>
        <AnalystSection data={data} />
      </div>
    </div>
  );
}

/* ---------- Future Growth ---------- */

export function FutureGrowthSection({ data }: Props) {
  const trend = data.summary?.earningsTrend?.trend;
  const nextYear = trend?.find(t => t.period === '+1y');
  const thisYear = trend?.find(t => t.period === '0y');
  const longTerm = trend?.find(t => t.period === '+5y');

  const earningsGrowth = nextYear?.earningsEstimate?.growth ?? nextYear?.growth;
  const revenueGrowth = nextYear?.revenueEstimate?.growth;
  const longTermGrowth = longTerm?.growth;

  if (!trend || trend.length === 0) {
    return <Empty text="No analyst growth estimates available" />;
  }

  return (
    <div>
      <StatGrid>
        <Stat
          label="Next Yr Earnings Growth"
          value={fmtPercent(earningsGrowth)}
          sub={nextYear?.earningsEstimate?.numberOfAnalysts != null ? `${nextYear.earningsEstimate.numberOfAnalysts} analysts` : undefined}
        />
        <Stat
          label="Next Yr Revenue Growth"
          value={fmtPercent(revenueGrowth)}
          sub={nextYear?.revenueEstimate?.numberOfAnalysts != null ? `${nextYear.revenueEstimate.numberOfAnalysts} analysts` : undefined}
        />
        <Stat label="This Yr Earnings Growth" value={fmtPercent(thisYear?.earningsEstimate?.growth ?? thisYear?.growth)} />
        <Stat label="5-Yr EPS Growth (est.)" value={fmtPercent(longTermGrowth)} />
      </StatGrid>

      <SubHeading>Is growth expected to continue?</SubHeading>
      <Criterion
        pass={earningsGrowth != null ? earningsGrowth > 0 : null}
        label="Earnings are forecast to grow"
        detail={earningsGrowth != null ? `${(earningsGrowth * 100).toFixed(1)}% expected next year` : 'Estimate not available'}
      />
      <Criterion
        pass={revenueGrowth != null ? revenueGrowth > 0 : null}
        label="Revenue is forecast to grow"
        detail={revenueGrowth != null ? `${(revenueGrowth * 100).toFixed(1)}% expected next year` : 'Estimate not available'}
      />
      <Criterion
        pass={revenueGrowth != null ? revenueGrowth > 0.2 : null}
        label="High revenue growth (over 20% per year)"
      />
      <Criterion
        pass={earningsGrowth != null && revenueGrowth != null ? earningsGrowth > revenueGrowth : null}
        label="Earnings expected to grow faster than revenue (margin expansion)"
      />
    </div>
  );
}

/* ---------- Past Performance ---------- */

export function PastPerformanceSection({ data }: Props) {
  const fd = data.summary?.financialData;
  const roe = fd?.returnOnEquity;
  const roa = fd?.returnOnAssets;
  const history = data.summary?.incomeStatementHistory?.incomeStatementHistory ?? [];
  const sorted = [...history].filter(h => h.endDate).sort((a, b) => new Date(a.endDate!).getTime() - new Date(b.endDate!).getTime());
  const oldestNet = sorted[0]?.netIncome;
  const newestNet = sorted[sorted.length - 1]?.netIncome;
  const netIncomeTrendUp = oldestNet != null && newestNet != null ? newestNet > oldestNet : null;

  return (
    <div>
      <StatGrid>
        <Stat label="Earnings Growth (YoY)" value={fmtPercent(fd?.earningsGrowth)} />
        <Stat label="Revenue Growth (YoY)" value={fmtPercent(fd?.revenueGrowth)} />
        <Stat label="Return on Equity" value={fmtPercent(roe)} />
        <Stat label="Return on Assets" value={fmtPercent(roa)} />
        <Stat label="Gross Margin" value={fmtPercent(fd?.grossMargins)} />
        <Stat label="Operating Margin" value={fmtPercent(fd?.operatingMargins)} />
      </StatGrid>

      <SubHeading>Track record</SubHeading>
      <Criterion pass={fd?.earningsGrowth != null ? fd.earningsGrowth > 0 : null} label="Earnings grew over the past year" />
      <Criterion pass={fd?.revenueGrowth != null ? fd.revenueGrowth > 0 : null} label="Revenue grew over the past year" />
      <Criterion pass={roe != null ? roe > 0.15 : null} label="High quality return on equity (over 15%)" />
      <Criterion pass={netIncomeTrendUp} label="Net income has trended upward over recent fiscal years" />

      {sorted.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <SubHeading>Revenue &amp; Net Income by Year</SubHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sorted.map(h => (
              <div key={h.endDate} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{new Date(h.endDate!).getFullYear()}</span>
                <span>Rev {fmtLargeNumber(h.totalRevenue)}</span>
                <span style={{ color: (h.netIncome ?? 0) >= 0 ? 'var(--accent)' : 'var(--red)' }}>Net {fmtLargeNumber(h.netIncome)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        <SubHeading>Quarterly EPS: Actual vs Estimate</SubHeading>
        <EarningsChart data={data} />
      </div>
    </div>
  );
}

/* ---------- Financial Health ---------- */

export function FinancialHealthSection({ data }: Props) {
  const fd = data.summary?.financialData;
  const cash = fd?.totalCash;
  const debt = fd?.totalDebt;
  const d2e = fd?.debtToEquity;
  const currentRatio = fd?.currentRatio;

  return (
    <div>
      <StatGrid>
        <Stat label="Cash" value={fmtLargeNumber(cash)} />
        <Stat label="Total Debt" value={fmtLargeNumber(debt)} />
        <Stat label="Debt / Equity" value={fmt(d2e)} />
        <Stat label="Current Ratio" value={fmt(currentRatio)} />
        <Stat label="Free Cash Flow" value={fmtLargeNumber(fd?.freeCashflow)} />
        <Stat label="Operating Cash Flow" value={fmtLargeNumber(fd?.operatingCashflow)} />
      </StatGrid>

      <SubHeading>Is the balance sheet healthy?</SubHeading>
      <Criterion
        pass={currentRatio != null ? currentRatio > 1 : null}
        label="Short-term assets exceed short-term liabilities"
        detail={currentRatio != null ? `Current ratio of ${currentRatio.toFixed(2)}` : 'Not available'}
      />
      <Criterion
        pass={cash != null && debt != null ? cash > debt : null}
        label="Cash on hand exceeds total debt"
        detail={cash != null && debt != null ? `${fmtLargeNumber(cash)} cash vs ${fmtLargeNumber(debt)} debt` : 'Not available'}
      />
      <Criterion
        pass={d2e != null ? d2e < 40 : null}
        label="Manageable debt level (Debt/Equity under 40%)"
        detail={d2e != null ? `Debt/Equity of ${d2e.toFixed(1)}` : 'Not available'}
      />
      <Criterion
        pass={fd?.freeCashflow != null ? fd.freeCashflow > 0 : null}
        label="Generates positive free cash flow"
      />
    </div>
  );
}

/* ---------- Dividend ---------- */

export function DividendSection({ data }: Props) {
  const sd = data.summary?.summaryDetail;
  const cal = data.summary?.calendarEvents;
  const yieldVal = sd?.dividendYield ?? data.quote?.dividendYield;
  const paysDividend = !!(sd?.dividendRate && sd.dividendRate > 0);

  if (!paysDividend) {
    return <Empty text="This company does not currently pay a dividend." />;
  }

  return (
    <div>
      <StatGrid>
        <Stat label="Dividend Yield" value={fmtPercent(yieldVal)} />
        <Stat label="Dividend / Share" value={`$${fmt(sd?.dividendRate)}`} />
        <Stat label="Payout Ratio" value={fmtPercent(sd?.payoutRatio)} />
        <Stat label="5-Yr Avg Yield" value={fmtPercent(sd?.fiveYearAvgDividendYield != null ? sd.fiveYearAvgDividendYield / 100 : null)} />
        <Stat label="Ex-Dividend Date" value={sd?.exDividendDate ? new Date(sd.exDividendDate).toLocaleDateString() : (cal?.exDividendDate ? new Date(cal.exDividendDate).toLocaleDateString() : '—')} />
        <Stat label="Next Payment" value={cal?.dividendDate ? new Date(cal.dividendDate).toLocaleDateString() : '—'} />
      </StatGrid>

      <SubHeading>Is the dividend reliable?</SubHeading>
      <Criterion
        pass={yieldVal != null ? yieldVal >= 0.02 : null}
        label="Notable dividend yield (2% or higher)"
      />
      <Criterion
        pass={sd?.payoutRatio != null ? sd.payoutRatio < 0.75 : null}
        label="Sustainable payout ratio (under 75% of earnings)"
        detail={sd?.payoutRatio != null ? `${(sd.payoutRatio * 100).toFixed(0)}% of earnings paid out` : 'Not available'}
      />
      <Criterion
        pass={yieldVal != null && sd?.fiveYearAvgDividendYield != null ? yieldVal >= sd.fiveYearAvgDividendYield / 100 : null}
        label="Yield at or above its 5-year average"
      />
    </div>
  );
}

/* ---------- Management ---------- */

export function ManagementSection({ data }: Props) {
  const officers = data.summary?.assetProfile?.companyOfficers ?? [];

  if (officers.length === 0) {
    return <Empty text="No management data available" />;
  }

  const ceo = officers.find(o => /chief executive|ceo/i.test(o.title));
  const others = officers.filter(o => o !== ceo);

  return (
    <div>
      {ceo && (
        <div style={{ marginBottom: 20, padding: '14px 16px', background: 'var(--bg)', borderRadius: 10, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Chief Executive Officer</div>
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne' }}>{ceo.name}</div>
          <div style={{ display: 'flex', gap: 20, marginTop: 8, flexWrap: 'wrap' }}>
            {ceo.age != null && <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Age {ceo.age}</span>}
            {ceo.totalPay != null && <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Pay {fmtLargeNumber(ceo.totalPay)}</span>}
          </div>
        </div>
      )}

      <SubHeading>Leadership Team</SubHeading>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {others.map((o, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
            <div>
              <div style={{ fontWeight: 600 }}>{o.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{o.title}</div>
            </div>
            <div style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
              {o.age != null && <div>Age {o.age}</div>}
              {o.totalPay != null && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmtLargeNumber(o.totalPay)}</div>}
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>Tenure data not available from this data source.</div>
    </div>
  );
}

/* ---------- Ownership ---------- */

export function OwnershipSection({ data }: Props) {
  const mh = data.summary?.majorHoldersBreakdown;
  const holders = data.summary?.institutionOwnership?.ownershipList ?? [];
  const insiders = data.summary?.insiderHolders?.holders ?? [];
  const net = data.summary?.netSharePurchaseActivity;

  const insiderPct = mh?.insidersPercentHeld;
  const instPct = mh?.institutionsPercentHeld;
  const publicPct = insiderPct != null && instPct != null ? Math.max(0, 1 - insiderPct - instPct) : null;

  return (
    <div>
      <StatGrid>
        <Stat label="Insider Ownership" value={fmtPercent(insiderPct)} />
        <Stat label="Institutional Ownership" value={fmtPercent(instPct)} />
        <Stat label="General Public" value={fmtPercent(publicPct)} />
        <Stat label="Institutions Tracked" value={mh?.institutionsCount != null ? String(mh.institutionsCount) : '—'} />
      </StatGrid>

      {net && (
        <>
          <SubHeading>Recent Insider Trading ({net.period || 'last 3 months'})</SubHeading>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 20 }}>
            <Stat label="Shares Bought" value={net.buyInfoShares != null ? net.buyInfoShares.toLocaleString() : '—'} sub={net.buyInfoCount != null ? `${net.buyInfoCount} transactions` : undefined} />
            <Stat label="Shares Sold" value={net.sellInfoShares != null ? net.sellInfoShares.toLocaleString() : '—'} sub={net.sellInfoCount != null ? `${net.sellInfoCount} transactions` : undefined} />
            <Stat
              label="Net Change"
              value={net.netInfoShares != null ? `${net.netInfoShares > 0 ? '+' : ''}${net.netInfoShares.toLocaleString()}` : '—'}
              sub={net.netPercentInsiderShares != null ? `${(net.netPercentInsiderShares * 100).toFixed(2)}% of insider shares` : undefined}
            />
          </div>
        </>
      )}

      {holders.length > 0 && (
        <>
          <SubHeading>Top Institutional Holders</SubHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 20 }}>
            {holders.slice(0, 6).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span>{h.organization}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{fmtPercent(h.pctHeld)}</span>
                <span style={{ color: 'var(--text-muted)' }}>{fmtLargeNumber(h.value)}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {insiders.length > 0 && (
        <>
          <SubHeading>Insider Holders</SubHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {insiders.slice(0, 6).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <div>
                  <div>{h.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{h.relation}</div>
                </div>
                <div style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                  {h.positionDirect != null && <div>{h.positionDirect.toLocaleString()} shares</div>}
                  {h.latestTransDate && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(h.latestTransDate).toLocaleDateString()}</div>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {holders.length === 0 && insiders.length === 0 && !net && (
        <Empty text="No ownership data available" />
      )}
    </div>
  );
}

/* ---------- Other Information ---------- */

export function OtherInfoSection({ data }: Props) {
  const q = data.quote;
  const profile = data.summary?.assetProfile ?? data.summary?.summaryProfile;
  const assetProfile = data.summary?.assetProfile;

  const hq = [assetProfile?.city, assetProfile?.state, profile?.country].filter(Boolean).join(', ');
  const firstTrade = q?.firstTradeDateMilliseconds ? new Date(q.firstTradeDateMilliseconds) : null;

  return (
    <div>
      <StatGrid>
        <Stat label="Exchange" value={q?.fullExchangeName || q?.exchange || '—'} />
        <Stat label="Security Type" value={q?.quoteType || '—'} />
        <Stat label="Currency" value={q?.currency || '—'} />
        <Stat label="Financial Currency" value={q?.financialCurrency || '—'} />
        <Stat label="Sector" value={profile?.sector || '—'} />
        <Stat label="Industry" value={profile?.industry || '—'} />
        <Stat label="Employees" value={assetProfile?.fullTimeEmployees != null ? assetProfile.fullTimeEmployees.toLocaleString() : '—'} />
        <Stat label="Headquarters" value={hq || '—'} />
        {firstTrade && <Stat label="First Trade Date" value={firstTrade.toLocaleDateString()} />}
      </StatGrid>

      {assetProfile?.website && (
        <div style={{ marginBottom: 8 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Website: </span>
          <a href={assetProfile.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)', fontSize: 13, textDecoration: 'none' }}>
            {assetProfile.website.replace('https://', '').replace('http://', '')}
          </a>
        </div>
      )}
      {assetProfile?.phone && (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Phone: {assetProfile.phone}</div>
      )}
    </div>
  );
}
