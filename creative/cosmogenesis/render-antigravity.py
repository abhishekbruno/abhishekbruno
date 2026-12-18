"""Render the Antigravity Bridge artwork for GitHub and the hosted exhibit."""
from math import cos, sin
from pathlib import Path
from random import Random

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "creative" / "cosmogenesis"
WEB = ROOT / "docs" / "cosmogenesis"

DEFS = """<defs>
<linearGradient id="sky" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#08070c"/><stop offset=".52" stop-color="#101421"/><stop offset="1" stop-color="#050509"/></linearGradient>
<linearGradient id="metal" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#463124"/><stop offset=".24" stop-color="#d78b52"/><stop offset=".42" stop-color="#fff2d0"/><stop offset=".56" stop-color="#a26439"/><stop offset=".7" stop-color="#242532"/><stop offset="1" stop-color="#94b7d1"/></linearGradient>
<linearGradient id="beam"><stop stop-color="#ce7641" stop-opacity="0"/><stop offset=".3" stop-color="#f0a46d"/><stop offset=".54" stop-color="#fef3cf"/><stop offset=".73" stop-color="#9bd8fc"/><stop offset="1" stop-color="#5384b2" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#b67b57" stop-opacity=".3"/><stop offset=".56" stop-color="#503e48" stop-opacity=".35"/><stop offset="1" stop-color="#101219" stop-opacity="0"/></radialGradient>
<radialGradient id="core"><stop stop-color="#fffbe8"/><stop offset=".09" stop-color="#ffe1ad"/><stop offset=".24" stop-color="#f9a46d" stop-opacity=".65"/><stop offset="1" stop-color="#3b2338" stop-opacity="0"/></radialGradient>
<radialGradient id="rim"><stop stop-color="#c9e8ff"/><stop offset=".14" stop-color="#7fa8d4" stop-opacity=".62"/><stop offset="1" stop-color="#182744" stop-opacity="0"/></radialGradient>
</defs>"""


def document(art_only=False, animated=True):
    view = "465 0 655 360" if art_only else "0 0 1120 360"
    rng = Random(246)
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-labelledby="title"><title id="title">Google Antigravity communicates with Unreal Editor through a Windows inspection gateway.</title>', DEFS,
             '<rect width="1120" height="360" fill="url(#sky)"/>',
             '<ellipse cx="780" cy="155" rx="340" ry="177" fill="url(#halo)"/>']
    start = 465 if art_only else 10
    for _ in range(165):
        x,y=rng.uniform(start,1120),rng.uniform(4,355)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.uniform(.23,1.1):.2f}" fill="#9ec3de" opacity="{rng.uniform(.07,.43):.2f}"/>')
    for n in range(25):
        spread = (n-12)/12
        d=(f'M480,{245+31*spread:.1f} C620,{247+38*spread:.1f} '
           f'662,{126+24*spread:.1f} 768,{155+10*spread:.1f} '
           f'S938,{144+24*spread:.1f} 1120,{88+27*spread:.1f}')
        strength = 1-abs(spread)
        parts.append(f'<path d="{d}" fill="none" stroke="url(#beam)" stroke-width="{.36+.88*strength:.2f}" opacity="{.08+.40*strength:.2f}"/>')
        if animated and n%4==0:
            duration=5.2+abs(spread)*2.6
            delay=n*.41
            parts.append(f'<path d="{d}" pathLength="100" fill="none" stroke="url(#beam)" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="12 88" opacity=".58"><animate attributeName="stroke-dashoffset" from="14" to="-86" begin="-{delay:.2f}s" dur="{duration:.2f}s" repeatCount="indefinite"/></path>')
    parts.extend(['<ellipse cx="793" cy="160" rx="102" ry="143" fill="url(#core)" opacity=".58"/>',
                  '<ellipse cx="991" cy="111" rx="57" ry="71" fill="url(#rim)" opacity=".84"/>'])
    for index in range(9):
        x=749+index*8
        y=169-index*2
        radius=42+index*2
        color='url(#metal)' if index%3!=1 else '#af825e'
        spin=""
        if animated:
            duration=5.4+index*.33
            delay=index*.56
            spin=(f'<animate attributeName="rx" values="{radius};{radius*.25:.1f};{radius};{radius*.25:.1f};{radius}" dur="{duration:.2f}s" begin="-{delay:.2f}s" repeatCount="indefinite"/>'
                  f'<animateTransform attributeName="transform" type="rotate" from="{23+index*3} {x} {y}" to="{383+index*3} {x} {y}" dur="{duration*2:.2f}s" begin="-{delay:.2f}s" repeatCount="indefinite"/>')
        parts.append(f'<ellipse cx="{x}" cy="{y}" rx="{radius}" ry="{108-index*1.9:.1f}" transform="rotate(23 {x} {y})" fill="none" stroke="{color}" stroke-width="{2.3 if index in (0,3,8) else .75}" opacity="{.94 if index in (0,3,8) else .51}">{spin}</ellipse>')
    parts += ['<circle cx="598" cy="204" r="43" fill="url(#core)"/>',
              '<circle cx="989" cy="111" r="3.4" fill="#e6f6ff"/>']
    pulse = '<animate attributeName="r" values="33;42;33" dur="2.8s" repeatCount="indefinite"/>' if animated else ''
    parts.append(f'<circle cx="790" cy="153" r="37" fill="url(#core)">{pulse}</circle>')
    parts.append('<circle cx="790" cy="153" r="6.4" fill="#fff9dc"/><path d="M774 153h32m-16-14v28" stroke="#fff2c1" stroke-width=".8" opacity=".72"/>')
    parts.append('<circle cx="598" cy="204" r="2.9" fill="#fff2cf"/>')
    if animated:
        for i in range(5):
            angle=i*1.2566
            x,y=790+28*cos(angle),153+14*sin(angle)
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{1.65-i*.18:.2f}" fill="#ffe3b5"><animateTransform attributeName="transform" type="rotate" from="0 790 153" to="360 790 153" dur="{2.7+i*.28:.2f}s" begin="-{i*.47:.2f}s" repeatCount="indefinite"/></circle>')
    for x,y,offset,label in [(598,204,71,'GOOGLE ANTIGRAVITY'),(790,153,151,'INSPECTION GATEWAY'),(989,111,130,'UNREAL EDITOR')]:
        parts.append(f'<path d="M{x} {y+8}V{y+offset-14}" stroke="#998577" stroke-width=".65" opacity=".64"/><text x="{x}" y="{y+offset}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" letter-spacing="1.05" fill="#ead7c4" stroke="#090a11" stroke-width="3" paint-order="stroke">{label}</text>')
    if not art_only:
        parts.append('''<g font-family="system-ui,sans-serif"><text x="46" y="151" fill="#fff4eb" font-size="48" font-weight="550" letter-spacing="-1.9">Unreal Antigravity</text>
<text x="46" y="201" fill="#fff4eb" font-size="48" font-weight="550" letter-spacing="-1.9">Bridge</text>
<text x="50" y="248" fill="#d3c6c0" font-size="17">Read-only inspection through native Unreal MCP</text></g>''')
    return '\n'.join(parts+['</svg>',''])


if __name__ == "__main__":
    for art_only, animated, target in ((False, True, ART/"antigravity-gateway-silk-core.svg"),
                                      (False, False, ART/"antigravity-gateway-still-silk-core.svg"),
                                      (True, True, WEB/"antigravity-orbit-core.svg"),
                                      (True, False, WEB/"antigravity-orbit-still-core.svg")):
        target.write_text(document(art_only,animated),encoding="utf-8")
