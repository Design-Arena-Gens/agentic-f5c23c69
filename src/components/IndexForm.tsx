"use client";

import { useState } from 'react';

const presets = [
  { label: 'S&P 500 (SPX)', value: '^GSPC' },
  { label: 'NASDAQ Composite', value: '^IXIC' },
  { label: 'Dow Jones', value: '^DJI' },
  { label: 'NIFTY 50', value: '^NSEI' },
  { label: 'Bank NIFTY', value: '^NSEBANK' },
];

export default function IndexForm({
  initialSymbol,
  onSubmit,
}: {
  initialSymbol: string;
  onSubmit: (symbol: string) => void;
}) {
  const [symbol, setSymbol] = useState(initialSymbol);

  return (
    <form
      className="flex flex-col md:flex-row gap-3 items-stretch"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(symbol);
      }}
    >
      <input
        className="input flex-1"
        placeholder="Enter index symbol (e.g., ^GSPC, ^NSEI, SPX, NIFTY)"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
      />
      <button className="button" type="submit">
        Guess
      </button>
      <div className="flex gap-2 flex-wrap">
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
            onClick={() => {
              setSymbol(p.value);
              onSubmit(p.value);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </form>
  );
}
