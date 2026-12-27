"""Filmin müziğini ve makine seslerini hesaplar: python3 tools/film/ses.py <çıktı.wav>  (120 vuruş, 30 saniye)"""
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

n = zaman(1.6); kuyruk = np.stack([r.standard_normal(len(n)) * np.exp(-n * 4.2) for _ in range(2)]); L = iz.shape[1] + len(n)
for k in range(2): iz[k] += np.fft.irfft(np.fft.rfft(yanki[k], L) * np.fft.rfft(suz(kuyruk[k], 5200), L), L)[:iz.shape[1]] * .035
x = iz[:, :HZ * SURE]; x[:, -HZ:] *= np.linspace(1, 0, HZ) ** 1.5; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .75) * .88
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(HZ); w.writeframes((x.T * 32767).astype("<i2").tobytes())
print("tepe", round(float(np.abs(x).max()), 2), "ortalama dB", round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), [round(float(np.sqrt((x[:, i * HZ * 3:(i + 1) * HZ * 3] ** 2).mean())), 2) for i in range(10)])
