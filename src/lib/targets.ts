type ComputeInput = {
  lastPrice: number;
  atr14: number;
  sma20: number | null;
  sma50: number | null;
  highs: number[];
  lows: number[];
  closes: number[];
  currency: string | null;
  proxy?: string;
};

function roundToStep(price: number, step: number) {
  return Math.round(price / step) * step;
}

function inferStep(price: number): number {
  if (price < 50) return 1;
  if (price < 250) return 5;
  if (price < 1000) return 10;
  if (price < 5000) return 25;
  return 50;
}

function nextFridays(count = 3): string[] {
  const out: string[] = [];
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay();
  const daysToFri = (5 - day + 7) % 7 || 7; // next Friday
  d = new Date(d.getTime() + daysToFri * 86400000);
  for (let i = 0; i < count; i++) {
    const di = new Date(d.getTime() + i * 7 * 86400000);
    out.push(di.toISOString().slice(0, 10));
  }
  return out;
}

function swingHighLow(values: number[], lookback = 60) {
  const start = Math.max(0, values.length - lookback);
  let hi = -Infinity, lo = Infinity;
  for (let i = start; i < values.length; i++) {
    const v = values[i];
    if (v > hi) hi = v;
    if (v < lo) lo = v;
  }
  return { hi, lo };
}

export function mapUserSymbolToYahoo(input: string): { symbol: string; proxy?: string } {
  const s = input.trim().toUpperCase();
  const presets: Record<string, { symbol: string; proxy?: string }> = {
    SPX: { symbol: '^GSPC', proxy: 'SPY' },
    "S&P500": { symbol: '^GSPC', proxy: 'SPY' },
    SP500: { symbol: '^GSPC', proxy: 'SPY' },
    NIFTY: { symbol: '^NSEI' },
    BANKNIFTY: { symbol: '^NSEBANK' },
    SENSEX: { symbol: '^BSESN' },
    NASDAQ: { symbol: '^IXIC', proxy: 'QQQ' },
    NDX: { symbol: '^NDX', proxy: 'QQQ' },
    DOW: { symbol: '^DJI', proxy: 'DIA' },
  };
  if (presets[s]) return presets[s];
  if (s.startsWith('^')) return { symbol: s };
  return { symbol: s };
}

export function computeTargetsAndOptions(input: ComputeInput) {
  const { lastPrice, atr14, sma20, sma50, highs, lows, closes, proxy } = input;
  const bias = (() => {
    if (sma20 && sma50) {
      if (sma20 > sma50 * 1.002) return 'bullish' as const;
      if (sma20 < sma50 * 0.998) return 'bearish' as const;
    }
    return 'neutral' as const;
  })();

  const step = inferStep(lastPrice);
  const atm = roundToStep(lastPrice, step);
  const strikes = [atm - 2 * step, atm - step, atm, atm + step, atm + 2 * step];

  const em = atr14; // expected move 1-ATR
  const targets = [
    { label: 'Near -1 ATR', level: lastPrice - em },
    { label: 'Near +1 ATR', level: lastPrice + em },
    { label: 'Far -2 ATR', level: lastPrice - 2 * em },
    { label: 'Far +2 ATR', level: lastPrice + 2 * em },
  ];

  const { hi, lo } = swingHighLow(closes, 60);
  const range = hi - lo || 1;
  const fib1618 = hi + 0.618 * range;
  const fib2618 = hi + 1.618 * range;
  const fibRetrace382 = hi - 0.382 * range;
  const fibRetrace618 = hi - 0.618 * range;

  targets.push(
    { label: 'Fib 38.2% retrace', level: fibRetrace382 },
    { label: 'Fib 61.8% retrace', level: fibRetrace618 },
    { label: 'Fib 161.8% ext', level: fib1618 },
    { label: 'Fib 261.8% ext', level: fib2618 },
  );

  const expiryDates = nextFridays(3);

  const suggestions: string[] = [];
  if (bias === 'bullish') {
    suggestions.push(`Bullish bias: consider CALL ~${atm + step} exp ${expiryDates[0]}`);
  } else if (bias === 'bearish') {
    suggestions.push(`Bearish bias: consider PUT ~${atm - step} exp ${expiryDates[0]}`);
  } else {
    const lower = roundToStep(lastPrice - 2 * em, step);
    const upper = roundToStep(lastPrice + 2 * em, step);
    suggestions.push(`Neutral bias: short strangle/iron condor ${lower}-${upper} exp ${expiryDates[0]}`);
  }
  suggestions.push(`Expected move ?${em.toFixed(2)} (~1 ATR)`);
  if (proxy) suggestions.push(`Options proxy: ${proxy}`);

  return {
    bias,
    targets,
    options: {
      expiryDates,
      step,
      atm,
      strikes,
      suggestions,
      ...(proxy ? { proxy } : {}),
    },
  };
}
