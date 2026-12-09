"""Cartoon pass for EMBERWICK world art.

Turns the soft painterly props/tiles into flat, cel-shaded, bold-outlined cartoon art:
  1. upscale small sources so they are not stretched in game (target = 1.6x display height)
  2. flatten painterly texture with edge-preserving smoothing
  3. reduce to a small palette per image (k-means) and blend toward it -> flat colour areas
  4. cel-shade: quantise lightness into 4 bands, lift saturation
  5. dark inner ink lines on strong colour edges
  6. thick dark outline around the silhouette (constant on-screen width)

Originals are kept in public/world/sources/painted-props and painted-tiles; this script always
reads from there, so it can be re-run safely.
"""
import json, os, shutil, sys, glob
import numpy as np, cv2
from PIL import Image

ROOT = 'public/world'
SRC_PROPS = f'{ROOT}/sources/painted-props'
SRC_TILES = f'{ROOT}/sources/painted-tiles'
SUBSTITUTE = {}
CUT_PROPS = set()
# Phase 6 sources are already authored as flat, outlined cartoon art. Keep the shared
# padding/alpha cleanup/outline pipeline, but skip the palette, blur and recolor pass.
SKIP_TOON = {
    'oak-medium', 'oak-large', 'pine-medium', 'pine-large', 'tree-apple', 'tree-fruit', 'tree-blossom', 'tree-willow',
    'windmill-house', 'windmill-blades',
    # Phase 7 clean-cartoon architecture, props and vegetation; preserve authored colours.
    'elder-house', 'shop-cottage', 'flower-cottage', 'shop-awning',
    'well', 'notice-board', 'lantern-post', 'lantern-curve',
    'fence-rail', 'fence-woven', 'fence-straight', 'fence-corner',
    'crate', 'crate-stack', 'barrel', 'flower-planter', 'flower-barrel', 'bridge', 'stone-edging',
    'bush-small', 'bush-medium', 'bush-large', 'bush-flowering',
    'grass-tuft', 'grass-tall', 'grass-yellow-flowers', 'clover', 'daisies-small', 'daisies-large',
    'bluebell-patch', 'meadow-flowers', 'fern', 'mushrooms', 'reeds', 'cattails',
}
INK = np.array([43, 33, 24], np.float32)  # warm dark brown outline
THIN_OUTLINE_PROPS = {
    'bush-small', 'bush-medium', 'bush-large', 'bush-flowering',
    'grass-tuft', 'grass-tall', 'grass-yellow-flowers', 'clover',
    'daisies-small', 'daisies-large', 'bluebell-patch', 'meadow-flowers',
    'fern', 'mushrooms', 'reeds', 'cattails',
}

def backup(src_dir, dst_dir, pattern):
    os.makedirs(dst_dir, exist_ok=True)
    for p in glob.glob(f'{src_dir}/{pattern}'):
        d = f'{dst_dir}/{os.path.basename(p)}'
        if not os.path.exists(d):
            shutil.copy2(p, d)

def kmeans_flatten(rgb, mask, k):
    pts = rgb[mask].reshape(-1, 3).astype(np.float32)
    if len(pts) < k * 4:
        return rgb
    sample = pts[np.random.default_rng(1).choice(len(pts), min(len(pts), 40000), replace=False)]
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    _, _, centers = cv2.kmeans(sample, k, None, crit, 2, cv2.KMEANS_PP_CENTERS)
    flat = rgb.reshape(-1, 3).astype(np.float32)
    d = ((flat[:, None, :] - centers[None, :, :]) ** 2).sum(-1)
    q = centers[d.argmin(1)].reshape(rgb.shape)
    return q

