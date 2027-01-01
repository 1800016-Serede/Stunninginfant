import type { DayPoint } from "@/lib/social/analytics";
import type { Network } from "@/lib/social/types";

export const NETWORK_COLOR: Record<Network, string> = {
  facebook: "#5b8def",
  instagram: "#e0669a",
  threads: "#b7b5ae",
  linkedin: "#4fb3e8",
  x: "#f2f0ea",
};

export const NETWORK_SHORT: Record<Network, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  threads: "Threads",
  linkedin: "LinkedIn",
  x: "X",
};

export function fmt(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 10_000) return `${Math.round(value / 1000)}K`;
  return new Intl.NumberFormat("en-KE").format(value);
}

const shortDay = (day: string) => {
  const [, m, d] = day.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(d)} ${names[Number(m) - 1]}`;
};

/** Posts published per day. Line + soft area; a dashed line for what is still scheduled. */
export function ActivityChart({ points }: { points: DayPoint[] }) {
  const w = 760;
  const h = 200;
  const left = 28;
  const right = 12;
  const top = 14;
  const bottom = 28;
  const innerW = w - left - right;
  const innerH = h - top - bottom;
  const max = Math.max(1, ...points.map((p) => Math.max(p.sent, p.scheduled)));
  const step = points.length > 1 ? innerW / (points.length - 1) : 0;
  const x = (i: number) => left + i * step;
  const y = (v: number) => top + innerH - (v / max) * innerH;

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.sent).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${top + innerH} L${left},${top + innerH} Z`;
  const ticks = [0, Math.round(max / 2), max];
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const total = points.reduce((sum, p) => sum + p.sent, 0);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[200px] w-full" role="img" aria-label="Posts published per day">
        <defs>
          <linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={w - right} y1={y(t)} y2={y(t)} stroke="rgba(242,240,234,0.08)" strokeWidth="1" />
            <text x={left - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#9c9a95">
              {t}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#activity-fill)" />
        <path d={line} fill="none" stroke="#7c5cff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) =>
          p.sent > 0 ? <circle key={p.day} cx={x(i)} cy={y(p.sent)} r="3" fill="#0b0b0f" stroke="#7c5cff" strokeWidth="2" /> : null,
        )}
        {points.map((p, i) =>
          p.scheduled > 0 ? (
            <circle key={`s-${p.day}`} cx={x(i)} cy={y(p.scheduled)} r="2.5" fill="#4fd8e8" opacity="0.9" />
          ) : null,
        )}
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={`l-${p.day}`} x={x(i)} y={h - 8} textAnchor="middle" fontSize="10" fill="#9c9a95">
              {shortDay(p.day)}
            </text>
          ) : null,
        )}
      </svg>
      {total === 0 ? (
        <p className="pointer-events-none absolute inset-0 grid place-items-center text-[13px] text-ink-dim">
          Nothing published in this period yet.
        </p>
      ) : null}
    </div>
  );
}

/** Content funnel: four decreasing steps drawn as bars. */
export function Funnel({ steps }: { steps: Array<{ label: string; value: number }> }) {
  const max = Math.max(1, ...steps.map((s) => s.value));
  return (
    <ul className="mt-5 grid gap-4">
      {steps.map((step, i) => (
        <li key={step.label}>
          <div className="flex items-baseline justify-between text-[12px]">
            <span className="text-ink-dim">{step.label}</span>
            <span className="font-display text-[15px]">{fmt(step.value)}</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(4, (step.value / max) * 100)}%`,
                background: `linear-gradient(90deg, #7c5cff ${100 - i * 18}%, #4fd8e8)`,
                opacity: 1 - i * 0.12,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Donut for share by network. */
export function Donut({ slices }: { slices: Array<{ network: Network; value: number }> }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = 46;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="mt-5 flex items-center gap-6">
      <svg viewBox="0 0 120 120" className="h-[128px] w-[128px] shrink-0 -rotate-90" role="img" aria-label="Share by network">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(242,240,234,0.08)" strokeWidth="12" />
        {total > 0 &&
          slices.map((slice) => {
            const length = (slice.value / total) * c;
            const dash = `${length} ${c - length}`;
            const el = (
              <circle
                key={slice.network}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={NETWORK_COLOR[slice.network]}
                strokeWidth="12"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += length;
            return el;
          })}
      </svg>
      <ul className="grid flex-1 gap-2 text-[13px]">
        {slices.map((slice) => (
          <li key={slice.network} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: NETWORK_COLOR[slice.network] }} />
              {NETWORK_SHORT[slice.network]}
            </span>
            <span className="text-ink-dim">
              {fmt(slice.value)}
              {total > 0 ? ` · ${Math.round((slice.value / total) * 100)}%` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function eatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso)).replace(",", "") + " EAT";
}
