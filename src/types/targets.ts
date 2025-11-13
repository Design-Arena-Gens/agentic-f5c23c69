export type TargetsResponse = {
  symbol: string;
  resolvedSymbol: string;
  lastPrice: number;
  currency: string | null;
  atr14: number;
  sma20: number | null;
  sma50: number | null;
  bias: 'bullish' | 'bearish' | 'neutral';
  targets: Array<{ label: string; level: number }>;
  optionsGuess: {
    expiryDates: string[];
    step: number;
    atm: number;
    strikes: number[];
    suggestions: string[];
    proxy?: string;
  };
  asOf: string;
};
