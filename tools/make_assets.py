#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif (PIL), mirroring the dark solar UI."""
import math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(ROOT, exist_ok=True)
BG, CARD, YEL, TXT, MUT = (12,10,9), (41,37,36), (250,204,21), (254,252,232), (214,211,209)
PANELS = [("P01",492),("P02",481),("P03",468),("P04",455),("P05",390),("P06",310),
          ("P07",502),("P08",476),("P09",170),("P10",444),("P11",0),("P12",259)]

def font(sz, bold=False):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def frame(scale=1.0, sun=0.0):
    img = Image.new("RGB", (1200, 750), BG); d = ImageDraw.Draw(img)
    sx, sy = 1050 - int(120*sun), 90 - int(30*math.sin(sun*math.pi))
    d.ellipse([sx-46, sy-46, sx+46, sy+46], fill=YEL)
    for a in range(0, 360, 30):
        x1, y1 = sx+58*math.cos(math.radians(a)), sy+58*math.sin(math.radians(a))
        x2, y2 = sx+78*math.cos(math.radians(a)), sy+78*math.sin(math.radians(a))
        d.line([x1, y1, x2, y2], fill=YEL, width=5)
    d.text((48, 40), "ARA 1035 — Solar Energy Monitor", font=font(40, True), fill=TXT)
    d.text((48, 95), "Panel-by-panel generation, efficiency and alerts", font=font(22), fill=MUT)
    kpis = [("Generating now", f"{int(4447*scale)} W"), ("Efficiency", "67.38%"),
            ("Est. today", "24.47 kWh"), ("Health", "50/100")]
    for i, (lbl, val) in enumerate(kpis):
        x = 48 + i*282
        d.rounded_rectangle([x, 140, x+262, 240], 18, fill=CARD, outline=(120,90,10))
        d.text((x+20, 158), val, font=font(36, True), fill=(253,224,71))
        d.text((x+20, 205), lbl, font=font(18), fill=MUT)
    for i, (pid, w) in enumerate(PANELS):
        x, y = 48 + (i % 4)*282, 270 + (i // 4)*150
        bad = w == 0 or pid == "P09"
        d.rounded_rectangle([x, y, x+262, y+130], 14, fill=(15,23,42),
                            outline=(248,113,113) if bad else (51,65,85), width=2)
        for gx in range(x+44, x+262, 44): d.line([gx, y+4, gx, y+126], fill=(30,58,95))
        for gy in range(y+33, y+130, 33): d.line([x+4, gy, x+258, gy], fill=(30,58,95))
        d.text((x+16, y+12), pid, font=font(20, True), fill=TXT)
        d.text((x+16, y+44), f"{int(w*scale)} W", font=font(32, True), fill=(254,240,138))
        d.text((x+16, y+90), f"{w/550*100:.1f}% efficiency", font=font(17), fill=MUT)
    return img

frame().save(os.path.join(ROOT, "print.png"))
frames = [frame(0.55 + 0.45*(i/11), i/11) for i in range(12)]
frames[0].save(os.path.join(ROOT, "demo.gif"), save_all=True, append_images=frames[1:],
               duration=180, loop=0)
print("assets written")
