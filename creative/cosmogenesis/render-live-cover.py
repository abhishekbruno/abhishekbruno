from base64 import b64encode
from pathlib import Path
from random import Random
from xml.sax.saxutils import escape
import math

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
width, height = 1120, 468
font_dir = Path("C:/Windows/Fonts")
font = ImageFont.truetype(str(font_dir / "bahnschrift.ttf"), 85)
mask = Image.new("L",(width,height))
ImageDraw.Draw(mask).multiline_text((55,104),"ABHISHEK\nBRUNO",font=font,fill=255,spacing=-6)
pixels = mask.load()
rng = Random(36983)
art = b64encode((root / "black-hole-key-art.webp").read_bytes()).decode("ascii")
parts = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 468" role="img" aria-labelledby="title desc">',
    '<title id="title">About Abhishek Bruno</title>',
    '<desc id="desc">Particles travel from a rotating black hole disk and form the name Abhishek Bruno once. The finished name remains while the disk continues to rotate.</desc>',
    '<defs><mask id="visible-disk"><rect width="1120" height="468" fill="white"/>'
    '<ellipse cx="813" cy="207" rx="110" ry="106" fill="black"/>'
    '<path d="M493 325L1109 149" stroke="white" stroke-width="27"/></mask></defs>',
    '<rect width="1120" height="468" fill="#030306"/>',
    f'<image width="1120" height="468" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,{art}"/>',
]

def disk(radius):
    return (f'M {815-radius} 236a{radius} {radius*.24:.2f} 0 1 1 {radius*2} 0'
            f'a{radius} {radius*.24:.2f} 0 1 1 {-radius*2} 0')

parts.append('<g mask="url(#visible-disk)">')
parts.append('<g transform="rotate(-15 815 236)" fill="none">')
for i,radius in enumerate((126,141,155,174,193,216,239,259)):
    duration = 1.80+i*.40
    parts.append(
        f'<path d="{disk(radius)}" pathLength="1" stroke="{("#ffe8b2" if i%3==0 else "#ff9c59")}" '
        f'stroke-opacity="{.44-i*.034:.2f}" stroke-width="{1.24-i*.084:.2f}" '
        f'stroke-dasharray="{.13+i*.014:.3f} 0.072 0.046 0.062 0.028 {.662-i*.014:.3f}">'
        f'<animate attributeName="stroke-dashoffset" from="0" to="-1" begin="-{i*.19:.2f}s" '
        f'dur="{duration:.2f}s" repeatCount="indefinite"/></path>'
    )
for i in range(28):
    radius = (128,141,159,183,213,242)[i%6]
    duration = 2+i%6*.54
    parts.append(
        f'<circle r="{1.1+i%4*.29:.2f}" opacity="{.35+i%5*.12:.2f}" '
        f'fill="{("#fff0cd" if i%3 else "#ffb16d")}">'
        f'<animateMotion begin="-{rng.random()*duration:.3f}s" dur="{duration:.2f}s" '
        f'calcMode="linear" repeatCount="indefinite" path="{disk(radius)}"/></circle>'
    )
parts.append('</g></g>')
# A clockwise highlight travels around the lensed ring outside the fixed shadow.
photon_ring="M 813 78 A 129 133 0 0 1 813 344 A 129 133 0 0 1 813 78"
parts.append(
    f'<path d="{photon_ring}" pathLength="1" fill="none" stroke="#ffb66a" '
    'stroke-width="4.2" stroke-opacity=".24" stroke-linecap="round" stroke-dasharray=".15 .85">'
    '<animate attributeName="stroke-dashoffset" from="0" to="-1" dur="3.4s" repeatCount="indefinite"/></path>'
)
parts.append(
    f'<path d="{photon_ring}" pathLength="1" fill="none" stroke="#ffe2b5" '
    'stroke-width="1.48" stroke-opacity=".88" stroke-linecap="round" stroke-dasharray=".093 .907">'
    '<animate attributeName="stroke-dashoffset" from="0" to="-1" dur="3.4s" repeatCount="indefinite"/></path>'
)
# The particle destinations and finished title use the same sampled glyph mask.
for i in range(152):
    while True:
        x,y=rng.randint(57,469),rng.randint(117,282)
        if pixels[x,y]>180:
            break
    angle=math.pi-.18+rng.random()*.39
    radius=151+rng.random()*74
    dx=math.cos(angle)*radius
    dy=math.sin(angle)*radius*.24
    from_x=width*.728+dx*math.cos(-.26)-dy*math.sin(-.26)
    from_y=height*.505+dx*math.sin(-.26)+dy*math.cos(-.26)
    lead_x=.74*from_x+.26*x
    bend_x=.22*from_x+.78*x
    drag=rng.uniform(-26,39)
    d=f'M{from_x:.1f} {from_y:.1f}C{lead_x:.1f} {from_y-27+drag*.3:.1f} {bend_x:.1f} {min(y-55,from_y-64)+drag:.1f} {x} {y}'
    begin=.12+max(0,x-55)/420*.32+rng.random()*.23
    duration=.82+rng.random()*.49
    parts.append(
        f'<circle r="{.73+rng.random()*.65:.2f}" fill="{("#f9bc83" if i%4==0 else "#b9eaff")}" opacity="0">'
        f'<animateMotion path="{d}" begin="{begin:.3f}s" dur="{duration:.3f}s" fill="freeze" '
        'calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".29 .05 .29 1"/>'
        f'<animate attributeName="opacity" values="0;.82;.8;0" keyTimes="0;.13;.83;1" '
        f'begin="{begin:.3f}s" dur="{duration:.3f}s" fill="freeze"/></circle>'
    )
# Rectilinear vector runs keep the final glyphs identical to the particle targets.
for group in range(9):
    x1=53+group*47
    x2=x1+47
    path=[]
    for y in range(104,296):
        x=x1
        while x<x2:
            if pixels[x,y]<120:
                x+=1
                continue
            start=x
            while x<x2 and pixels[x,y]>=120:
                x+=1
            path.append(f'M{start} {y}h{x-start}v1h{start-x}Z')
    if path:
        parts.append(
            f'<path d="{"".join(path)}" fill="#f1f3ff" opacity="0">'
            f'<animate attributeName="opacity" from="0" to="1" begin="{1.04+group*.071:.3f}s" '
            'dur=".52s" fill="freeze"/></path>'
        )
parts.append(
    '<text x="60" y="323" fill="#b9bdd0" font-size="21" '
    'font-family="system-ui,sans-serif">'
    +escape('Software engineering · Developer tools · Real-time 3D')+'</text></svg>'
)
(root/"accretion-clockwise-optimized.svg").write_text("\n".join(parts)+"\n",encoding="utf8",newline="\n")