def toon_rgb(rgb, mask, k=14, sat=1.28, bands=4, blend=.72, line_strength=.55, smooth=9, line_lo=60):
    rgb = rgb.astype(np.uint8)
    # 1. flatten brush texture but keep shapes
    sm = cv2.bilateralFilter(rgb, smooth, 60, 9)
    sm = cv2.bilateralFilter(sm, smooth, 50, 7)
    # 2. palette reduction
    q = kmeans_flatten(sm, mask, k)
    base = sm.astype(np.float32) * (1 - blend) + q * blend
    # 3. cel shade in HSV
    hsv = cv2.cvtColor(np.clip(base, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    v = hsv[..., 2] / 255.0
    vq = (np.floor(v * bands) + 0.5) / bands
    v2 = v * 0.35 + vq * 0.65
    v2 = np.clip(v2 * 1.06 + 0.03, 0, 1)
    hsv[..., 2] = v2 * 255
    hsv[..., 1] = np.clip(hsv[..., 1] * sat + 6, 0, 255)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
    # 4. ink lines on strong colour edges of the flattened image
    lab = cv2.cvtColor(np.clip(q, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
    gx = cv2.Sobel(lab[..., 0], cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(lab[..., 0], cv2.CV_32F, 0, 1, ksize=3)
    mag = np.sqrt(gx * gx + gy * gy)
    edge = np.clip((mag - line_lo) / 130, 0, 1) * line_strength
    # ignore isolated specks: keep only line pixels that belong to a longer stroke
    keep = cv2.morphologyEx((edge > .08).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    edge = edge * keep
    edge = cv2.GaussianBlur(edge, (3, 3), 0)
    out = out * (1 - edge[..., None]) + INK * edge[..., None]
    return np.clip(out, 0, 255)

def outline(img, px):
    """img: RGBA float. Adds a solid ink outline `px` wide behind the sprite."""
    a = img[..., 3]
    # outline only the solid art, not the soft baked ground shadow
    solid = (a > 185).astype(np.uint8)
    r = max(1, int(round(px)))
    kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    grown = cv2.dilate(solid, kern).astype(np.float32)
    grown = cv2.GaussianBlur(grown, (3, 3), 0)
    alpha = a / 255.0
    out = np.zeros_like(img)
    out[..., :3] = img[..., :3] * alpha[..., None] + INK * (1 - alpha[..., None])
    out[..., 3] = np.maximum(a, grown * 255)
    return out

def process_prop(name, src, height, out_path):
    im = Image.open(src).convert('RGBA')
    if name in SUBSTITUTE:
        # source was cropped too hard to rescue; use a mirrored sibling instead
        im = round_cut_edges(Image.open(src.replace(name, SUBSTITUTE[name])).convert('RGBA')).transpose(Image.FLIP_LEFT_RIGHT)
    elif name in CUT_PROPS:
        im = round_cut_edges(im)
    target_h = int(min(720, max(im.height, height * 1.6)))
    if target_h > im.height:
        im = im.resize((round(im.width * target_h / im.height), target_h), Image.LANCZOS)
    pad = need_pad(im, height, name)
    canvas = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2))
    canvas.paste(im, (pad, pad))
    arr = np.array(canvas).astype(np.float32)
    # drop stray fragments from neighbouring atlas cells
    n, lab, stats, _ = cv2.connectedComponentsWithStats((arr[..., 3] > 40).astype(np.uint8), connectivity=8)
    if n > 2:
        biggest = stats[1:, cv2.CC_STAT_AREA].max()
        for i in range(1, n):
            if stats[i, cv2.CC_STAT_AREA] < biggest * 0.06:
                arr[lab == i] = 0
    mask = arr[..., 3] > 40
    # small grass/flowers: fewer colours, smaller blur so details survive
    small = height < 60
    big = height >= 200
    arr[arr[..., 3] < 24] = 0
    if name not in SKIP_TOON:
        rgb = toon_rgb(arr[..., :3], mask, k=10 if small else 16, smooth=7 if small else (15 if big else 11), blend=.65 if small else .74, line_lo=60 if small else (105 if big else 80), line_strength=.55 if not big else .45)
        arr[..., :3] = rgb
    # Phase 8: halve only the plant/bush silhouette halo. Keep the authored inner
    # ink and leave architecture, trees and fences at the established weight.
    disp_px = ((2.0 if small else 2.8) * 0.5) if name in THIN_OUTLINE_PROPS else (2.0 if small else 2.8)
    px = disp_px * canvas.height / max(1, height)
    arr = outline(arr, px)
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(out_path, optimize=True)
    return canvas.size, pad

def round_cut_edges(im):
    """Some generated sources were cropped by their atlas cell, leaving canopies with dead-straight
    edges that read as boxes once outlined. Replace each straight cut with a row of leafy bumps."""
    arr = np.array(im).astype(np.float32)
    a = arr[..., 3] > 128
    ys, xs = np.nonzero(a)
    if not len(xs):
        return im
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    h, w = y1 - y0 + 1, x1 - x0 + 1
    keep = np.ones(a.shape, np.float32)
    rng = np.random.default_rng(len(xs))
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    def bumps(side):
        if side in ('top',):
            run = a[y0, x0:x1 + 1]; length = w
        elif side == 'left':
            run = a[y0:y1 + 1, x0]; length = h
        else:
            run = a[y0:y1 + 1, x1]; length = h
        if run.mean() < 0.15:
            return
        idx = np.nonzero(run)[0]
        lo, hi = idx.min() - 6, idx.max() + 6
        depth = max(12, int(0.17 * min(h, w)))
        r = depth * .62
        band = np.zeros(a.shape, bool); allowed = np.zeros(a.shape, bool)
        t = lo
        while t <= hi:
            rr = r * rng.uniform(.8, 1.15)
            if side == 'top':
                cx, cy = x0 + t, y0 + depth * rng.uniform(.72, 1.0)
            elif side == 'left':
                cx, cy = x0 + depth * rng.uniform(.72, 1.0), y0 + t
            else:
                cx, cy = x1 - depth * rng.uniform(.72, 1.0), y0 + t
            allowed |= (xx - cx) ** 2 + (yy - cy) ** 2 <= rr * rr
            t += rr * 1.5
        if side == 'top':
            band[y0:y0 + depth + 1, max(0, x0 + lo):x0 + hi + 1] = True
        elif side == 'left':
            band[max(0, y0 + lo):y0 + hi + 1, x0:x0 + depth + 1] = True
        else:
            band[max(0, y0 + lo):y0 + hi + 1, x1 - depth:x1 + 1] = True
        keep[band & ~allowed] = 0  # band spans only the outer `depth` px, deeper canopy is untouched
    for side in ('top', 'left', 'right'):
        bumps(side)
    keep = cv2.GaussianBlur(keep, (3, 3), 0)
    arr[..., 3] *= keep
    return Image.fromarray(arr.astype(np.uint8))

def need_pad(im, height, name):
    """Extra transparent margin only where the outline would not fit inside the image."""
    a = np.array(im)[..., 3] > 40
    ys, xs = np.nonzero(a)
    if not len(xs):
        return 0
    margin = min(xs.min(), ys.min(), im.width - 1 - xs.max(), im.height - 1 - ys.max())
    disp_px = ((2.0 if height < 60 else 2.8) * 0.5) if name in THIN_OUTLINE_PROPS else (2.0 if height < 60 else 2.8)
    r = int(round(disp_px * im.height / max(1, height))) + 2
    return max(0, r - margin)

def process_tile(src, out_path, sat=1.25, bands=5):
    im = np.array(Image.open(src).convert('RGB')).astype(np.float32)
    mask = np.ones(im.shape[:2], bool)
    # wrap-pad so filters stay seamless
    p = 24
    big = np.pad(im, ((p, p), (p, p), (0, 0)), mode='wrap')
    big_mask = np.ones(big.shape[:2], bool)
    rgb = toon_rgb(big, big_mask, k=12, sat=sat, bands=bands, blend=.6, line_strength=.25, smooth=9)
    rgb = rgb[p:-p, p:-p]
    Image.fromarray(rgb.astype(np.uint8)).save(out_path, optimize=True)

def main():
    backup(f'{ROOT}/props', SRC_PROPS, '*.png')
    backup(f'{ROOT}/tiles', SRC_TILES, '*.png')
    manifest_path = f'{ROOT}/manifest.json'
    original = f'{ROOT}/sources/manifest-painted.json'
    if not os.path.exists(original):
        shutil.copy2(manifest_path, original)
    manifest = json.load(open(original))
    props = manifest['props']
    pads = {}
    for src in sorted(glob.glob(f'{SRC_PROPS}/*.png')):
        name = os.path.basename(src)[:-4]
        h = props.get(name, {}).get('height', 80)
        size, pad = process_prop(name, src, h, f'{ROOT}/props/{name}.png')
        pads[name] = (pad, size)
        print('prop', name, 'pad', pad)
    # where padding was needed, keep the art's on-screen size and foot position
    for name, d in props.items():
        if name not in pads or pads[name][0] == 0:
            continue
        pad, (w, h) = pads[name]
        inner_w, inner_h = w - 2 * pad, h - 2 * pad
        ax, ay = d.get('anchor', [0.5, 0.94])
        d['anchor'] = [round((ax * inner_w + pad) / w, 4), round((ay * inner_h + pad) / h, 4)]
        d['height'] = round(d['height'] * h / inner_h)
    json.dump(manifest, open(manifest_path, 'w'), indent=2)
    # ground tiles are generated by scripts/make-ground-tiles.py instead
    backup(f'{ROOT}/decals', f'{ROOT}/sources/painted-decals', '*.png')
    for src in sorted(glob.glob(f'{ROOT}/sources/painted-decals/*.png')):
        name = os.path.basename(src)
        arr = np.array(Image.open(src).convert('RGBA')).astype(np.float32)
        arr[..., :3] = toon_rgb(arr[..., :3], arr[..., 3] > 40, k=8, smooth=7, blend=.7, line_strength=.4)
        Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(f'{ROOT}/decals/{name}', optimize=True)
        print('decal', name)

if __name__ == '__main__':
    main()
