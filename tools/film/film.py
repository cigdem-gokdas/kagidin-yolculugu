"""Tanıtım filminin karelerini çizer: python3 tools/film/film.py yatay|dik <klasör> [ilk son | t t t --bak] [--kod]
Siteyi kendi sunucusunda açar, main.js'in döngüsü yerine film.js'i, --kod ile kod.js'i koyar. Playwright ve Chrome gerekir."""
import base64, functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parents[2]
bicim, klasor, *n = sys.argv[1:]
bak, film = "--bak" in n, "kod" if "--kod" in n else "film"; n = [float(x) for x in n if not x.startswith("--")]
W, H = (1920, 1080) if bicim == "yatay" else (1080, 1920)


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


sunucu = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sessiz, directory=KOK))
threading.Thread(target=sunucu.serve_forever, daemon=True).start()
adres = f"http://127.0.0.1:{sunucu.server_port}"
js = (KOK / "src/main.js").read_text("utf-8")
son = "  requestAnimationFrame(t => { once = t; dongu(t); kok.classList.add(\"hazir\"); });"
assert js.count(son) == 1
js = js.replace(son, f'  window.film = await (await import("/tools/film/{film}.js")).hazirla({{ yerlestir, s, ciz: () => cizer.render(sahne, kamera), kaynak: cizer.domElement }}); return;')
Path(klasor).mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--use-angle=metal"])
    g = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1.5, locale="tr-TR").new_page()
    g.on("pageerror", lambda e: print("HATA", e)); g.on("console", lambda m: print(m.text[:300]) if m.type == "error" else None)
    g.route("**/src/main.js", lambda r: r.fulfill(body=js, content_type="text/javascript"))
    g.goto(adres); g.wait_for_function("window.film", timeout=40000)
    kareler = [(f"{i:02d}", t) for i, t in enumerate(n)] if bak else [(f"{i:04d}", i / 30) for i in range(int(n[0]), int(n[1]))]
    for ad, t in kareler:
        d = g.evaluate("t => film(t).toDataURL('image/jpeg', .95)", t)
        Path(klasor, ad + ".jpg").write_bytes(base64.b64decode(d.split(",")[1]))
    b.close()
print("bitti", len(kareler))
