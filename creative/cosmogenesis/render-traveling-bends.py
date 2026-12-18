"""Render the traveling bends and their project markers as self-contained SVG."""
from math import cos, exp, pi, sin
from pathlib import Path
from random import Random

ROOT=Path(__file__).resolve().parent
W,H=1120,373
PERIOD=1.36
DURATION=10.8
STEPS=24
PHASES=[i/STEPS for i in range(STEPS)]+[0]
NAMES=("Unreal Codex Bridge","TRIAD","Portfolio")
COLORS=("#ffd4a1","#ffd9bf","#bbddff")
START=(.38,.655,.876)
rng=Random(18831)
strands=[
    ((rng.random()-.5)*(.115 if i<19 else .26),rng.random()*2*pi,
     rng.uniform(.22,.78),rng.uniform(.09,.40) if i<19 else rng.uniform(.055,.19))
    for i in range(56)
]
def point(u,phase,offset=0,noise=0):
    line=.66-.44*u+offset
    for k,x in enumerate(START):
        center=(x+.18+phase*PERIOD)%PERIOD-.18
        d=u-center
        wave=(-.245*exp(-((d+.036)/.081)**2)+.120*exp(-((d-.064)/.078)**2))
        line+=wave*(1-k*.12)
        line+=offset*.44*exp(-(d/.091)**2)*cos(d*31+noise*.17)
    line+=(.009*sin(u*37+noise)+.004*sin(u*81+noise*1.7))*sin(pi*min(1,max(0,u)))
    return line
def trace(phase,offset=0,noise=0):
    coords=[((i/40*1.12-.06)*W,point(i/40*1.12-.06,phase,offset,noise)*H) for i in range(41)]
    def n(v):
        return f"{v:.1f}".rstrip('0').rstrip('.') if abs(v)>=.05 else "0"
    d=f"M{n(coords[0][0])} {n(coords[0][1])}c"
    values=[]
    for i in range(len(coords)-1):
        a,b=coords[i],coords[i+1]
        p=coords[max(0,i-1)]
        q=coords[min(len(coords)-1,i+2)]
        values.extend((n((b[0]-p[0])/6),n((b[1]-p[1])/6),
                       n(b[0]-a[0]-(q[0]-a[0])/6), n(b[1]-a[1]-(q[1]-a[1])/6),
                       n(b[0]-a[0]),n(b[1]-a[1])))
    return d+' '.join(values)
def moving_path(offset,noise,weight,opacity,stroke,animated):
    d=trace(0,offset,noise)
    attrs=f'd="{d}" fill="none" stroke="{stroke}" stroke-width="{weight}" opacity="{opacity}"'
    if not animated:return f'<path {attrs}/>'
    values=';'.join(trace(t,offset,noise) for t in PHASES)
    return f'<path {attrs}><animate attributeName="d" values="{values}" dur="{DURATION}s" calcMode="linear" repeatCount="indefinite"/></path>'
def marker(index,animated):
    x=START[index]
    color=COLORS[index]
    label=NAMES[index]
    dot=f'<circle r="13" fill="url(#halo{index})"/><circle r="2.6" fill="{color}"/>'
    if not animated:
        return f'<g id="project-{index+1}" transform="translate({x*W:.1f} {point(x,0)*H:.1f})"><title>{label}</title>{dot}</g>'
    times=[i/STEPS for i in range(STEPS+1)]
    inner=[]
    for cycle in (-1,0,1):
        coords=[]
        for phase in times:
            u=x+phase*PERIOD+cycle*PERIOD
            coords.append(f"{u*W:.1f} {point(u,phase%1)*H:.1f}")
        inner.append(f'<g><animateTransform attributeName="transform" type="translate" values="{";".join(coords)}" dur="{DURATION}s" calcMode="linear" repeatCount="indefinite"/>{dot}</g>')
    return f'<g id="project-{index+1}"><title>{label}</title>{"".join(inner)}</g>'

def document(animated):
    fragments=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',
      '<title id="title">Three traveling bends in the project filament</title>',
      '<desc id="desc">A copper and blue filament carries the bends for Unreal Codex Bridge, TRIAD, and Portfolio across the frame.</desc>',
      '<defs><linearGradient id="flow" gradientUnits="userSpaceOnUse" x1="0" x2="1120" y1="0" y2="0">',
      '<stop stop-color="#cca077" stop-opacity="0"/><stop offset=".12" stop-color="#d27b49"/>',
      '<stop offset=".46" stop-color="#ffc17e"/><stop offset=".73" stop-color="#dcb2ac"/>',
      '<stop offset=".88" stop-color="#9dc8ee"/><stop offset="1" stop-color="#8fbce4" stop-opacity="0"/></linearGradient>',
      '<filter id="bloom" x="-10%" y="-55%" width="120%" height="210%"><feGaussianBlur stdDeviation="4.6"/></filter>']
    for i,c in enumerate(COLORS):
        fragments.append(f'<radialGradient id="halo{i}"><stop stop-color="{c}" stop-opacity=".68"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>')
    fragments.extend(['</defs><rect width="1120" height="373" fill="#030306"/>',
      '<g filter="url(#bloom)" stroke-linecap="round">'])
    for offset,noise in [(-.022,1.1),(.011,3.0),(.049,2.7),(-.061,1.9)]:
        fragments.append(moving_path(offset,noise,9.6,.33,"url(#flow)",animated))
    fragments.append('</g><g stroke-linecap="round" stroke-linejoin="round">')
    for offset,noise,weight,opacity in strands:
        fragments.append(moving_path(offset,noise,round(weight,2),round(opacity,2),"url(#flow)",animated))
    fragments.append(moving_path(0,0,3.2,.7,"#030306",animated))
    fragments.append(moving_path(-.015,0,.9,.7,"url(#flow)",animated))
    fragments.append(moving_path(.018,0,.77,.53,"url(#flow)",animated))
    fragments.append('</g>')
    fragments.extend(marker(i,animated) for i in range(3))
    fragments.append('</svg>')
    return '\n'.join(fragments)+'\n'

for name,animated in (("traveling-bends.svg",True),("traveling-bends-still.svg",False)):
    (ROOT/name).write_text(document(animated),encoding="utf8",newline="\n")
