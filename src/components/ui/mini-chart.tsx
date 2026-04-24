"use client";

type BarChartProps = {
  data: number[];
  labels?: string[];
  height?: number;
  color?: string;
};

export function MiniBarChart({
  data,
  labels,
  height = 80,
  color = "#3B82F6",
}: BarChartProps) {
  const max = Math.max(...data, 1);
  const barWidth = 100 / data.length;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 100 ${height}`}
        className="w-full"
        preserveAspectRatio="none"
      >
        {data.map((value, i) => {
          const barHeight = (value / max) * (height - 16);
          const x = i * barWidth + barWidth * 0.15;
          const y = height - 12 - barHeight;
          const w = barWidth * 0.7;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={w}
                height={barHeight}
                rx={1.5}
                fill={color}
                opacity={0.85}
              />
              <text
                x={x + w / 2}
                y={height - 2}
                textAnchor="middle"
                fontSize={4.5}
                fill="#9CA3AF"
              >
                {labels?.[i] ?? ""}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

type SparklineProps = {
  data: number[];
  height?: number;
  color?: string;
};

export function Sparkline({ data, height = 40, color = "#3B82F6" }: SparklineProps) {
  if (data.length < 2) return null;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });

  const fillPoints = `0,${height} ${points.join(" ")} 100,${height}`;

  return (
    <svg viewBox={`0 0 100 ${height}`} className="w-full" preserveAspectRatio="none">
      <polygon points={fillPoints} fill={color} opacity={0.1} />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
