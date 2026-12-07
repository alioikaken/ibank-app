import { useCallback, useEffect, useState } from 'react';

/** Free exchange-rate API (https://www.exchangerate-api.com/docs/free). Base currency: KZT. */
export const EXCHANGE_API_URL = 'https://open.er-api.com/v6/latest/KZT';

export type ExchangeRatesResponse = {
  result: 'success' | 'error';
  base_code: string;
  time_last_update_utc: string;
  time_next_update_utc: string;
  rates: Record<string, number>;
};

export type ExchangeRates = {
  base: string;
  /** units of currency X that 1 base unit buys */
  rates: Record<string, number>;
  updatedAt: string;
};

export async function fetchExchangeRates(signal?: AbortSignal): Promise<ExchangeRates> {
  const res = await fetch(EXCHANGE_API_URL, { signal });
  if (!res.ok) throw new Error(`Exchange API error: HTTP ${res.status}`);
  const data: ExchangeRatesResponse = await res.json();
  if (data.result !== 'success' || !data.rates) throw new Error('Exchange API returned an error');
  return { base: data.base_code, rates: data.rates, updatedAt: data.time_last_update_utc };
}

/** Convert an amount between two currencies using rates relative to the base. */
export function convert(rates: Record<string, number>, from: string, to: string, amount: number): number | null {
  const f = rates[from];
  const t = rates[to];
  if (!f || !t) return null;
  return (amount / f) * t;
}

export function useExchangeRates() {
  const [data, setData] = useState<ExchangeRates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchExchangeRates(signal));
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  return { data, loading, error, reload: () => load() };
}
