'use client';
import type { StockData } from '@/types/stock';
import { getRecommendationLabel } from '@/lib/utils';

interface Props {
  data: StockData;
}

export default function AnalystSection({ data }: Props) {
  const fd = data.summary?.financialData;
  const trend = data.summary?.recommendationTrend?.trend?.[0];

  if (!trend && !fd?.recommendationKey) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No analyst data available</div>
    );
  }

  const { label, color } = getRecommendationLabel(fd?.recommendationKey);
  const total = (trend?.strongBuy || 0) + (trend?.buy || 0) + (trend?.hold || 0) + (trend?.sell || 0) + (trend?.strongSell || 0);

  const bars = [
    { label: 'Strong Buy', value: trend?.strongBuy || 0, color: '#4ade80' },
    { label: 'Buy', value: trend?.buy || 0, color: '#86efac' },
    { label: 'Hold', value: trend?.hold || 0, color: '#fbbf24' },
    { label: 'Sell', value: trend?.sell || 0, color: '#f87171' },
    { label: 'Strong Sell', value: trend?.strongSell || 0, color: '#ef4444' },
  ];

  const targetHigh = fd?.targetHighPrice;
  const targetLow = fd?.targetLowPrice;
  const targetMean = fd?.targetMeanPrice;
  const currentPrice = data.quote?.regularMarketPrice;

  const upside = targetMean && currentPrice
    ? ((targetMean - currentPrice) / currentPrice) * 100
    : null;

  return (
    <div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>Consensus</div>
          <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Syne', color }}>{label}</div>
        </div>
        {targetMean && (
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>Mean Target</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
              ${targetMean.toFixed(2)}
            </div>
          </div>
        )}
        {upside != null && (
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>Upside</div>
            <div style={{
              fontSize: 18, fontWeight: 700, fontFamily: 'Syne',
              color: upside >= 0 ? 'var(--accent)' : 'var(--red)'
            }}>
              {upside >= 0 ? '+' : ''}{upside.toFixed(1)}%
            </div>
          </div>
        )}
        {targetHigh && targetLow && (
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>Range</div>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
              ${targetLow.toFixed(0)} – ${targetHigh.toFixed(0)}
            </div>
          </div>
        )}
      </div>

      {total > 0 && (
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 10 }}>
            Analyst ratings ({total} analysts)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {bars.map(bar => (
              <div key={bar.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 80, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                  {bar.label}
                </div>
                <div style={{
                  flex: 1,
                  height: 8,
                  background: 'var(--border)',
                  borderRadius: 4,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${total > 0 ? (bar.value / total) * 100 : 0}%`,
                    background: bar.color,
                    borderRadius: 4,
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                  }} />
                </div>
                <div style={{ width: 24, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>
                  {bar.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
