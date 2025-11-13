import { NextRequest, NextResponse } from 'next/server';
import { computeAtr, computeSma } from '@/lib/indicators';
import { computeTargetsAndOptions, mapUserSymbolToYahoo } from '@/lib/targets';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const inputSymbol = (searchParams.get('symbol') || '').trim() || '^GSPC';

  const resolved = mapUserSymbolToYahoo(inputSymbol);
  const encoded = encodeURIComponent(resolved.symbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?interval=1d&range=1y`;

  try {
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) {
      return NextResponse.json({ error: `Upstream error ${res.status}` }, { status: 502 });
    }
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    if (!result) {
      return NextResponse.json({ error: 'No data returned' }, { status: 404 });
    }

    const timestamps: number[] = result.timestamp ?? [];
    const quote = result.indicators?.quote?.[0] ?? {};
    const highs: number[] = quote.high ?? [];
    const lows: number[] = quote.low ?? [];
    const closes: number[] = quote.close ?? [];
    const meta = result.meta ?? {};

    const cleanIdx: number[] = [];
    for (let i = 0; i < closes.length; i++) {
      if (
        typeof timestamps[i] === 'number' &&
        typeof highs[i] === 'number' &&
        typeof lows[i] === 'number' &&
        typeof closes[i] === 'number'
      ) {
        cleanIdx.push(i);
      }
    }

    const t = cleanIdx.map((i) => timestamps[i] * 1000);
    const h = cleanIdx.map((i) => highs[i]);
    const l = cleanIdx.map((i) => lows[i]);
    const c = cleanIdx.map((i) => closes[i]);

    if (c.length < 30) {
      return NextResponse.json({ error: 'Insufficient data' }, { status: 422 });
    }

    const atr14 = computeAtr(h, l, c, 14).at(-1)!;
    const sma20Series = computeSma(c, 20);
    const sma50Series = computeSma(c, 50);
    const sma20 = sma20Series.at(-1) ?? null;
    const sma50 = sma50Series.at(-1) ?? null;

    const lastPrice = c.at(-1)!;

    const computed = computeTargetsAndOptions({
      lastPrice,
      atr14,
      sma20,
      sma50,
      highs: h,
      lows: l,
      closes: c,
      currency: meta.currency ?? null,
      proxy: resolved.proxy ?? undefined,
    });

    return NextResponse.json({
      symbol: inputSymbol,
      resolvedSymbol: resolved.symbol,
      lastPrice,
      currency: meta.currency ?? null,
      atr14,
      sma20,
      sma50,
      bias: computed.bias,
      targets: computed.targets,
      optionsGuess: computed.options,
      asOf: new Date(t.at(-1)!).toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Unknown error' }, { status: 500 });
  }
}
