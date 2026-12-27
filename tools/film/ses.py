"""Filmin müziğini ve makine seslerini hesaplar: python3 tools/film/ses.py <çıktı.wav> [kod]  (120 vuruş, 30 saniye; "kod" ikinci filmin müziği)"""
import sys, wave
import numpy as np

HZ, SURE = 44100, 30
r = np.random.default_rng(4); iz = np.zeros((2, HZ * SURE + HZ * 3)); yanki = np.zeros_like(iz)


def koy(t, s, kazanc=1., yon=0., oda=.25):
    i = int(t * HZ); s = s[:iz.shape[1] - i]
    for k, g in enumerate((min(1, 1 - yon), min(1, 1 + yon))): iz[k, i:i + len(s)] += s * kazanc * g; yanki[k, i:i + len(s)] += s * kazanc * g * oda


def zaman(d): return np.arange(int(d * HZ)) / HZ
def nota(n): return 440 * 2 ** ((n - 69) / 12)
def suz(x, a):                                                     # yumuşatma: FFT ile alçak geçiren
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / HZ); return np.fft.irfft(f / (1 + (q / a) ** 4), len(x))


def marimba(n, d=.9): t = zaman(d); f = nota(n); return np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .28 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 22) + .06 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 50)
def bas(n, d=.42): t = zaman(d); f = nota(n); s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in (1, 2, 3, 4)); return s * np.minimum(1, t * 200) * np.exp(-t * 4.5) * np.minimum(1, (d - t) * 60)
def davul(): t = zaman(.32); return np.sin(2 * np.pi * (48 * t + 7 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11)
def firca(d=.07, a=30): t = zaman(d); x = r.standard_normal(len(t)); return (x - suz(x, 6500)) * np.exp(-t * a * 2)
def hisir(d, a, b): t = zaman(d); x = r.standard_normal(len(t)); return (suz(x, b) - suz(x, a)) * np.sin(np.pi * t / d) ** 2
def pres(): t = zaman(1.1); return 1.1 * np.sin(2 * np.pi * (38 * t + 5 * (1 - np.exp(-t * 25)))) * np.exp(-t * 5) + suz(r.standard_normal(len(t)), 1400) * np.exp(-t * 26) * 1.6 + .16 * sum(np.sin(2 * np.pi * f * t) for f in (417, 689, 1130)) * np.exp(-t * 13)
def yastik(ns, d): t = zaman(d); return sum(np.sin(2 * np.pi * nota(n) * t + k) + .3 * np.sin(2 * np.pi * nota(n) * 2.003 * t) for k, n in enumerate(ns)) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5) / len(ns)


AKOR = [(50, [62, 65, 69, 74]), (46, [62, 65, 70, 74]), (53, [60, 65, 69, 72]), (48, [60, 64, 67, 72])]     # Dm, Si bemol, Fa, Do


