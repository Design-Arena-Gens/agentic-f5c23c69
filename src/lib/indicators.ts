export function computeSma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export function computeAtr(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14
): number[] {
  const tr: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (i === 0) {
      tr.push(highs[i] - lows[i]);
    } else {
      const prevClose = closes[i - 1];
      const highLow = highs[i] - lows[i];
      const highClose = Math.abs(highs[i] - prevClose);
      const lowClose = Math.abs(lows[i] - prevClose);
      tr.push(Math.max(highLow, highClose, lowClose));
    }
  }
  // Wilder's smoothing
  const atr: number[] = new Array(tr.length).fill(NaN);
  let prevAtr = 0;
  for (let i = 0; i < tr.length; i++) {
    if (i < period) {
      prevAtr += tr[i];
      if (i === period - 1) {
        prevAtr = prevAtr / period;
        atr[i] = prevAtr;
      }
    } else {
      const currentAtr = (prevAtr * (period - 1) + tr[i]) / period;
      atr[i] = currentAtr;
      prevAtr = currentAtr;
    }
  }
  // Fill leading NaNs with simple avg for stability
  for (let i = 0; i < period - 1 && i < atr.length; i++) {
    if (!Number.isFinite(atr[i])) atr[i] = tr[i];
  }
  return atr;
}
