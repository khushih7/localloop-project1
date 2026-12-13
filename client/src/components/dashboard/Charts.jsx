import Icon from '../ui/Icon';
import { formatNumber } from '../../lib/format';

const TONES = {
  leaf: 'bg-leaf-50 text-leaf-600',
  navy: 'bg-navy-50 text-navy-600',
  amber: 'bg-amber-50 text-amber-600',
  sky: 'bg-sky-50 text-sky-600',
};

export function StatCard({ label, value, icon, hint, tone = 'leaf' }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{label}</p>
        <span className={`rounded-xl p-2 ${TONES[tone] || TONES.leaf}`}>
          <Icon name={icon} size={17} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900">
        {typeof value === 'number' ? formatNumber(value) : value}
      </p>
      {hint ? <p className="mt-1 text-xs text-navy-400">{hint}</p> : null}
    </div>
  );
}

export function AreaChart({ data = [], valueKey = 'views', label = 'Profile views', color = '#1fa25f' }) {
  const width = 560;
  const height = 190;
  const padding = { top: 14, right: 10, bottom: 26, left: 10 };
  const values = data.map((point) => Number(point[valueKey]) || 0);
  const max = Math.max(1, ...values);
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const step = data.length > 1 ? innerWidth / (data.length - 1) : 0;

  const points = data.map((point, index) => ({
    x: padding.left + index * step,
    y: padding.top + innerHeight - ((Number(point[valueKey]) || 0) / max) * innerHeight,
    value: Number(point[valueKey]) || 0,
    date: point.date,
  }));

  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const area = points.length
    ? `M ${points[0].x},${padding.top + innerHeight} L ${line.replace(/ /g, ' L ')} L ${
        points[points.length - 1].x
      },${padding.top + innerHeight} Z`
    : '';

  const formatTick = (date) => {
    if (!date) return '';
    const parsed = new Date(`${date}T00:00:00`);
    return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-navy-900">{label}</h3>
        <span className="text-xs font-semibold text-navy-400">
          Last {data.length} days · peak {max}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 w-full"
        role="img"
        aria-label={`${label} over the last ${data.length} days`}
      >
        <defs>
          <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = padding.top + innerHeight * ratio;
          return (
            <line
              key={ratio}
              x1={padding.left}
              x2={width - padding.right}
              y1={y}
              y2={y}
              stroke="#e6ecf5"
              strokeWidth="1"
              strokeDasharray={ratio === 1 ? '0' : '4 6'}
            />
          );
        })}

        {area ? <path d={area} fill="url(#area-fill)" /> : null}
        {points.length ? (
          <polyline
            points={line}
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {points.map((point) => (
          <g key={`${point.date}-${point.value}`}>
            <circle cx={point.x} cy={point.y} r="3" fill="#fff" stroke={color} strokeWidth="2" />
            <title>
              {formatTick(point.date)}: {point.value}
            </title>
          </g>
        ))}

        {points.length
          ? [0, Math.floor(points.length / 2), points.length - 1].map((index) => (
              <text
                key={`tick-${index}`}
                x={points[index].x}
                y={height - 6}
                textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}
                className="fill-navy-400"
                fontSize="11"
              >
                {formatTick(points[index].date)}
              </text>
            ))
          : null}
      </svg>
    </div>
  );
}

const DONUT_COLORS = ['#f59e0b', '#1fa25f', '#0ea5e9', '#ef4444'];

export function StatusDonut({ title, counts = {}, labels = [] }) {
  const entries = labels.map((label, index) => ({
    label,
    value: counts[label] || 0,
    color: DONUT_COLORS[index % DONUT_COLORS.length],
  }));
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="card p-5">
      <h3 className="text-sm font-bold text-navy-900">{title}</h3>
      {total === 0 ? (
        <p className="mt-6 flex h-32 items-center justify-center text-sm text-navy-400">
          Nothing here yet.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-5">
          <svg viewBox="0 0 140 140" className="h-32 w-32 shrink-0" role="img" aria-label={title}>
            <circle cx="70" cy="70" r={radius} fill="none" stroke="#eef2f7" strokeWidth="16" />
            {entries.map((entry) => {
              const fraction = entry.value / total;
              const dash = fraction * circumference;
              const circle = (
                <circle
                  key={entry.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                  strokeLinecap="butt"
                >
                  <title>
                    {entry.label}: {entry.value}
                  </title>
                </circle>
              );
              offset += dash;
              return circle;
            })}
            <text x="70" y="66" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0d1b32">
              {total}
            </text>
            <text x="70" y="84" textAnchor="middle" fontSize="9" fill="#6b8ab2">
              TOTAL
            </text>
          </svg>

          <ul className="flex-1 space-y-2 text-xs">
            {entries.map((entry) => (
              <li key={entry.label} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 capitalize text-navy-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.label}
                </span>
                <span className="font-bold text-navy-900">{entry.value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function BarList({ title, counts = {}, labels = [], colors = [] }) {
  const total = labels.reduce((sum, label) => sum + (counts[label] || 0), 0);

  return (
    <div className="card p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-navy-900">{title}</h3>
        <span className="text-xs font-semibold text-navy-400">{total} total</span>
      </div>
      <ul className="mt-4 space-y-3">
        {labels.map((label, index) => {
          const value = counts[label] || 0;
          const percent = total ? Math.round((value / total) * 100) : 0;
          return (
            <li key={label}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium capitalize text-navy-600">{label}</span>
                <span className="font-bold text-navy-900">{value}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-100">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: colors[index % colors.length] || '#1fa25f',
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