def yolculuk():
    for b in range(15):                                                # her akor iki saniye
        kok, ses = AKOR[b % 4] if b < 13 else AKOR[2]; t0 = b * 2
        koy(t0, yastik(ses[:3], 2.4), .05, 0, .5)
        if t0 >= 28: continue
        sira = [0, 2, 3, 1, 2, 3, 1, 2]
        for i in range(8):
            t = t0 + i * .25
            if b == 0 and i % 2: continue
            koy(t, marimba(ses[sira[i]] + (12 if b >= 9 and i in (2, 5) else 0)), .15 + .05 * (i % 4 == 0), .35 * (-1) ** i, .4)
        if 1 <= b < 13:
            for i in (0, 1.5, 2, 3.5): koy(t0 + i * .5, bas(kok - 12), .2, 0, .02)
            for i in range(4):
                koy(t0 + i * .5, davul(), .5, 0, .03); koy(t0 + i * .5 + .25, firca(), .09, .3, .1)
                if b >= 5: koy(t0 + i * .5 + .125, firca(.04, 50), .045, -.4); koy(t0 + i * .5 + .375, firca(.04, 50), .045, .4)
    koy(.1, hisir(1.8, 700, 5000), .12, -.2); koy(10.2, hisir(1.1, 900, 6000), .14, .2)                        # kâğıt
    for t in (2.5, 3.5, 4.5, 5.5): koy(t - .3, hisir(.7, 250, 2200), .28, -.3); koy(t, pres(), .16)             # merdaneler
    for t in (7, 9.5): koy(t - .55, hisir(.6, 200, 3000), .3); koy(t, pres(), .75, 0, .35)                      # presler
    for i in range(12): koy(12.4 + i * .2, firca(.03, 70), .05, .5 * (-1) ** i)                                # tutkal hattı
    koy(16.55, pres(), .22)
    for i in range(16): koy(17.75 + i * .1, marimba(74 + [0, 3, 7, 10, 12][i % 5], .3), .05 + i * .003, (i % 5 - 2) / 4); koy(17.75 + i * .1, davul(), .1)
    koy(24.9, hisir(1.7, 300, 5000), .3); koy(26.9, pres(), .3, 0, .5)
    for i, n in enumerate((65, 69, 72, 77, 81)): koy(27 + i * .09, marimba(n, 2.4), .2, (i - 2) / 4, .6)


def testere(n, d, a): t = zaman(d); f = nota(n); return suz(sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * c)) / k for k in range(1, 14) for c in (-1, 1)), a) * np.minimum(1, t * 300) * np.minimum(1, (d - t) * 80)
def yuksel(d, us=2.5): t = zaman(d); x = r.standard_normal(len(t)); f = np.cumsum(180 + 1300 * (t / d) ** 2) / HZ; return ((x - suz(x, 1500)) * .5 + np.sin(2 * np.pi * f) * .35) * (t / d) ** us
def alkis(): t = zaman(.22); x = r.standard_normal(len(t)); return (suz(x, 5200) - suz(x, 900)) * (np.exp(-t * 24) + .6 * np.exp(-np.abs(t - .012) * 400))
def tus(): t = zaman(.03); x = r.standard_normal(len(t)); return (suz(x, 5000) - suz(x, 1400)) * np.exp(-t * 260) + .3 * np.sin(2 * np.pi * r.uniform(1500, 2100) * t) * np.exp(-t * 300)
def patlama(): t = zaman(2.2); return 1.2 * np.sin(2 * np.pi * (33 * t + 9 * (1 - np.exp(-t * 16)))) * np.exp(-t * 2.3) + suz(r.standard_normal(len(t)), 2600) * np.exp(-t * 7) * .8


def yaz(a, b, hiz, k=.1):                                          # klavye: ekranda kod yazılırken
    t = a
    while t < b: koy(t, tus(), k * r.uniform(.5, 1), r.uniform(-.4, .4), .1); t += r.uniform(.6, 1.5) / hiz


