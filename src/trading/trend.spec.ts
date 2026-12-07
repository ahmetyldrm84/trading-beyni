import { trend4h, trendBlock } from './trend';

const seri = (bas: number, adim: number, n = 60) => Array.from({ length: n }, (_, i) => bas + adim * i);

describe('4 saatlik trend filtresi', () => {
  it('trendi EMA20/EMA50 ve fiyatın EMA50 tarafına göre okur', () => {
    const dusen = seri(200, -1);
    const cikan = seri(100, 1);
    expect(trend4h(dusen, 140)).toBe('DOWN');
    expect(trend4h(cikan, 160)).toBe('UP');
    // düşen yapıda fiyat EMA50'yi geri aldıysa yatay sayılır
    expect(trend4h(dusen, 190)).toBe('FLAT');
    expect(trend4h(cikan, 110)).toBe('FLAT');
  });

  it('veri yetmezse null döner', () => {
    expect(trend4h(seri(100, 1, 30), 130)).toBeNull();
    expect(trend4h(seri(100, 1), 0)).toBeNull();
  });

  it('BTC aşağıyken long, yukarıyken short kartını engeller', () => {
    expect(trendBlock('LONG', 'SOL', 'FLAT', 'DOWN', true)).toContain('BTC 4 saatlik trend aşağı');
    expect(trendBlock('SHORT', 'SOL', 'FLAT', 'UP', true)).toContain('BTC 4 saatlik trend yukarı');
    expect(trendBlock('SHORT', 'SOL', 'DOWN', 'DOWN', true)).toBeNull();
    expect(trendBlock('LONG', 'SOL', 'UP', 'UP', true)).toBeNull();
  });

  it('coinin kendi trendi tersse de engeller', () => {
    expect(trendBlock('LONG', 'APT', 'DOWN', 'FLAT', true)).toContain('APT 4 saatlik trend aşağı');
    expect(trendBlock('SHORT', 'ZEC', 'UP', 'FLAT', true)).toContain('ZEC 4 saatlik trend yukarı');
  });

  it('trend bilinmiyorsa ya da filtre kapalıysa engellemez', () => {
    expect(trendBlock('LONG', 'SOL', null, null, true)).toBeNull();
    expect(trendBlock('LONG', 'SOL', 'DOWN', 'DOWN', false)).toBeNull();
    expect(trendBlock('LONG', 'SOL', 'FLAT', 'FLAT', true)).toBeNull();
  });
});
