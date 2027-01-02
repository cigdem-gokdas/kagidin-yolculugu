# ruff: noqa
"""README resimlerini çizer: READMATH=<readmath>/skills/readmath/scripts python3 tools/readme_art.py"""
import sys; from pathlib import Path
sys.path.insert(0, str(Path.home() / ".readmath"))      # the drawing style stays on the author's computer, see github.com/cigdem-gokdas/readmath
from readme_style import *
from readmath.maths import Scene, bezier, box, circle, polygon, segment


def kup(s, x, y, r, a, b, c):
    """İzometrik küp: üst, sol ve sağ yüz."""
    k, h = r * .866, r / 2
    s.put(polygon([(x, y + r), (x + k, y + h), (x, y), (x - k, y + h)], .004), a, .03)
    s.put(polygon([(x - k, y + h), (x, y), (x, y - r), (x - k, y - h)], .004), b, .03)
    s.put(polygon([(x + k, y + h), (x, y), (x, y - r), (x + k, y - h)], .004), c, .03)


def baski(t=1):
    """Boş kâğıt merdanelerin arasından desenli çıkar, sonra kutu olur."""
    s = Scene((-1.1, -1.1, 1.1, 1.1), gap=.02)
    # merdaneler ve kâğıt
    son = -.5 + 1.5 * min(1, t / .6)
    s.put(box(max(.02, son + 1.02), .07, (son - 1.02) / 2, .34, .01), 6, .03)
    for i in range(7):
        x = -.1 + i * .16
        if x + .07 < son: s.put(box(.13, .075, x + .02, .34, .01), (0, 1, 2)[i % 3], .02)
    for y, c in ((.63, 2), (.05, 9)): s.put(circle(.25, -.32, y), c, .14); s.put(circle(.07, -.32, y), 5, .04)
    s.put(circle(.12, -.5, .95), 0, .07); s.put(circle(.12, -.14, .95), 1, .07)
    # kutu
    if t > .7: kup(s, .32, -.55, .5 * min(1, (t - .6) / .3), 1, 0, 2)
    return s


save(hero("Kâğıdın yolculuğu", "Göktaş Matbaa için 3 boyutlu site. Boş kâğıt siz kaydırdıkça basılır, kesilir ve kutu olur.", baski, "Three.js ile, hazır 3B model olmadan", frames=8), "hero", (860, 300), (440, 520),
     "Kâğıdın yolculuğu. Göktaş Matbaa için 3 boyutlu site. Noktalardan bir çizim: boş kâğıt merdanelerin arasından renkli çıkıyor, altında renkli bir kutu duruyor.")
save(architecture({"h": ("browser", "Sayfa", "index.html", 0, 0), "m": ("gear", "Yolculuk", "main.js", 1, 0), "s": ("house", "Sahne", "sahne.js", 2, 0),
                   "y": ("ruler", "Yumuşak geçiş", "yol.js", 1, 1), "d": ("brush", "Desen", "desen.js", 2, 1), "k": ("cube", "Kâğıt ve kutu", "kart.js", 3, 1), "w": ("chat", "WhatsApp", "teklif formu", 0, 1)},
                  [("h", "m"), ("m", "s"), ("y", "m"), ("d", "k"), ("k", "s"), ("m", "w")]), "mimari", (860, 330), (440, 560),
     "index.html bölümleri taşır. main.js kaydırmayı yolculuktaki yere çevirir ve sahne.js ile kurulan odaları oynatır. yol.js hareketleri yumuşatır. desen.js baskı desenini çizer, kart.js bunu kâğıda ve kutuya giydirir. Teklif formu WhatsApp'ta açılır.")
