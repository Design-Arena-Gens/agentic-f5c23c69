import type { TargetsResponse } from '@/types/targets';

function format(n: number, currency?: string | null) {
  const opts: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  };
  if (currency) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, ...opts }).format(n);
  }
  return new Intl.NumberFormat('en-US', opts).format(n);
}

export default function ResultCard({ data }: { data: TargetsResponse }) {
  const ccy = data.currency ?? undefined;
  return (
    <section className="card p-5 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{data.resolvedSymbol}</h2>
          <p className="text-slate-400 text-sm">As of {new Date(data.asOf).toLocaleString()}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">{format(data.lastPrice, ccy)}</div>
          <div className="text-slate-400 text-sm">ATR(14): {format(data.atr14, ccy)} | SMA20: {data.sma20 ? format(data.sma20, ccy) : '-'} | SMA50: {data.sma50 ? format(data.sma50, ccy) : '-'}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
          <div className="text-sm uppercase tracking-wide text-slate-400 mb-2">Future targets</div>
          <ul className="space-y-1">
            {data.targets.map((t) => (
              <li key={t.label} className="flex justify-between">
                <span className="text-slate-300">{t.label}</span>
                <span className="font-medium">{format(t.level, ccy)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
          <div className="text-sm uppercase tracking-wide text-slate-400 mb-2">Options guess</div>
          <div className="text-slate-300 mb-2">Bias: <span className="font-semibold capitalize">{data.bias}</span></div>
          {data.optionsGuess.proxy && (
            <div className="text-slate-400 text-sm mb-2">Options proxy: {data.optionsGuess.proxy}</div>
          )}
          <div className="text-sm text-slate-400">ATM: {data.optionsGuess.atm} | Step: {data.optionsGuess.step}</div>
          <div className="mt-2">
            <div className="text-slate-400 text-sm mb-1">Nearby strikes:</div>
            <div className="flex flex-wrap gap-2">
              {data.optionsGuess.strikes.map((s) => (
                <span key={s} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">{s}</span>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <div className="text-slate-400 text-sm mb-1">Expiries:</div>
            <div className="flex flex-wrap gap-2">
              {data.optionsGuess.expiryDates.map((d) => (
                <span key={d} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200">{d}</span>
              ))}
            </div>
          </div>
          <ul className="mt-3 list-disc list-inside text-slate-300">
            {data.optionsGuess.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="text-xs text-slate-500">These are heuristic estimates using ATR, moving averages and recent swings. For educational purposes only.</div>
    </section>
  );
}
