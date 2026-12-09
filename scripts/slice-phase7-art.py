"""Slice the Phase 7 generated contact sheets into individual prop sources.

The source sheets are kept beside the output sprites so this pass can be rerun.
"""
from pathlib import Path
import numpy as np
from PIL import Image
import cv2

ROOT = Path(__file__).resolve().parents[1]
SHEETS = ROOT / "public/world/sources/painted-props/sheets"
OUT = ROOT / "public/world/sources/painted-props"

BUILDINGS = ["elder-house", "shop-cottage", "flower-cottage", "shop-awning"]
PROPS = [
    "well", "notice-board", "lantern-post", "lantern-curve",
    "fence-rail", "fence-woven", "fence-straight", "fence-corner",
    "crate", "crate-stack", "barrel", "flower-planter",
    "flower-barrel", "bridge", None, "stone-edging",
]
PLANTS = [
    "grass-tuft", "grass-tall", "grass-yellow-flowers", "clover",
    "daisies-small", "daisies-large", "bluebell-patch", "meadow-flowers",
    "fern", "mushrooms", "reeds", "cattails",
]
FENCES = {"fence-rail", "fence-woven", "fence-straight", "fence-corner"}


def split_grid(sheet, names, cols, rows, remove_white=False, inset=5):
    im = Image.open(SHEETS / sheet).convert("RGBA")
    w, h = im.size
    for i, name in enumerate(names):
        col, row = i % cols, i // cols
        x0, x1 = round(col * w / cols), round((col + 1) * w / cols)
        y0, y1 = round(row * h / rows), round((row + 1) * h / rows)
        if name not in FENCES:
            x0 += inset; x1 -= inset
        else:
            # Clip the sheet's printed divider frame while preserving nearly all of
            # the brown rails; their ends remain flush when the 150px sprites tile.
            x0 += 5; x1 -= 5; y0 += 5; y1 -= 5
        if name not in FENCES:
            y0 += inset; y1 -= inset
        if name is None:
            continue
        tile = np.array(im.crop((x0, y0, x1, y1)))
        alpha = tile[..., 3]
        alpha[alpha < 24] = 0
        if remove_white:
            # Flood-fill only neutral, near-white paper connected to a cell edge.
            rgb = tile[..., :3].astype(np.int16)
            neutral_paper = (rgb.min(2) > 205) & ((rgb.max(2) - rgb.min(2)) < 70)
            # Treat the sheet's neutral-grey cell borders as background too, so they
            # cannot wall off white paper from the flood-fill seed at the crop edge.
            grey = rgb.max(2) - rgb.min(2) < 13
            mid = (rgb.mean(2) > 45) & (rgb.mean(2) < 150)
            grid = grey & mid
            paper = neutral_paper | grid
            seen = np.zeros(paper.shape, bool)
            stack = [(y, x) for y in range(paper.shape[0]) for x in (0, paper.shape[1]-1) if paper[y, x]]
            stack += [(y, x) for x in range(paper.shape[1]) for y in (0, paper.shape[0]-1) if paper[y, x]]
            while stack:
                yy, xx = stack.pop()
                if seen[yy, xx] or not paper[yy, xx]:
                    continue
                seen[yy, xx] = True
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny, nx = yy + dy, xx + dx
                    if 0 <= ny < paper.shape[0] and 0 <= nx < paper.shape[1] and not seen[ny, nx] and paper[ny, nx]:
                        stack.append((ny, nx))
            alpha[seen] = 0
            alpha[neutral_paper] = 0
            alpha[grid] = 0
        tile[..., 3] = alpha
        tile = Image.fromarray(tile)
        if name in FENCES:
            # The runtime derives width from the texture aspect ratio. At the 80px
            # manifest height this yields a 150px segment, so fence runs meet cleanly.
            if name != "fence-corner":
                tile_array = np.array(tile)
                rgb = tile_array[..., :3].astype(np.int16)
                wood = ((rgb[..., 0] > 105) & (rgb[..., 1] > 38)
                        & (rgb[..., 0] > rgb[..., 1] * 1.25)
                        & (rgb[..., 0] > rgb[..., 2] * 1.45)).astype(np.uint8)
                vertical = cv2.morphologyEx(wood, cv2.MORPH_OPEN,
                                             np.ones((max(19, tile.height // 9), 1), np.uint8))
                profile = vertical.sum(0)
                split = tile.width // 2
                left = int(np.argmax(profile[:split]))
                right = split + int(np.argmax(profile[split:]))
                # Crop through the end-post centers: neighboring half-posts overlap
                # exactly at 150px anchor spacing instead of leaving a rail gap.
                tile = tile.crop((left, 0, right + 1, tile.height))
            bbox = tile.getchannel("A").getbbox()
            tile = tile.crop(bbox)
            target = Image.new("RGBA", (900, 480), (0, 0, 0, 0))
            # Slightly widen to the requested standard 150px run length at an 80px
            # manifest height; end rails reach the canvas edge for gap-free tiling.
            art = tile.resize((900, 440), Image.Resampling.LANCZOS)
            target.alpha_composite(art, (0, 480-art.height-12))
            tile = target
        else:
            tile = trim_and_pad(tile)
        tile.save(OUT / f"{name}.png", optimize=True)


def trim_and_pad(tile, pad=10):
    a = np.array(tile.getchannel("A"))
    a[a < 24] = 0
    # Clear isolated contact-sheet residue but preserve fine leaves and flowers.
    count, labels, stats, _ = cv2.connectedComponentsWithStats((a > 32).astype(np.uint8), connectivity=8)
    if count > 2:
        largest = max(stats[1:, cv2.CC_STAT_AREA])
        for idx in range(1, count):
            if stats[idx, cv2.CC_STAT_AREA] < largest * 0.002:
                a[labels == idx] = 0
    tile.putalpha(Image.fromarray(a))
    bbox = tile.getchannel("A").getbbox()
    if not bbox:
        return tile
    crop = tile.crop(bbox)
    canvas = Image.new("RGBA", (crop.width + 2*pad, crop.height + 2*pad), (0,0,0,0))
    canvas.alpha_composite(crop, (pad, pad))
    return canvas


def position_lantern(name, target, light=(0.78, 0.36)):
    """Place source art so the illuminated glass hits the runtime's light coordinate."""
    import json
    path = OUT / f"{name}.png"
    source = Image.open(path).convert("RGBA")
    bbox = source.getchannel("A").getbbox()
    source = source.crop(bbox)
    rgb = np.array(source.convert("RGB"))
    # Find the bright glass inside the lantern head, away from the warm timber highlights.
    glow = ((rgb[..., 0] > 205) & (rgb[..., 1] > 125) & (rgb[..., 2] < 100)).astype(np.uint8)
    count, labels, stats, centers = cv2.connectedComponentsWithStats(glow, connectivity=8)
    candidates = [i for i in range(1, count)
                  if source.width * .60 < centers[i][0] < source.width * .98
                  and source.height * .27 < centers[i][1] < source.height * .68
                  and stats[i, cv2.CC_STAT_AREA] >= 4]
    if candidates:
        bulb_x, bulb_y = centers[max(candidates, key=lambda i: stats[i, cv2.CC_STAT_AREA])]
    else:
        bulb_x, bulb_y = source.width * .82, source.height * .43
    alpha = np.array(source.getchannel("A"))
    ys, xs = np.nonzero(alpha > 100)
    bottom = ys.max()
    base_x = float(np.median(xs[ys >= bottom - 4]))
    base_y = float(bottom)
    scale = 2.0
    pad = 12
    W = round((pad + bulb_x * scale) / light[0])
    H = round((pad + bulb_y * scale) / light[1])
    source = source.resize((round(source.width * scale), round(source.height * scale)), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (W, H), (0,0,0,0))
    canvas.alpha_composite(source, (pad, pad))
    canvas.save(path, optimize=True)
    manifest_path = ROOT / "public/world/sources/manifest-painted.json"
    manifest = json.loads(manifest_path.read_text())
    manifest["props"][name]["anchor"] = [round((pad + base_x * scale) / W, 4), round((pad + base_y * scale) / H, 4)]
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")


split_grid("phase-7-buildings.png", BUILDINGS, 2, 2, inset=8)
# Preserve the broad, shallow silhouette of the original shop awning while retaining
# the newly drawn support posts and canopy details.
awning_path = OUT / "shop-awning.png"
awning = Image.open(awning_path).convert("RGBA")
awning = awning.resize((round(awning.width * 1.42), awning.height), Image.Resampling.LANCZOS)
awning.save(awning_path, optimize=True)
split_grid("phase-7-village-props.png", PROPS, 4, 4, remove_white=True, inset=5)
split_grid("phase-7-bushes.png", ["bush-small", "bush-medium", "bush-large", "bush-flowering"], 2, 2, inset=8)
split_grid("phase-7-small-plants.png", PLANTS, 4, 3, inset=5)
position_lantern("lantern-post", (315, 450), light=(0.80, 0.355))
position_lantern("lantern-curve", (272, 450))
print("Sliced Phase 7 prop art into individual transparent sources")
