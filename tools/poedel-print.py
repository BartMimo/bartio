"""Knipt de zeedieren en de ventielfoto's uit de productfoto. python3 tools/poedel-print.py ../data/poedel/productfoto.png public/poedel <tijdelijke map>"""
import sys, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
bron, uit, tmp = sys.argv[1:4]; im = Image.open(bron).convert("RGB"); K = 6
def webp(i, naam, q="90"): i.save(f"{tmp}/t.png"); subprocess.run(["cwebp", "-quiet", "-q", q, f"{tmp}/t.png", "-o", f"{uit}/{naam}.webp"], check=True)
V = lambda a, b, c, d: (400 + a / 3, 200 + b / 3, 400 + c / 3, 200 + d / 3); Z = lambda a, b, c, d: (120 + a / 4, 60 + b / 4, 120 + c / 4, 60 + d / 4)
dieren = dict(krab=V(30, 150, 120, 295), walvis=V(384, 318, 690, 586), schildpad=V(170, 360, 342, 572), inktvis=V(440, 652, 646, 802), zeepaard=V(812, 476, 976, 708), vis=Z(834, 712, 972, 848))
# Omtrek per dier, in de coordinaten van de uitvergroting; alles erbuiten valt weg
om = dict(krab=[(33, 155), (118, 155), (118, 295), (58, 292), (46, 235), (33, 205)], walvis=[(384, 318), (575, 318), (575, 400), (690, 460), (690, 586), (384, 586)], inktvis=[(440, 652), (646, 652), (646, 775), (608, 800), (560, 790), (480, 790), (440, 750)],
    zeepaard=[(848, 500), (970, 476), (976, 560), (925, 600), (922, 650), (900, 708), (812, 708), (812, 622), (846, 606), (850, 580)], schildpad=[(176, 388), (195, 366), (215, 378), (222, 408), (258, 396), (297, 420), (323, 462), (333, 505), (335, 552), (318, 568), (295, 560), (285, 540), (255, 528), (215, 502), (190, 487), (196, 460), (180, 430)])
for naam, v in dieren.items():
    v = tuple(round(x) for x in v); g = im.crop(v); g = g.resize((g.width * K, g.height * K), Image.LANCZOS).filter(ImageFilter.MedianFilter(7)); a = np.asarray(g).astype(float); r, gr, b = a[..., 0], a[..., 1], a[..., 2]
    lucht = (b > 165) & (b - r > 18) & (gr - r > 2) & (b >= gr - 4)
    m = Image.fromarray((lucht * 255).astype("uint8")); rand = Image.new("L", (m.width + 2, m.height + 2), 255); rand.paste(m, (1, 1)); ImageDraw.floodfill(rand, (0, 0), 128); alfa = (np.asarray(rand)[1:-1, 1:-1] != 128).astype("uint8") * 255
    if naam == "schildpad": alfa[:] = 255
    if naam in om: pm = Image.new("L", g.size, 0); ImageDraw.Draw(pm).polygon([(((400 + x / 3) - v[0]) * K, ((200 + y / 3) - v[1]) * K) for x, y in om[naam]], fill=255); alfa = np.minimum(alfa, np.asarray(pm))
    al = Image.fromarray(alfa).filter(ImageFilter.GaussianBlur(4)).point(lambda x: max(0, min(255, int((x - 150) * 5)))); g = g.filter(ImageFilter.UnsharpMask(5, 120, 2)); g.putalpha(al); webp(g, f"print/{naam}"); print(naam, g.size)
for i, (x, y) in enumerate([(148, 648), (447, 648), (757, 648)]): webp(im.crop((x - 128, y - 128, x + 128, y + 128)).resize((512, 512), Image.LANCZOS), f"ventiel-{i + 1}", "86")
f = im.crop((90, 0, 948, 505)); mk = Image.new("L", f.size, 0); ImageDraw.Draw(mk).rectangle((-60, 408, 346, 600), fill=255); ImageDraw.Draw(mk).polygon([(-60, 330), (40, 330), (322, 400), (322, 600), (-60, 600)], fill=255); f = Image.composite(Image.new("RGB", f.size, "white"), f, mk.filter(ImageFilter.GaussianBlur(9))); webp(f.resize((1716, 1010), Image.LANCZOS), "echt", "84")
