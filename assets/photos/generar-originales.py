#!/usr/bin/env python3
"""Genera las tres imágenes originales de Element UI (orbita, canon, noche).

Son obra de ELEMENT SYSTEMS, creadas por código: no hay fotografías de terceros.
Uso:  python3 assets/photos/generar-originales.py      (necesita numpy, opencv-python y Pillow)
Para usar tus propias fotos, sustituye los .webp con el mismo nombre y tamaño (ver PROMPTS.md).
"""
import os
import numpy as np
import cv2
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))


def save(img, name, size=None):
    img = np.clip(img, 0, 1)
    im = Image.fromarray((img * 255).astype('uint8'))
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), quality=82, method=6)


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def noise(h, w, scale, rng, octaves=4):
    """Ruido suave de varias octavas, valores 0..1."""
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        gh, gw = max(2, int(h / scale * 2 ** o)), max(2, int(w / scale * 2 ** o))
        g = rng.random((gh, gw)).astype(np.float32)
        out += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp
        amp *= 0.5
    return out / tot


# ---------------------------------------------------------------- órbita
def orbita(w, h, seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    top, bot = np.array([0.02, 0.05, 0.12]), np.array([0.06, 0.12, 0.26])
    t = (yy / h)[..., None]
    img = (top * (1 - t) + bot * t).astype(np.float32)
    # estrellas
    stars = (rng.random((h, w)) > 0.9985).astype(np.float32) * rng.random((h, w)).astype(np.float32)
    img += blur(stars, 0.7)[..., None] * 2.2
    # estelas: arcos concéntricos alrededor de un centro fuera de cuadro (exposición larga)
    layer = np.zeros((h, w, 3), np.float32)
    cx, cy = w * 0.62, h * 1.18
    cols = [np.array([1.0, 0.55, 0.18]), np.array([1.0, 0.78, 0.45]), np.array([0.55, 0.75, 1.0])]
    for i in range(46):
        r = h * (0.35 + 0.8 * rng.random() ** 1.3)
        a0 = np.pi * (1.02 + 0.5 * rng.random())
        span = np.pi * (0.08 + 0.35 * rng.random())
        col = cols[0] if i % 5 == 0 else (cols[1] if i % 3 == 0 else cols[2])
        k = 0.25 + 0.75 * rng.random()
        tmp = np.zeros((h, w), np.float32)
        n = 260
        for j in range(n):
            a = a0 + span * j / n
            fade = np.sin(np.pi * j / n) ** 1.5
            x, y = int(cx + r * np.cos(a)), int(cy + r * np.sin(a))
            if 0 <= x < w and 0 <= y < h:
                cv2.circle(tmp, (x, y), 1, float(fade), -1, cv2.LINE_AA)
        layer += (blur(tmp, 0.8) * 1.4 + blur(tmp, 6) * 1.2)[..., None] * col * k
    img += layer
    # horizonte mínimo
    hor = h * 0.9
    glow = np.exp(-((yy - hor) / (h * 0.05)) ** 2)[..., None] * np.array([0.9, 0.4, 0.15]) * 0.25
    img += glow
    img[yy > hor] *= 0.12
    return img


# ---------------------------------------------------------------- cañón
def canon(w, h, seed):
    """Estratos de arenisca que fluyen en curvas suaves, con luz rasante."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    s = max(w, h)
    u, v = xx / s, yy / s
    wa = (noise(h, w, s * 0.55, rng, 3) - 0.5) * 2
    wb = (noise(h, w, s * 0.30, rng, 3) - 0.5) * 2
    wu = u + 0.20 * wa
    wv = v + 0.16 * wb
    phase = wv * 7.0 + 0.55 * np.sin(wu * 6.0 + wb * 2.0) + 0.30 * np.sin(wu * 13.0 - wv * 3.0 + wa * 3.0)
    band = 0.5 + 0.5 * np.sin(phase * 2 * np.pi * 0.9)
    height = phase + 0.12 * wa
    gy, gx = np.gradient(blur(height.astype(np.float32), 1.5))
    light = np.clip(0.78 + (-gx * 1.0 - gy * 2.0) * 9, 0.45, 1.2)
    pal = np.array([[0.46, 0.17, 0.09], [0.70, 0.29, 0.15], [0.90, 0.50, 0.26], [0.99, 0.78, 0.53]])
    idx = np.clip(band * 3, 0, 2.999)
    i0 = idx.astype(int)
    f = (idx - i0)[..., None]
    col = pal[i0] * (1 - f) + pal[i0 + 1] * f
    img = col * light[..., None]
    img *= 0.94 + 0.06 * noise(h, w, 2, rng, 2)[..., None]
    vign = 1 - 0.45 * ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2)
    return img * vign[..., None]


# ---------------------------------------------------------------- noche
def ridge_profile(w, rng, scale):
    """Perfil de cumbres afiladas (ruido 'ridged' de una dimensión), valores 0..1."""
    p = np.zeros(w, np.float32)
    amp = 1.0
    tot = 0.0
    for o in range(6):
        n = max(3, int(w / scale * 2 ** o))
        g = rng.random(n + 2).astype(np.float32)
        x = np.interp(np.arange(w), np.linspace(0, w - 1, n + 2), g)
        p += amp * (1 - np.abs(2 * x - 1))
        tot += amp
        amp *= 0.5
    return p / tot


def noche(w, h, seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    top, bot = np.array([0.01, 0.015, 0.04]), np.array([0.05, 0.09, 0.18])
    img = (top * (1 - v[..., None]) + bot * v[..., None]).astype(np.float32)
    stars = (rng.random((h, w)) > 0.9992).astype(np.float32) * (0.4 + rng.random((h, w)).astype(np.float32))
    img += blur(stars, 0.9)[..., None] * 2.5 * (1 - v[..., None] * 0.6)
    # aurora: cortinas verticales suaves en la franja media; arriba queda oscuro para el titular
    wob = noise(1, w, w * 0.35, rng, 3)[0]
    ymid = (h * (0.42 + 0.07 * np.sin(u[0] * 4.0 + 1.0) + 0.16 * (wob - 0.5))).astype(np.float32)
    d = (yy - ymid[None, :]) / (h * 0.15)
    rays = 0.88 + 0.12 * np.sin(xx * 0.03 + noise(1, w, w * 0.25, rng, 3)[0][None, :] * 7)
    curt = np.exp(-np.maximum(d, 0) ** 2 * 0.8) * np.exp(-np.maximum(-d, 0) ** 2 * 4) * rays ** 2
    curt = blur(curt.astype(np.float32), 7)
    mix = np.clip((yy - ymid[None, :]) / (h * 0.3), 0, 1)[..., None]
    aur = np.array([0.15, 0.95, 0.62]) * (1 - mix) + np.array([0.90, 0.30, 0.60]) * mix
    img += curt[..., None] * aur * 0.62
    # montañas nevadas en tres planos con cumbres afiladas
    for k, (base, amp, lit) in enumerate([(0.90, 0.30, 0.55), (0.96, 0.24, 0.30), (1.03, 0.18, 0.12)]):
        prof = ridge_profile(w, rng, w * (0.30 - 0.07 * k))
        ridge = ((base - amp * prof) * h).astype(np.float32)
        mask = blur((yy > ridge[None, :]).astype(np.float32), 1.0)
        depth = np.clip((yy - ridge[None, :]) / (h * 0.22), 0, 1)
        slope = np.gradient(blur(prof.reshape(1, -1), 2.0)[0])
        side = np.clip(0.5 + slope * 60, 0.15, 1.0)[None, :]
        snow = (1 - depth) ** 3.0 * side
        body = np.array([0.03, 0.045, 0.09]) * (1.0 - 0.5 * depth[..., None]) if False else np.array([0.03, 0.045, 0.09]) + np.array([0.55, 0.72, 0.90]) * snow[..., None] * lit
        body += curt[..., None] * aur * 0.08 * (1 - depth)[..., None]
        img = img * (1 - mask[..., None]) + body * mask[..., None]
    return img


if __name__ == '__main__':
    save(orbita(960, 720, 11), 'orbita')
    save(orbita(480, 480, 12), 'orbita-sq')
    save(canon(960, 720, 21), 'canon')
    save(canon(480, 480, 22), 'canon-sq')
    save(canon(900, 1200, 23), 'canon-v')
    save(noche(2000, 1125, 31), 'noche')
    print('listo')
