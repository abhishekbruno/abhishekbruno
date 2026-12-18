"""Render the profile's animated Chronos preview from the exported Unreal spline."""
import json
import math
import random
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs" / "cosmogenesis"
SOURCE = DOCS / "chronos-events.js"
EVENTS = json.loads(SOURCE.read_text(encoding="utf-8").split(" = ", 1)[1].rstrip().rstrip(";"))
SPLINE = json.loads((DOCS / "chronos-spline.json").read_text(encoding="utf-8"))
NAME = ("Bushido Chronicles", "Codex Bridge", "TRIAD", "Portfolio",
        "Antigravity Bridge", "Game Dev SDK", "Colab Compute")


def project(t, surge=0, phase=0):
    index = min(len(SPLINE)-1, max(0, t*(len(SPLINE)-1)))
    low, high = int(index), math.ceil(index)
    y = SPLINE[low][0] + (SPLINE[high][0]-SPLINE[low][0])*(index-low)
    return 20+t*1080, 247-t*117+y*12+surge*math.sin(t*19+phase)


def path(points):
    return "M"+"L".join(f"{x:.1f},{y:.1f}" for x,y in points)


def compose(animate):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="380" viewBox="0 0 1120 380" role="img" aria-labelledby="title desc">',
        '<title id="title">Chronos — The Continuum</title>',
        '<desc id="desc">Seven luminous tears mark public project repositories, ordered by GitHub creation date from Bushido Chronicles to Unreal Colab Compute Bridge.</desc>',
        '''<defs>
<linearGradient id="s"><stop stop-color="#602816"/><stop offset=".27" stop-color="#dc7438"/><stop offset=".51" stop-color="#ffbd78"/><stop offset=".75" stop-color="#f7d2ac"/><stop offset=".9" stop-color="#a0c8ec"/><stop offset="1" stop-color="#476e9b"/></linearGradient>
<radialGradient id="warm"><stop stop-color="#fff6df"/><stop offset=".08" stop-color="#ffcb90"/><stop offset=".28" stop-color="#f7a25c" stop-opacity=".49"/><stop offset="1" stop-color="#ab5024" stop-opacity="0"/></radialGradient>
<radialGradient id="cold"><stop stop-color="#fffaff"/><stop offset=".08" stop-color="#d7edff"/><stop offset=".32" stop-color="#7da9df" stop-opacity=".49"/><stop offset="1" stop-color="#335885" stop-opacity="0"/></radialGradient>
</defs><rect width="1120" height="380" fill="#050508"/>''']
    rng=random.Random(1737)
    for i in range(166):
        x,y=rng.uniform(0,1120),rng.uniform(0,380)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.uniform(.23,1.25):.2f}" fill="#b4d3e9" opacity="{rng.uniform(.10,.48):.2f}"/>')
    for i in range(110):
        phase=rng.uniform(0, math.tau)
        spread=(rng.random()**1.75)*23
        points=[project(j/80,spread,phase) for j in range(81)]
        d=path(points)
        parts.append(f'<path d="{d}" fill="none" stroke="url(#s)" stroke-width="{rng.uniform(.31,1.1):.2f}" opacity="{rng.uniform(.055,.26):.2f}"/>')
        if animate and i%5==0:
            seconds=rng.uniform(5.8,12.5)
            offset=rng.uniform(0,seconds)
            parts.append(f'<circle r="{rng.uniform(.62,1.2):.2f}" fill="#fbe0c3" opacity=".72"><animateMotion path="{d}" begin="-{offset:.2f}s" dur="{seconds:.2f}s" repeatCount="indefinite"/></circle>')
    for index,event in enumerate(EVENTS):
        t=event["position"]
        x,y=project(t)
        side=-1 if index%2 else 1
        hue="cold" if index>=5 else "warm"
        for i in range(9):
            points=[]
            for j in range(24):
                f=j/23
                px,py=project(t+f*.17)
                points.append((px,py+side*(52*f**1.25)+math.sin(f*7+i)*f*(i+1)*.9))
            parts.append(f'<path d="{path(points)}" fill="none" stroke="url(#s)" stroke-width=".65" opacity=".31"/>')
        radius=29*event["significance"]
        parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{radius:.2f}" fill="url(#{hue})"/>')
        if animate:
            parts.append(f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="4" ry="2" fill="none" stroke="#e9c9a8" stroke-width=".7"><animate attributeName="rx" values="4;36" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/><animate attributeName="ry" values="2;13" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".51;0;0" keyTimes="0;.6;1" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/></ellipse>')
    parts += ['<text x="49" y="59" font-family="system-ui,sans-serif" font-size="34" font-weight="500" fill="#fbf2e9">Chronos</text>',
              '<text x="50" y="83" font-family="system-ui,sans-serif" font-size="15" fill="#c8b7ae">The Continuum</text>']
    for index,event in enumerate(EVENTS):
        x,y=project(event["position"])
        label_y=y+(39 if index%2==0 else -30)
        parts.append(f'<text x="{x:.1f}" y="{label_y:.1f}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#f7eadc" stroke="#050508" stroke-width="3" paint-order="stroke">{escape(NAME[index])}</text>')
    return '\n'.join(parts+['</svg>',''])


if __name__ == "__main__":
    for animate, filename in [(True,"chronos-preview.svg"),(False,"chronos-preview-still.svg")]:
        (Path(__file__).parent / filename).write_text(compose(animate),encoding="utf-8")
