// Kaydırma konumunu sahnedeki değerlere çeviren eğriler. T = bölüm sırası + bölümün içindeki oran.

/** [T, değer] noktalarından taşma yapmadan geçen yumuşak eğri. Değer sayı ya da dizi olabilir. */
export function egri(noktalar) {
  const x = noktalar.map(n => n[0]);
  const kanallar = [].concat(noktalar[0][1]).map((_, k) => {
    const y = noktalar.map(n => [].concat(n[1])[k]), n = x.length;
    const d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i]));
    const m = y.map((_, i) => {
      if (i === 0 || i === n - 1) return 0;
      if (d[i - 1] * d[i] <= 0) return 0;
      const a = x[i] - x[i - 1], b = x[i + 1] - x[i];
      return 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]);
    });
    return { y, m };
  });
  const tek = !Array.isArray(noktalar[0][1]);
  return T => {
    let i = 0;
    while (i < x.length - 2 && T > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = Math.min(1, Math.max(0, (T - x[i]) / h)), t2 = t * t, t3 = t2 * t;
    const s = kanallar.map(({ y, m }) => (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i]
      + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1]);
    return tek ? s[0] : s;
  };
}

export const arasi = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
