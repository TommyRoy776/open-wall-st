'use client';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import type { StockData } from '@/types/stock';

interface Props {
  data: StockData;
}

interface TooltipPayload {
  value?: number;
  payload?: { date: string; close: number; volume?: number };
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) => {
  if (!active || !payload?.[0]) return null;
  const d = payload[0].payload;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-bright)',
      borderRadius: 10,
      padding: '10px 14px',
      fontFamily: 'DM Sans, sans-serif',
    }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>{d?.date}</div>
      <div style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>
        ${d?.close?.toFixed(2)}
      </div>
    </div>
  );
};

export default function PriceChart({ data }: Props) {
  const raw = data.historical || [];
  if (raw.length === 0) {
    return (
      <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        No historical data
      </div>
    );
  }

  const chartData = raw.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    close: parseFloat((d.close || d.adjClose || 0).toFixed(2)),
  })).filter(d => d.close > 0);

  const first = chartData[0]?.close || 0;
  const last = chartData[chartData.length - 1]?.close || 0;
  const isUp = last >= first;
  const color = isUp ? '#4ade80' : '#f87171';
  const colorDim = isUp ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)';

  const minVal = Math.min(...chartData.map(d => d.close)) * 0.97;
  const maxVal = Math.max(...chartData.map(d => d.close)) * 1.03;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="date"
          tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[minVal, maxVal]}
          tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v.toFixed(0)}`}
          width={60}
        />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={first} stroke="var(--border-bright)" strokeDasharray="4 4" opacity={0.5} />
        <Area
          type="monotone"
          dataKey="close"
          stroke={color}
          strokeWidth={2}
          fill="url(#priceGrad)"
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: 'var(--bg)', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
