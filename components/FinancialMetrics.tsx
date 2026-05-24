'use client';
import type { StockData } from '@/types/stock';
import { fmt, fmtPercent, fmtLargeNumber } from '@/lib/utils';

interface Props {
  data: StockData;
}

interface Metric {
  label: string;
  value: string;
  description?: string;
  color?: string;
}

function MetricCard({ label, value, description, color }: Metric) {
  return (
    <div className="card" style={{ padding: '16px 18px' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Syne', color: color || 'var(--text-primary)', marginBottom: 2 }}>
        {value}
      </div>
      {description && (
        <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{description}</div>
      )}
    </div>
  );
}

export default function FinancialMetrics({ data }: Props) {
  const fd = data.summary?.financialData;
  const ks = data.summary?.defaultKeyStatistics;
  const q = data.quote;

  const revGrowth = fd?.revenueGrowth;
  const earGrowth = fd?.earningsGrowth;
  const profitMargin = fd?.profitMargins;
  const roe = fd?.returnOnEquity;

  const sections = [
    {
      title: 'Valuation',
      metrics: [
        { label: 'Market Cap', value: fmtLargeNumber(q?.marketCap), description: 'Total market value' },
        { label: 'P/E Ratio', value: fmt(ks?.trailingPE ?? q?.trailingPE), description: 'Trailing twelve months' },
        { label: 'Fwd P/E', value: fmt(ks?.forwardPE ?? q?.forwardPE), description: 'Forward estimate' },
        { label: 'P/B Ratio', value: fmt(ks?.priceToBook), description: 'Price to book value' },
        { label: 'PEG Ratio', value: fmt(ks?.pegRatio), description: '< 1 may be undervalued' },
        { label: 'EV', value: fmtLargeNumber(ks?.enterpriseValue), description: 'Enterprise value' },
      ],
    },
    {
      title: 'Growth',
      metrics: [
        {
          label: 'Revenue Growth', value: fmtPercent(revGrowth), description: 'Year-over-year',
          color: revGrowth != null ? (revGrowth >= 0 ? 'var(--accent)' : 'var(--red)') : undefined,
        },
        {
          label: 'Earnings Growth', value: fmtPercent(earGrowth), description: 'Year-over-year',
          color: earGrowth != null ? (earGrowth >= 0 ? 'var(--accent)' : 'var(--red)') : undefined,
        },
        { label: 'EPS (TTM)', value: `$${fmt(ks?.trailingEps)}`, description: 'Earnings per share' },
        { label: 'Fwd EPS', value: `$${fmt(ks?.forwardEps)}`, description: 'Forward estimate' },
        { label: 'Beta', value: fmt(ks?.beta), description: 'Volatility vs market' },
        { label: 'Revenue', value: fmtLargeNumber(fd?.totalRevenue), description: 'Trailing twelve months' },
      ],
    },
    {
      title: 'Health',
      metrics: [
        {
          label: 'Current Ratio', value: fmt(fd?.currentRatio), description: '> 1.5 is healthy',
          color: fd?.currentRatio != null ? (fd.currentRatio >= 1.5 ? 'var(--accent)' : 'var(--red)') : undefined,
        },
        {
          label: 'Debt/Equity', value: fmt(fd?.debtToEquity), description: 'Lower is better',
          color: fd?.debtToEquity != null ? (fd.debtToEquity < 50 ? 'var(--accent)' : fd.debtToEquity < 100 ? 'var(--yellow)' : 'var(--red)') : undefined,
        },
        { label: 'Cash', value: fmtLargeNumber(fd?.totalCash), description: 'Total cash & equivalents' },
        { label: 'Debt', value: fmtLargeNumber(fd?.totalDebt), description: 'Total debt' },
        { label: 'Free Cash Flow', value: fmtLargeNumber(fd?.freeCashflow), description: 'After capex' },
        { label: 'Op. Margin', value: fmtPercent(fd?.operatingMargins), description: 'Operating margin' },
      ],
    },
    {
      title: 'Performance',
      metrics: [
        {
          label: 'Profit Margin', value: fmtPercent(profitMargin), description: 'Net profit margin',
          color: profitMargin != null ? (profitMargin >= 0.15 ? 'var(--accent)' : profitMargin >= 0 ? 'var(--yellow)' : 'var(--red)') : undefined,
        },
        {
          label: 'ROE', value: fmtPercent(roe), description: 'Return on equity',
          color: roe != null ? (roe >= 0.15 ? 'var(--accent)' : roe >= 0 ? 'var(--yellow)' : 'var(--red)') : undefined,
        },
        {
          label: 'ROA', value: fmtPercent(fd?.returnOnAssets), description: 'Return on assets',
        },
        { label: 'Gross Margin', value: fmtPercent(fd?.grossMargins), description: 'Gross profit margin' },
        { label: 'Book Value', value: `$${fmt(ks?.bookValue)}`, description: 'Per share' },
        { label: 'Shares Out', value: fmtLargeNumber(ks?.sharesOutstanding)?.replace('$', ''), description: 'Shares outstanding' },
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {sections.map(section => (
        <div key={section.title}>
          <h3 style={{ fontSize: 13, fontFamily: 'Syne', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            {section.title}
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: 10,
          }}>
            {section.metrics.map(m => (
              <MetricCard key={m.label} {...m} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