def vurus(a, b, dolu=True):                                        # davul, bas ve arpej, a ile b arasında
    for i in range(round((b - a) * 8)):
        t = a + i * .125; kok, ses = AKOR[int(t // 2) % 4]
        if i % 4 == 0: koy(t, davul(), .62, 0, .02)
        if i % 8 == 4: koy(t, alkis(), .2, 0, .4)
        koy(t, firca(.05 if i % 4 != 2 else .12, 45 if i % 4 != 2 else 14), .05 + .04 * (i % 4 == 2), .3 * (-1) ** i, .08)
        if i % 4: koy(t, testere(kok - 12, .11, 520), .13, 0, .02)
        if dolu: koy(t, marimba(ses[[0, 2, 3, 1, 3, 2, 1, 3][i % 8]] + 12 * (i % 16 > 11), .5), .13, .5 * (-1) ** i, .5)


def kod():
    koy(0, yastik([38, 50, 57], 3.1), .16, 0, .5); yaz(.15, 2.9, 22); koy(1.4, yuksel(1.6), .3)
    for t in (3, 18.5, 26): koy(t, patlama(), .75, 0, .5)
    for t in (3, 26): koy(t, yastik([62, 69, 74, 77], 3.4), .16, 0, .8)
    koy(3, marimba(74, 2), .2, 0, .8); koy(3.5, marimba(81, 1.5), .13, .3, .8); koy(4, yuksel(.5), .2)
    vurus(4.5, 8.5); vurus(13.5, 16.5); vurus(18.5, 23.25)
    for t in (5, 6, 7, 8): koy(t - .25, hisir(.5, 250, 3000), .3, -.3); koy(t, pres(), .4)
    for t in (9.5, 12): koy(t - 1, yuksel(1), .42); koy(t, pres(), .95, 0, .4); koy(t, patlama(), .5, 0, .5)
    for i in range(46): koy(9.55 + 1.7 * r.random() ** 1.6, marimba(86 + [0, 3, 7, 10, 12][i % 5], .5), .035, r.uniform(-.8, .8), .9)             # altın parçaları
    koy(10.1, yastik([50, 62, 65, 69], 1.6), .13, 0, .6); koy(12.4, hisir(1.1, 600, 6000), .2, .3); koy(12.6, yuksel(.9), .25)
    koy(14.2, hisir(1.3, 1200, 7000), .14, -.3); koy(16.8, hisir(1.1, 1200, 7000), .14, .3)
    koy(16.5, yastik([46, 58, 62, 65, 70], 2.1), .17, 0, .7)
    for i in range(16): koy(16.5 + i * .125, marimba([62, 65, 70, 74, 77, 82][i % 6] + 12 * (i > 10), .7), .12, .6 * (-1) ** i, .7)
    koy(17.2, yuksel(1.3), .36); koy(18.42, pres(), .3)
    for i in range(18): koy(18.95 + i * .085, pres()[:HZ // 5] * np.linspace(1, 0, HZ // 5), .13 + i * .004, (i % 5 - 2) / 4)                      # yağan kutular
    for t in (21, 21.75, 22.5): koy(t, alkis(), .35, 0, .6); koy(t - .1, hisir(.25, 900, 7000), .3)
    koy(23.25, patlama()[::-1][-int(1.5 * HZ):], .6, 0, .3); koy(23.25, yuksel(1.5, 1.6), .42)                                                   # başa sarma
    for i in range(20): koy(23.25 + 1.5 * (i / 20) ** .7, marimba(86 - i, .2), .08, .6 * (-1) ** i, .3)
    koy(24.75, pres(), .7, 0, .6); yaz(24.95, 25.9, 26); koy(25, yuksel(1), .28)
    for i, m in enumerate((62, 65, 69, 74, 77, 81)): koy(26 + i * .08, marimba(m, 3), .2, (i - 2.5) / 4, .8)
    for i in range(12): koy(26.5 + i * .25, marimba([74, 77, 81, 86][i % 4], 1), .07 * (1 - i / 14), .5 * (-1) ** i, .8)


(kod if "kod" in sys.argv[2:] else yolculuk)()
n = zaman(1.6); kuyruk = np.stack([r.standard_normal(len(n)) * np.exp(-n * 4.2) for _ in range(2)]); L = iz.shape[1] + len(n)
for k in range(2): iz[k] += np.fft.irfft(np.fft.rfft(yanki[k], L) * np.fft.rfft(suz(kuyruk[k], 5200), L), L)[:iz.shape[1]] * .035
x = iz[:, :HZ * SURE]; x[:, -HZ:] *= np.linspace(1, 0, HZ) ** 1.5; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .75) * .88
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(HZ); w.writeframes((x.T * 32767).astype("<i2").tobytes())
print("tepe", round(float(np.abs(x).max()), 2), "ortalama dB", round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), [round(float(np.sqrt((x[:, i * HZ * 3:(i + 1) * HZ * 3] ** 2).mean())), 2) for i in range(10)])
