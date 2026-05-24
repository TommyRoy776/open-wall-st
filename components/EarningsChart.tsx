'use client';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import type { StockData } from '@/types/stock';

interface Props {
  data: StockData;
}

export default function EarningsChart({ data }: Props) {
  const quarterly = data.summary?.earnings?.earningsChart?.quarterly;

  if (!quarterly || quarterly.length === 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No earnings data available</div>
    );
  }

  const chartData = quarterly.slice(-8).map(q => ({
    date: q.date || '',
    actual: q.actual ?? null,
    estimate: q.estimate ?? null,
    beat: q.actual != null && q.estimate != null ? q.actual >= q.estimate : null,
  }));

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value?: number; name?: string }>; label?: string }) => {
    if (!active || !payload) return null;
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-bright)',
        borderRadius: 10,
        padding: '10px 14px',
        fontFamily: 'DM Sans',
      }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 6 }}>{label}</div>
        {payload.map(p => (
          <div key={p.name} style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 2 }}>
            <span style={{ color: 'var(--text-muted)' }}>{p.name}: </span>
            ${(p.value as number)?.toFixed(2)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--accent)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Actual EPS</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--border-bright)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Estimate</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }} barGap={3}>
          <XAxis
            dataKey="date"
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v.toFixed(1)}`}
            width={45}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="var(--border-bright)" />
          <Bar dataKey="estimate" name="Estimate" fill="var(--border-bright)" radius={[3, 3, 0, 0]}>
            {chartData.map((_, i) => (
              <Cell key={i} fill="var(--border-bright)" />
            ))}
          </Bar>
          <Bar dataKey="actual" name="Actual" radius={[3, 3, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.beat === true ? 'var(--accent)' : entry.beat === false ? 'var(--red)' : 'var(--text-muted)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
