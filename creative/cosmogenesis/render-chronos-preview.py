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
    first = points[0]
    commands = [f"M{first[0]:.1f},{first[1]:.1f}"]
    for (x,y),(nx,ny) in zip(points,points[1:]):
        commands.append(f"Q{x:.1f},{y:.1f} {(nx+x)/2:.1f},{(ny+y)/2:.1f}")
    x,y = points[-1]
    commands.append(f"T{x:.1f},{y:.1f}")
    return "".join(commands)


def silk_fold(t, phase, layer):
    # Fade displacement at the repository tears so the cloth never drags the markers.
    distance = min(abs(t-event["position"]) for event in EVENTS)
    anchor = min(1,distance/.036)
    anchor = anchor*anchor*(3-2*anchor)
    return anchor*(7.4*math.sin(t*22-phase)+2.4*math.sin(t*39-phase+layer*.25))


def compose(animate):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="380" viewBox="0 0 1120 380" role="img" aria-labelledby="title desc">',
        '<title id="title">Chronos — The Continuum</title>',
        '<desc id="desc">Seven luminous tears mark public project repositories, ordered by GitHub creation date from Bushido Chronicles to Unreal Colab Compute Bridge.</desc>',
        '''<defs>
<linearGradient id="s"><stop stop-color="#602816"/><stop offset=".27" stop-color="#dc7438"/><stop offset=".51" stop-color="#ffbd78"/><stop offset=".75" stop-color="#f7d2ac"/><stop offset=".9" stop-color="#a0c8ec"/><stop offset="1" stop-color="#476e9b"/></linearGradient>
<radialGradient id="warm"><stop stop-color="#fff6df"/><stop offset=".08" stop-color="#ffcb90"/><stop offset=".28" stop-color="#f7a25c" stop-opacity=".49"/><stop offset="1" stop-color="#ab5024" stop-opacity="0"/></radialGradient>
<radialGradient id="cold"><stop stop-color="#fffaff"/><stop offset=".08" stop-color="#d7edff"/><stop offset=".32" stop-color="#7da9df" stop-opacity=".49"/><stop offset="1" stop-color="#335885" stop-opacity="0"/></radialGradient>
<radialGradient id="dust"><stop stop-color="#374766" stop-opacity=".38"/><stop offset=".47" stop-color="#27243a" stop-opacity=".23"/><stop offset="1" stop-color="#090911" stop-opacity="0"/></radialGradient>
</defs><rect width="1120" height="380" fill="#030409"/><ellipse cx="725" cy="137" rx="459" ry="105" transform="rotate(-19 725 137)" fill="url(#dust)"/><ellipse cx="277" cy="253" rx="380" ry="91" transform="rotate(12 277 253)" fill="url(#dust)" opacity=".68"/>''']
    rng=random.Random(1737)
    for i in range(166):
        x,y=rng.uniform(0,1120),rng.uniform(0,380)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng.uniform(.23,1.25):.2f}" fill="#b4d3e9" opacity="{rng.uniform(.10,.48):.2f}"/>')
    for i in range(110):
        phase=rng.uniform(0, math.tau)
        spread=(rng.random()**1.75)*23
        points=[project(j/80,spread,phase) for j in range(81)]
        d="M"+"L".join(f"{x:.1f},{y:.1f}" for x,y in points)
        parts.append(f'<path d="{d}" fill="none" stroke="url(#s)" stroke-width="{rng.uniform(.31,1.1):.2f}" opacity="{rng.uniform(.055,.26):.2f}"/>')
        if animate and i%5==0:
            seconds=rng.uniform(5.8,12.5)
            offset=rng.uniform(0,seconds)
            radius = rng.uniform(.62,1.2)
            if i%10==0:
                parts.append(f'<path d="{d}" pathLength="100" fill="none" stroke="url(#s)" stroke-width="{radius:.2f}" stroke-linecap="round" stroke-dasharray="8 92" opacity=".62"><animate attributeName="stroke-dashoffset" from="8" to="-92" dur="{seconds:.2f}s" begin="-{offset:.2f}s" repeatCount="indefinite"/></path>')
            else:
                parts.append(f'<circle r="{radius:.2f}" fill="#fbe0c3" opacity=".72"><animateMotion path="{d}" begin="-{offset:.2f}s" dur="{seconds:.2f}s" repeatCount="indefinite"/></circle>')
    for layer in range(16):
        phase = layer*.67
        spread = 3.8+layer*.92
        frames = []
        for frame in range(12 if animate else 1):
            angle = frame*math.tau/12
            points = []
            for step in range(45):
                t = step/44
                x,y = project(t,spread,phase)
                points.append((x,y+silk_fold(t,angle,layer)))
            frames.append(path(points))
        weight = .60+(layer%5)*.22
        alpha = .24+(layer%5)*.067
        parts.append(f'<path d="{frames[0]}" fill="none" stroke="url(#s)" stroke-width="{weight:.2f}" opacity="{alpha:.2f}">')
        if animate:
            values = ";".join(frames+[frames[0]])
            parts.append(f'<animate attributeName="d" values="{values}" dur="9s" repeatCount="indefinite"/>')
        parts.append('</path>')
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
        for twig, fork in enumerate((.29,.49,.68)):
            direction = -1 if twig == 1 else 1
            frames = []
            for frame in range(8 if animate else 1):
                angle = frame*math.tau/8
                fibers = []
                for fiber in (-1,0,1):
                    points = []
                    for step in range(15):
                        u = step/14
                        progress = fork+u*(.34+twig*.025)
                        px,py = project(t+progress*.17)
                        base = side*52*progress**1.25
                        peel = direction*(17+twig*3)*u**1.45
                        fold = math.sin(u*6-angle+twig*.65)*u*3.7
                        points.append((px,py+base+peel+fold+fiber*u*1.7))
                    fibers.append(path(points))
                frames.append("".join(fibers))
            morph = ""
            if animate:
                values = ";".join(frames+[frames[0]])
                morph = f'<animate attributeName="d" values="{values}" dur="6.5s" begin="-{(index+twig)*.37:.2f}s" repeatCount="indefinite"/>'
            parts.append(f'<path d="{frames[0]}" fill="none" stroke="url(#s)" stroke-width=".86" stroke-linecap="round" opacity=".59">{morph}</path>')
        radius=29*event["significance"]
        parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{radius:.2f}" fill="url(#{hue})"/>')
        if animate:
            parts.append(f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="4" ry="2" fill="none" stroke="#e9c9a8" stroke-width=".7"><animate attributeName="rx" values="4;36" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/><animate attributeName="ry" values="2;13" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".51;0;0" keyTimes="0;.6;1" dur="5s" begin="-{index*.48:.2f}s" repeatCount="indefinite"/></ellipse>')
    for index,event in enumerate(EVENTS):
        x,y=project(event["position"])
        label_y=y+(39 if index%2==0 else -30)
        parts.append(f'<text x="{x:.1f}" y="{label_y:.1f}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#f7eadc" stroke="#050508" stroke-width="3" paint-order="stroke">{escape(NAME[index])}</text>')
    return '\n'.join(parts+['</svg>',''])


if __name__ == "__main__":
    for animate, filename in [(True,"chronos-preview-silk-branches.svg"),(False,"chronos-preview-still-silk-branches.svg")]:
        (Path(__file__).parent / filename).write_text(compose(animate),encoding="utf-8")
