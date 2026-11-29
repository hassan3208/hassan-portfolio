#!/usr/bin/env python3
"""
Convert portrait photos to landscape.

Modes:
  blur   - keep the whole photo, fill the sides with a blurred copy (default)
  pad    - keep the whole photo, fill the sides with a solid color
  crop   - crop the photo to a landscape ratio (loses top/bottom)
  rotate - simply rotate 90 degrees
  red    - solid red background with portrait centered

Install:  pip install pillow
Usage:    python portrait_to_landscape.py photo.jpg
          python portrait_to_landscape.py ./photos -o ./landscape --mode crop --ratio 3:2
"""

import argparse
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}


def parse_ratio(text):
    if text.count(":") == 1:
        a, b = text.split(":")
        ratio = float(a) / float(b)
    else:
        ratio = float(text)

    if ratio <= 0:
        raise argparse.ArgumentTypeError("ratio must be greater than zero")
    return ratio


def find_images(src, out_dir):
    if src.is_file():
        return [src] if src.suffix.lower() in EXTENSIONS else []

    if not src.is_dir():
        raise FileNotFoundError(f"Input path does not exist: {src}")

    return sorted(
        f for f in src.rglob("*")
        if f.is_file()
        and f.suffix.lower() in EXTENSIONS
        and not f.is_relative_to(out_dir)
    )


def parse_color(text):
    values = tuple(int(value) for value in text.split(","))
    if len(values) != 3 or any(value < 0 or value > 255 for value in values):
        raise argparse.ArgumentTypeError("color must be R,G,B, with values from 0 to 255")
    return values


def to_landscape(img, mode="blur", ratio=16 / 9, color=(0, 0, 0), anchor=0.5, blur=40):
    img = ImageOps.exif_transpose(img).convert("RGB")
    w, h = img.size

    if mode == "rotate":
        if w >= h:
            return img
        return img.rotate(90, expand=True)

    if mode == "red":
        red = (220, 20, 20)

        # Rebuild an existing blurred 16:9 frame with the clear portrait centered.
        if w >= h:
            portrait_w = h
            left = (w - portrait_w) // 2
            portrait = img.crop((left, 0, left + portrait_w, h))
            canvas = Image.new("RGB", (w, h), red)
            canvas.paste(portrait, (left, 0))
            return canvas

        target_w = int(h * ratio)
        canvas = Image.new("RGB", (target_w, h), red)
        canvas.paste(img, ((target_w - w) // 2, 0))
        return canvas

    if w >= h:
        return img

    if mode == "crop":
        new_h = int(w / ratio)
        top = int((h - new_h) * anchor)
        return img.crop((0, top, w, top + new_h))

    target_w = int(h * ratio)

    if mode == "pad":
        canvas = Image.new("RGB", (target_w, h), color)
    else:
        scale = target_w / w
        bg = img.resize((target_w, int(h * scale)), Image.LANCZOS)
        top = (bg.height - h) // 2
        bg = bg.crop((0, top, target_w, top + h))
        canvas = bg.filter(ImageFilter.GaussianBlur(blur))

    canvas.paste(img, ((target_w - w) // 2, 0))
    return canvas


def main():
    p = argparse.ArgumentParser(description="Convert portrait photos to landscape.")
    p.add_argument("input", nargs="?", default=str(Path(__file__).resolve().parent),
                   help="image file or folder (default: the folder this script is in)")
    p.add_argument("-o", "--output", default="landscape_output", help="output folder")
    p.add_argument("-m", "--mode", choices=["blur", "pad", "crop", "rotate", "red"], default="blur")
    p.add_argument("-r", "--ratio", type=parse_ratio, default=parse_ratio("16:9"),
                   help="target ratio, e.g. 16:9, 3:2, 1.5")
    p.add_argument("--color", type=parse_color, default=(0, 0, 0),
                   help="pad color as R,G,B (pad mode)")
    p.add_argument("--anchor", type=float, default=0.5,
                   help="crop position 0=top .. 1=bottom (crop mode; ~0.3 keeps faces)")
    p.add_argument("--blur", type=int, default=40, help="blur strength (blur mode)")
    args = p.parse_args()

    src = Path(args.input).expanduser().resolve()
    out_dir = Path(args.output).expanduser()
    if not out_dir.is_absolute():
        out_dir = (Path.cwd() / out_dir).resolve()

    try:
        files = find_images(src, out_dir)
    except FileNotFoundError as exc:
        p.error(str(exc))

    if not files:
        print("No images found.")
        return

    out_dir.mkdir(parents=True, exist_ok=True)

    for f in files:
        try:
            with Image.open(f) as img:
                result = to_landscape(img, args.mode, args.ratio, args.color, args.anchor, args.blur)

            if src.is_dir():
                try:
                    relative_dir = f.relative_to(src).parent
                except ValueError:
                    relative_dir = Path()
            else:
                relative_dir = Path()

            destination_dir = out_dir / relative_dir
            destination_dir.mkdir(parents=True, exist_ok=True)
            dest = destination_dir / f"{f.stem}_landscape{f.suffix.lower()}"
            if args.mode == "red":
                dest = destination_dir / f"{f.stem}_red{f.suffix.lower()}"
            result.save(dest, quality=95)
            print(f"OK   {f.name} -> {dest}")
        except Exception as exc:
            print(f"FAIL {f.name}: {exc}")


if __name__ == "__main__":
    main()