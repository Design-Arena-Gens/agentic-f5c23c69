"use client";

import { useEffect, useMemo, useState } from 'react';
import IndexForm from '@/components/IndexForm';
import ResultCard from '@/components/ResultCard';
import type { TargetsResponse } from '@/types/targets';

export default function HomePage() {
  const [symbol, setSymbol] = useState('^GSPC');
  const [data, setData] = useState<TargetsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => {
    return 'Index Options & Targets';
  }, []);

  async function fetchData(s: string) {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch(`/api/quote?symbol=${encodeURIComponent(s)}`);
      if (!res.ok) throw new Error(await res.text());
      const json = (await res.json()) as TargetsResponse;
      setData(json);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData(symbol);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="space-y-6">
      <header className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-slate-400">Guess the option strikes and future targets for a given index</p>
      </header>

      <div className="card p-5">
        <IndexForm
          initialSymbol={symbol}
          onSubmit={(s) => {
            setSymbol(s);
            fetchData(s);
          }}
        />
      </div>

      {loading && (
        <div className="card p-5 text-center">Loading?</div>
      )}

      {error && (
        <div className="card p-5 text-red-300">{error}</div>
      )}

      {data && (
        <ResultCard data={data} />
      )}

      <footer className="text-center text-xs text-slate-500 pt-10">
        Data powered by public Yahoo Finance endpoints. Estimates only, not financial advice.
      </footer>
    </main>
  );
}
