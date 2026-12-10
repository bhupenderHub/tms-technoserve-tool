"""Build share cards from the repository's labelled conceptual imagery."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "public" / "brand"
COPPER = "#f3a77b"
PAPER = "#f8f3ea"
LABEL = ImageFont.truetype("DejaVuSansMono.ttf", 20)
TITLE = ImageFont.truetype("DejaVuSans-Bold.ttf", 48)
BRAND_FONT = ImageFont.truetype("DejaVuSans-Bold.ttf", 18)
CARDS = (
    ("tms-tooling", "preview/masterpiece.webp", ("Precision", "in every tool."), "MOULD MANUFACTURING + DIE REPAIR"),
    ("mould-manufacturing", "home/motion/service-mould.webp", ("Plastic injection", "mould tooling."), "CUSTOM MOULD MANUFACTURING"),
    ("mould-repair", "home/tool-inspection.webp", ("Mould and", "die repair."), "EXISTING TOOL ASSESSMENT"),
    ("appliance-tooling", "preview/steel.webp", ("Mixer grinder", "and juicer tooling."), "KITCHEN APPLIANCE TOOLING"),
)


def build_card(slug, photo, headline, category):
    canvas = Image.new("RGB", (1200, 630), "#0e1821")
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((552, 0, 1200, 630), fill="#172a3b")
    source = Image.open(ROOT / "public" / photo).convert("RGB")
    canvas.paste(ImageOps.fit(source, (608, 506), Image.Resampling.LANCZOS, centering=(0.56, 0.5)), (568, 42))
    draw.rectangle((567, 41, 1176, 548), outline="#8095a7", width=1)
    draw.line((568, 42, 640, 42), fill=COPPER, width=3)
    draw.line((568, 42, 568, 104), fill=COPPER, width=3)
    draw.rectangle((48, 49, 104, 101), outline=COPPER, width=2)
    draw.text((76, 75), "TMS", font=BRAND_FONT, fill=COPPER, anchor="mm")
    draw.text((123, 76), "TECHNOSERVE TOOL", font=BRAND_FONT, fill=PAPER, anchor="lm")
    for index, line in enumerate(headline):
        draw.text((45, 208 + index * 58), line, font=TITLE, fill=PAPER)
    draw.line((48, 394, 481, 394), fill="#647e90", width=1)
    draw.text((48, 420), category, font=LABEL, fill=COPPER)
    draw.text((48, 554), "NANGLOI, DELHI", font=LABEL, fill=PAPER)
    draw.text((1175, 570), "CONCEPTUAL ENGINEERING VISUAL", font=LABEL, fill="#dddeda", anchor="ra")
    canvas.save(BRAND / f"{slug}-share.jpg", quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    for card in CARDS:
        build_card(*card)
