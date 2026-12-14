"""Builds public/turn/mask.webp: where the liquid is in each of the 96 turntable frames (8 x 12 atlas).
The bottle outline was measured by eye on every 8th frame and is interpolated in between.
Run from the site folder: python tools/mask.py"""
from PIL import Image, ImageDraw, ImageFilter

# per key frame (0, 8, ... 88), in 1080x1920 frame pixels:
# (left, right) outline at y = 950 1050 1150 1250 1320, then the liquid surface's two ends
KEYS = [
 (335,775, 295,810, 290,818, 310,795, 360,745, 390,720),
 (317,777, 295,809, 292,815, 312,792, 362,739, 387,715),
 (344,742, 325,770, 324,776, 341,752, 394,704, 394,694),
 (375,708, 352,738, 348,746, 365,730, 405,685, 410,670),
 (382,717, 345,742, 339,752, 355,737, 402,687, 412,697),
 (344,734, 316,779, 310,786, 329,764, 379,714, 376,694),
 (330,775, 295,808, 288,815, 308,792, 360,742, 380,715),
 (327,782, 290,817, 282,822, 302,799, 355,747, 382,722),
 (334,749, 301,794, 296,806, 314,784, 364,724, 384,709),
 (365,730, 335,763, 328,773, 342,752, 385,695, 395,685),
 (377,715, 339,745, 332,752, 349,735, 392,682, 417,702),
 (329,734, 304,789, 297,806, 316,782, 369,719, 392,694),
]
BOX = (260, 880, 840, 1390)   # part of the frame the atlas cells cover
CELL = (193, 170)

def at(frame):
    """Catmull-Rom between the key frames, wrapping around the turn."""
    i, t = divmod(frame / 8, 1); i = int(i)
    p0, p1, p2, p3 = (KEYS[(i + d) % 12] for d in (-1, 0, 1, 2))
    return [0.5 * (2*b + (c - a)*t + (2*a - 5*b + 4*c - d)*t*t + (3*b - a - 3*c + d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3)]

def mask(frame):
    v = at(frame); side = [(v[j], v[j + 1]) for j in range(0, 10, 2)]; ml, mr = v[10], v[11]
    ys = (950, 1050, 1150, 1250, 1320); inset = 9
    surface = [(ml - 4, 904), (ml + 40, 897), ((ml + mr) / 2, 893), (mr - 40, 897), (mr + 4, 904)]
    right = [(r - inset, y) for (l, r), y in zip(side, ys)]
    left = [(l + inset, y) for (l, r), y in zip(side, ys)][::-1]
    l, r = side[-1]
    body = surface + right + [(r - 34, 1343), ((l + r) / 2, 1352), (l + 34, 1343)] + left
    m = Image.new("L", (BOX[2] - BOX[0], BOX[3] - BOX[1]), 0)
    d = ImageDraw.Draw(m)
    at_box = lambda pts: [(x - BOX[0], y - BOX[1]) for x, y in pts]
    # the thick glass base only picks up part of the colour
    d.polygon(at_box([(l + 18, 1322), (r - 18, 1322), (r - 48, 1372), (l + 48, 1372)]), fill=150)
    d.polygon(at_box(body), fill=255)
    return m.filter(ImageFilter.GaussianBlur(4))

if __name__ == "__main__":
    atlas = Image.new("L", (CELL[0] * 8, CELL[1] * 12), 0)
    for f in range(96):
        atlas.paste(mask(f).resize(CELL, Image.Resampling.LANCZOS), (f % 8 * CELL[0], f // 8 * CELL[1]))
    atlas.save("public/turn/mask.webp", quality=85, method=6)
    assert at(0) == list(map(float, KEYS[0])) and at(96) == at(0)
    print("mask.webp", atlas.size)
