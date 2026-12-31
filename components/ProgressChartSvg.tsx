'use client';

import React from 'react';
import type { BodyMetricEntry } from '@/lib/types';

interface ProgressChartSvgProps {
  entries: BodyMetricEntry[];
  metric: 'waistCm' | 'weightKg';
}

export function ProgressChartSvg({ entries, metric }: ProgressChartSvgProps) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length === 0) {
    return (
      <div className="h-52 rounded-xl bg-[#0B1120] border border-[#1F2937] flex items-center justify-center text-sm text-slate-400">
        Chưa có dữ liệu ghi chép. Hãy thêm số đo tuần đầu tiên của bạn.
      </div>
    );
  }

  const width = 840;
  const height = 220;
  const padLeft = 48;
  const padRight = 32;
  const padTop = 26;
  const padBottom = 34;

  const values = sorted.map((e) => e[metric]);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = Math.max(1.5, rawMax - rawMin);
  const minVal = Math.floor((rawMin - span * 0.25) * 10) / 10;
  const maxVal = Math.ceil((rawMax + span * 0.25) * 10) / 10;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index: number) => {
    if (sorted.length === 1) return padLeft + plotW / 2;
    return padLeft + (index / (sorted.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return padTop + plotH - ratio * plotH;
  };

  const points = sorted.map((entry, idx) => ({
    x: getX(idx),
    y: getY(entry[metric]),
    value: entry[metric],
    dateLabel: entry.date.slice(5).split('-').reverse().join('/'), // DD/MM
  }));

  const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} ` +
        points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
        ` L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const strokeColor = metric === 'waistCm' ? '#10B981' : '#F59E0B';
  const gradId = `metric-grad-${metric}`;
  const unit = metric === 'waistCm' ? 'cm' : 'kg';

  const yTicks = [minVal, (minVal + maxVal) / 2, maxVal];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-52 min-w-[300px]"
        role="img"
        aria-label={
          metric === 'waistCm'
            ? 'Biểu đồ diễn biến số đo vòng bụng theo tuần'
            : 'Biểu đồ diễn biến cân nặng theo tuần'
        }
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y ticks */}
        {yTicks.map((tick, i) => {
          const y = getY(tick);
          return (
            <g key={i}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#1F2937"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="#94A3B8"
                fontSize="11"
                fontFamily="monospace"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

        {/* Main line */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {/* Data points & labels */}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#090D16"
              stroke={strokeColor}
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="11"
              fontWeight="600"
              fontFamily="monospace"
            >
              {p.value.toFixed(1)}
              {unit}
            </text>
            <text
              x={p.x}
              y={height - 10}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="11"
              fontFamily="monospace"
            >
              {p.dateLabel}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
