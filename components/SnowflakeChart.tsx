'use client';
import { useEffect, useState } from 'react';
import type { SnowflakeScore } from '@/types/stock';
import { scoreColor } from '@/lib/utils';

interface Props {
  scores: SnowflakeScore;
  size?: number;
}

const AXES = ['Value', 'Growth', 'Health', 'Income', 'Past'];
const MAX = 2;

function polarToCart(cx: number, cy: number, r: number, angle: number) {
  const rad = (angle - 90) * (Math.PI / 180);
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export default function SnowflakeChart({ scores, size = 260 }: Props) {
  const [animated, setAnimated] = useState(false);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.38;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  const scoreArr = [scores.value, scores.growth, scores.health, scores.income, scores.past];
  const angleStep = 360 / 5;

  // Build polygon path
  const buildPath = (vals: number[], scale = 1) => {
    const pts = vals.map((v, i) => {
      const r = (v / MAX) * maxR * scale;
      return polarToCart(cx, cy, r, i * angleStep);
    });
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + ' Z';
  };

  const currentVals = animated ? scoreArr : [0, 0, 0, 0, 0];

  // Grid rings
  const gridLevels = [0.5, 1, 1.5, 2];

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="snowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0.05" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid rings */}
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={Array.from({ length: 5 }, (_, i) => {
              const p = polarToCart(cx, cy, (level / MAX) * maxR, i * angleStep);
              return `${p.x},${p.y}`;
            }).join(' ')}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1"
            opacity={level === MAX ? 0.6 : 0.35}
          />
        ))}

        {/* Axis lines */}
        {Array.from({ length: 5 }, (_, i) => {
          const end = polarToCart(cx, cy, maxR, i * angleStep);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="var(--border)"
              strokeWidth="1"
              opacity="0.5"
            />
          );
        })}

        {/* Filled area */}
        <path
          d={buildPath(currentVals)}
          fill="url(#snowGrad)"
          stroke="#4ade80"
          strokeWidth="2"
          strokeLinejoin="round"
          filter="url(#glow)"
          style={{
            transition: 'all 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />

        {/* Axis dots */}
        {scoreArr.map((val, i) => {
          const r = (val / MAX) * maxR;
          const p = polarToCart(cx, cy, animated ? r : 0, i * angleStep);
          const color = scoreColor(val, MAX);
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={color}
              style={{
                transition: 'all 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                transitionDelay: `${i * 0.1}s`,
              }}
            />
          );
        })}

        {/* Labels */}
        {AXES.map((label, i) => {
          const p = polarToCart(cx, cy, maxR + 22, i * angleStep);
          const color = scoreColor(scoreArr[i], MAX);
          return (
            <g key={i}>
              <text
                x={p.x}
                y={p.y - 4}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fontFamily="DM Sans, sans-serif"
                fontWeight="500"
                fill="var(--text-secondary)"
              >
                {label}
              </text>
              <text
                x={p.x}
                y={p.y + 10}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="12"
                fontFamily="Syne, sans-serif"
                fontWeight="700"
                fill={color}
              >
                {scoreArr[i].toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Center score */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="22"
          fontFamily="Syne, sans-serif"
          fontWeight="800"
          fill="var(--text-primary)"
        >
          {scores.total.toFixed(0)}
        </text>
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="10"
          fontFamily="DM Sans, sans-serif"
          fill="var(--text-muted)"
        >
          / 100
        </text>
      </svg>
    </div>
  );
}
