"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn, formatCompactCurrency, formatCompactNumber, formatCurrency, formatNumber } from "@/lib/utils";

/* --------------------------------- Palette --------------------------------- */

export const CHART_COLORS = [
  "#ff4d24", // accent
  "#141416", // ink
  "#0f6b57", // moss
  "#e2a41b", // gold
  "#5b4bff", // violet
  "#2478f0", // sky
  "#d63a5a", // rose
  "#7a8b1f", // olive
  "#8a8175", // warm gray
  "#2d2d33", // ink soft
];

const AXIS_TICK = { fontSize: 11, fill: "#6d675d", fontFamily: "'JetBrains Mono', ui-monospace, monospace" };
const GRID_STROKE = "rgba(20, 20, 22, 0.08)";

/** Defers chart rendering until after hydration so ResponsiveContainer never measures 0px on the server. */
function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

/* --------------------------------- ChartCard -------------------------------- */

interface ChartCardProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Consistent framed panel for every dashboard chart. */
export function ChartCard({ title, description, eyebrow, action, children, className, bodyClassName }: ChartCardProps) {
  return (
    <section
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-[0_1px_0_0_rgba(20,20,22,0.03)]",
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          {eyebrow && <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-dark">{eyebrow}</p>}
          <h3 className="mt-0.5 text-base font-bold leading-tight text-ink sm:text-[17px]">{title}</h3>
          {description && <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[13px]">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className={cn("flex-1 px-4 pb-5 pt-4 sm:px-6", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Skeleton block shown inside ChartCard while chart data loads. */
export function ChartSkeleton({ height = 260 }: { height?: number }) {
  return (
    <div className="flex w-full items-end gap-3 px-2 pb-2" style={{ height }} aria-hidden="true">
      {[42, 68, 55, 82, 60, 92, 74, 50, 66].map((h, i) => (
        <div key={i} className="skeleton flex-1 rounded-t-lg" style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

/* ------------------------------- Custom tooltip ------------------------------ */

interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown> & { fill?: string };
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: string | number;
  currency?: boolean;
  labels?: Record<string, string>;
  colors?: Record<string, string>;
}

function ChartTooltip({ active, payload, label, currency, labels, colors }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="pointer-events-none min-w-[150px] rounded-xl border border-ink/10 bg-cream/97 px-3.5 py-2.5 shadow-lift backdrop-blur">
      {label !== undefined && label !== "" && (
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{String(label)}</p>
      )}
      <ul className="space-y-1.5">
        {payload.map((entry, index) => {
          const key = String(entry.dataKey ?? entry.name ?? index);
          const swatch = colors?.[key] ?? entry.color ?? entry.payload?.fill ?? CHART_COLORS[index % CHART_COLORS.length];
          const raw = Number(entry.value ?? 0);
          const name = labels?.[key] ?? String(entry.name ?? key);
          return (
            <li key={`${key}-${index}`} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-2 text-muted">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: swatch }} />
                {name}
              </span>
              <span className="font-mono text-[11.5px] font-semibold text-ink">
                {currency ? formatCurrency(raw) : formatNumber(raw)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------- Trend chart -------------------------------- */

export interface TrendSeries {
  key: string;
  label: string;
  color: string;
  /** Chart mark used for this series. Defaults to "bar". */
  type?: "bar" | "line" | "area";
  /** Optional stack id for bar series. */
  stackId?: string;
  /** Optional y-axis id ("left" | "right") for dual-axis charts. */
  yAxisId?: "left" | "right";
}

interface TrendChartProps {
  data: Array<Record<string, unknown>>;
  /** Key used for X axis labels (defaults to "label"). */
  xKey?: string;
  series: TrendSeries[];
  height?: number;
  /** Format values as USD. */
  currency?: boolean;
  /** Show the custom legend row above the plot. */
  showLegend?: boolean;
  /** Render the right-hand axis for series with yAxisId="right". */
  dualAxis?: boolean;
  className?: string;
}

/**
 * Composable area / bar / line chart built on Recharts.
 * Used for revenue, spending, sales and registration trends across all dashboards.
 */
export function TrendChart({
  data,
  xKey = "label",
  series,
  height = 280,
  currency = false,
  showLegend = true,
  dualAxis = false,
  className,
}: TrendChartProps) {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className={className} style={{ height }}>
        <div className="skeleton h-full w-full rounded-2xl" />
      </div>
    );
  }

  const labels: Record<string, string> = {};
  const colors: Record<string, string> = {};
  series.forEach((s) => {
    labels[s.key] = s.label;
    colors[s.key] = s.color;
  });

  const tickFormatter = (value: number) => (currency ? formatCompactCurrency(value) : formatCompactNumber(value));

  return (
    <div className={cn("w-full", className)}>
      {showLegend && (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 6, right: dualAxis ? 2 : 8, left: dualAxis ? -6 : -10, bottom: 0 }}>
            <defs>
              {series.map((s) =>
                s.type === "area" ? (
                  <linearGradient key={s.key} id={`pm-grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.32} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ) : null
              )}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis
              dataKey={xKey}
              tickLine={false}
              axisLine={{ stroke: "rgba(20,20,22,0.12)" }}
              tick={AXIS_TICK}
              tickMargin={8}
              minTickGap={12}
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickFormatter={tickFormatter}
              width={58}
              tickMargin={4}
            />
            {dualAxis && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                tickFormatter={(v: number) => formatCompactNumber(v)}
                width={40}
                tickMargin={4}
              />
            )}
            <Tooltip
              cursor={{ fill: "rgba(20, 20, 22, 0.045)", stroke: "rgba(20,20,22,0.12)", strokeDasharray: "3 3" }}
              content={<ChartTooltip currency={currency} labels={labels} colors={colors} />}
            />
            {series.map((s) => {
              const yAxisId = s.yAxisId ?? "left";
              if (s.type === "line") {
                return (
                  <Line
                    key={s.key}
                    yAxisId={yAxisId}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "#fbf8f1" }}
                  />
                );
              }
              if (s.type === "area") {
                return (
                  <Area
                    key={s.key}
                    yAxisId={yAxisId}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2.5}
                    fill={`url(#pm-grad-${s.key})`}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "#fbf8f1" }}
                  />
                );
              }
              return (
                <Bar
                  key={s.key}
                  yAxisId={yAxisId}
                  dataKey={s.key}
                  name={s.label}
                  fill={s.color}
                  stackId={s.stackId}
                  radius={s.stackId ? [0, 0, 0, 0] : [5, 5, 0, 0]}
                  maxBarSize={dualAxis || series.length === 1 ? 34 : 22}
                />
              );
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* -------------------------------- Donut chart -------------------------------- */

export interface DonutDatum {
  name: string;
  value: number;
}

interface DonutChartProps {
  data: DonutDatum[];
  height?: number;
  currency?: boolean;
  centerLabel?: string;
  centerValue?: string;
  colors?: string[];
  emptyLabel?: string;
  className?: string;
}

interface PieTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  currency?: boolean;
}

function PieTooltip({ active, payload, currency }: PieTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  const value = Number(entry.value ?? 0);
  const fill = entry.payload?.fill ?? "#ff4d24";
  return (
    <div className="pointer-events-none rounded-xl border border-ink/10 bg-cream/97 px-3.5 py-2.5 shadow-lift backdrop-blur">
      <p className="flex items-center gap-2 text-xs font-semibold text-ink">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: fill }} />
        {String(entry.name ?? "")}
      </p>
      <p className="mt-1 font-mono text-[11.5px] text-muted">
        {currency ? formatCurrency(value) : formatNumber(value)}
      </p>
    </div>
  );
}

/** Pie/donut with a centred total and a compact legend list — used for category & status splits. */
export function DonutChart({
  data,
  height = 250,
  currency = false,
  centerLabel,
  centerValue,
  colors = CHART_COLORS,
  emptyLabel = "No data yet",
  className,
}: DonutChartProps) {
  const mounted = useMounted();
  const rows = data.filter((d) => Number(d.value) > 0);
  const total = rows.reduce((sum, d) => sum + Number(d.value || 0), 0);

  if (!mounted) {
    return (
      <div className={cn("flex items-center gap-6", className)} style={{ minHeight: height }}>
        <div className="skeleton h-[200px] w-[200px] shrink-0 rounded-full" />
        <div className="flex-1 space-y-3">
          {[80, 65, 72, 50].map((w, i) => (
            <div key={i} className="skeleton h-3.5" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div
        className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/12 text-center", className)}
        style={{ minHeight: height }}
      >
        <div className="mb-3 h-16 w-16 rounded-full border-[10px] border-ink/8" aria-hidden="true" />
        <p className="text-sm font-semibold text-ink">{emptyLabel}</p>
        <p className="mt-1 text-xs text-muted">Activity will appear here as data comes in.</p>
      </div>
    );
  }

  const chartData = rows.map((row, i) => ({ ...row, fill: colors[i % colors.length] }));
  const compact = height < 230;

  return (
    <div className={cn("flex flex-col items-center gap-5 sm:flex-row sm:items-center", className)}>
      <div className="relative shrink-0" style={{ width: height, height, maxWidth: "100%" }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={chartData.length > 1 ? 2.5 : 0}
              cornerRadius={5}
              stroke="#fbf8f1"
              strokeWidth={2}
              isAnimationActive
              animationDuration={650}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<PieTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span
            className={cn(
              "font-display font-extrabold leading-none tracking-tight text-ink",
              compact ? "text-lg" : "text-[22px]"
            )}
          >
            {centerValue ?? (currency ? formatCompactCurrency(total) : formatCompactNumber(total))}
          </span>
          {centerLabel && (
            <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">{centerLabel}</span>
          )}
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {chartData.map((row) => {
          const share = total > 0 ? (Number(row.value) / total) * 100 : 0;
          return (
            <li key={row.name} className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: row.fill }} />
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink/80" title={row.name}>
                {row.name}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-muted">
                {currency ? formatCurrency(Number(row.value)) : formatNumber(Number(row.value))}
              </span>
              <span className="w-10 shrink-0 text-right font-mono text-[11px] font-semibold text-ink">
                {share.toFixed(share >= 10 || share === 0 ? 0 : 1)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
