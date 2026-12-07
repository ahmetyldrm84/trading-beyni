/**
 * 4 saatlik trend filtresi (kural tabanlı, model çağrısı yok).
 * Trend: EMA20 < EMA50 ve fiyat EMA50'nin altındaysa AŞAĞI; EMA20 > EMA50 ve fiyat EMA50'nin üstündeyse YUKARI; aksi YATAY.
 * Kural: BTC'nin ya da coinin kendi 4 saatlik trendi aşağıyken LONG, yukarıyken SHORT kartı verilmez.
 * Kapatmak için TREND_FILTRESI=kapali.
 */
export type Trend = 'UP' | 'DOWN' | 'FLAT';

export const TREND_FILTER_ON = (process.env.TREND_FILTRESI || 'acik').toLowerCase() !== 'kapali';

function ema(closes: number[], p: number): number | null {
  if (closes.length < p) return null;
  const m = 2 / (p + 1);
  let e = closes.slice(0, p).reduce((s, x) => s + x, 0) / p;
  for (let i = p; i < closes.length; i++) e = closes[i] * m + e * (1 - m);
  return e;
}

/** closes: kapanmış 4 saatlik mumların kapanışları (eskiden yeniye). Veri yetmezse null. */
export function trend4h(closes: number[], price: number): Trend | null {
  const e20 = ema(closes, 20);
  const e50 = ema(closes, 50);
  if (e20 === null || e50 === null || !(price > 0)) return null;
  if (e20 > e50 && price > e50) return 'UP';
  if (e20 < e50 && price < e50) return 'DOWN';
  return 'FLAT';
}

const TERS = (direction: string, t: Trend | null | undefined) => (direction === 'LONG' && t === 'DOWN') || (direction === 'SHORT' && t === 'UP');
const AD = { UP: 'yukarı', DOWN: 'aşağı', FLAT: 'yatay' } as const;

/** Kart trende tersse sebep metni, değilse null. Trend bilinmiyorsa (null) engellemez. */
export function trendBlock(direction: string, symbol: string, coinTrend: Trend | null | undefined, btcTrend: Trend | null | undefined, on: boolean = TREND_FILTER_ON): string | null {
  if (!on) return null;
  if (TERS(direction, btcTrend)) return `BTC 4 saatlik trend ${AD[btcTrend!]}; ${direction} kartı verilmez (trend filtresi)`;
  if (symbol !== 'BTC' && TERS(direction, coinTrend)) return `${symbol} 4 saatlik trend ${AD[coinTrend!]}; ${direction} kartı verilmez (trend filtresi)`;
  return null;
}

export const trendAd = (t: Trend | null | undefined): string => (t ? AD[t] : 'bilinmiyor');
