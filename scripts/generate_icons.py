from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(r"D:\pocket_photo_album\public\icons")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def lerp_color(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def draw_heart(draw: ImageDraw.ImageDraw, cx: float, cy: float, size: float, fill, outline=None, width=2):
    # Parametric heart curve scaled cleanly
    import math
    points = []
    steps = 120
    for i in range(steps):
        t = (2 * math.pi * i) / steps
        x = 16 * (math.sin(t) ** 3)
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        points.append((cx + x * size / 18.0, cy + y * size / 18.0))
    draw.polygon(points, fill=fill)
    if outline:
        draw.line(points + [points[0]], fill=outline, width=width, joint="curve")


def render_icon(canvas_size: int, maskable: bool = False, rounded_corners: bool = False) -> Image.Image:
    # Supersample 2x for crisp anti-aliased edges
    ss = 2
    s = canvas_size * ss
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Background linen pink base (#DFC1BF -> subtle warm gradient to #D5B2AF)
    bg = Image.new("RGBA", (s, s), (223, 193, 191, 255))
    bg_draw = ImageDraw.Draw(bg)
    top_rgb = (232, 207, 204)
    bot_rgb = (212, 176, 173)
    for y in range(s):
        c = lerp_color(top_rgb, bot_rgb, y / max(1, s - 1))
        bg_draw.line([(0, y), (s, y)], fill=(*c, 255))

    # Subtle woven linen texture
    step = max(6, int(s * 0.018))
    for x in range(0, s, step):
        bg_draw.line([(x, 0), (x, s)], fill=(255, 250, 245, 16), width=max(1, ss))
    for y in range(0, s, step):
        bg_draw.line([(0, y), (s, y)], fill=(140, 100, 98, 12), width=max(1, ss))

    if rounded_corners:
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.2), fill=255)
        img.paste(bg, (0, 0), mask)
    else:
        img.paste(bg, (0, 0))

    draw = ImageDraw.Draw(img)

    # For maskable icons, keep main motif comfortably inside the central 72% safe zone
    pad_ratio = 0.16 if maskable else 0.09
    book_left = int(s * (pad_ratio + 0.02))
    book_top = int(s * (pad_ratio + 0.03))
    book_right = int(s * (1.0 - pad_ratio))
    book_bottom = int(s * (1.0 - pad_ratio))

    # Spine/ribbon on left (ivory satin ribbon #F7EFE5)
    ribbon_w = int((book_right - book_left) * 0.11)
    ribbon_x = int(book_left + (book_right - book_left) * 0.08)
    ribbon_top = 0 if not rounded_corners else int(s * 0.01)
    ribbon_bot = s if not rounded_corners else int(s * 0.99)
    draw.rectangle([ribbon_x + ss * 2, ribbon_top, ribbon_x + ribbon_w + ss * 2, ribbon_bot], fill=(130, 95, 92, 34))
    draw.rectangle([ribbon_x, ribbon_top, ribbon_x + ribbon_w, ribbon_bot], fill=(247, 239, 229, 255))
    draw.rectangle([ribbon_x + int(ribbon_w * 0.35), ribbon_top, ribbon_x + int(ribbon_w * 0.6), ribbon_bot], fill=(255, 253, 249, 170))
    draw.line([(ribbon_x, ribbon_top), (ribbon_x, ribbon_bot)], fill=(214, 198, 182, 255), width=max(1, ss))
    draw.line([(ribbon_x + ribbon_w, ribbon_top), (ribbon_x + ribbon_w, ribbon_bot)], fill=(214, 198, 182, 255), width=max(1, ss))

    # Outer subtle debossed border
    if not maskable:
        m = int(s * 0.065)
        draw.rounded_rectangle([m, m, s - m, s - m], radius=int(s * 0.06), outline=(185, 145, 143, 140), width=max(2, int(s * 0.008)))

    # Center cream label plaque (#FCF8F0) with scalloped-style soft shadow
    label_l = int(s * (0.29 if not maskable else 0.31))
    label_t = int(s * (0.23 if not maskable else 0.25))
    label_r = int(s * (0.86 if not maskable else 0.80))
    label_b = int(s * (0.77 if not maskable else 0.75))
    rad = int(s * 0.075)

    # Recessed well border + soft shadow
    draw.rounded_rectangle(
        [label_l + ss * 3, label_t + ss * 4, label_r + ss * 3, label_b + ss * 4],
        radius=rad,
        fill=(145, 108, 104, 52),
    )
    draw.rounded_rectangle(
        [label_l, label_t, label_r, label_b],
        radius=rad,
        fill=(252, 248, 240, 255),
        outline=(232, 217, 206, 255),
        width=max(2, int(s * 0.008)),
    )

    # Subtle polka dots inside plaque
    dot_step = max(14, int((label_r - label_l) * 0.14))
    dot_r = max(2, int(s * 0.009))
    for dx in range(label_l + dot_step // 2, label_r - dot_step // 3, dot_step):
        for dy in range(label_t + dot_step // 2, label_b - dot_step // 3, dot_step):
            draw.ellipse([dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r], fill=(242, 216, 214, 150))

    # Central pink heart emblem
    cx = (label_l + label_r) / 2.0
    cy = (label_t + label_b) / 2.0 + s * 0.01
    heart_size = (label_r - label_l) * 0.34
    draw_heart(draw, cx, cy + ss * 3, heart_size, fill=(180, 120, 124, 55))
    draw_heart(
        draw,
        cx,
        cy,
        heart_size,
        fill=(230, 156, 163, 255),
        outline=(200, 118, 127, 255),
        width=max(2, int(s * 0.009)),
    )

    # Tiny glossy highlight inside heart
    hl_x = cx - heart_size * 0.36
    hl_y = cy - heart_size * 0.25
    hl_r = heart_size * 0.13
    draw.ellipse([hl_x - hl_r, hl_y - hl_r * 0.7, hl_x + hl_r, hl_y + hl_r * 0.7], fill=(255, 240, 242, 190))

    return img.resize((canvas_size, canvas_size), Image.Resampling.LANCZOS)


def main():
    specs = [
        ("icon-192.png", 192, False, True),
        ("icon-512.png", 512, False, True),
        ("icon-maskable-512.png", 512, True, False),
        ("apple-touch-icon.png", 180, False, False),
    ]
    for filename, size, maskable, rounded in specs:
        out_path = OUT_DIR / filename
        icon = render_icon(size, maskable=maskable, rounded_corners=rounded)
        if not rounded:
            # Flatten onto solid background for iOS / maskable compatibility
            flat = Image.new("RGB", (size, size), (223, 193, 191))
            flat.paste(icon, (0, 0), icon)
            flat.save(out_path, "PNG", optimize=True)
        else:
            icon.save(out_path, "PNG", optimize=True)
        print(f"GENERATED {out_path} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
