"""Draw an original cosmic filament. The three point sources are project anchors."""
from math import cos, exp, hypot, pi, sin
from pathlib import Path
from random import Random
import re
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT = 1120, 373
PROFILE = [
    (-.08,.48),(0,.59),(.11,.73),(.22,.67),(.31,.69),(.40,.73),
    (.51,.71),(.58,.61),(.66,.47),(.74,.41),(.81,.33),(.875,.23),
    (.93,.21),(1,.17),(1.08,.13)
]
PROJECTS = [
    (.40,.73,"Unreal Codex Bridge","Python and MCP automation for Unreal Editor","#ffc078"),
    (.66,.47,"TRIAD","PySide6 and SQLite desktop sessions","#ffe3cb"),
    (.875,.23,"Portfolio","Interactive React and Three.js experiences","#b7deff"),
]
rng = Random(914372)

def center(u):
    for i in range(len(PROFILE)-1):
        x0,y0=PROFILE[i]
        x1,y1=PROFILE[i+1]
        if x0 <= u <= x1:
            prev=PROFILE[max(0,i-1)]
            after=PROFILE[min(len(PROFILE)-1,i+2)]
            t=(u-x0)/(x1-x0)
            m0=(y1-prev[1])/(x1-prev[0])*(x1-x0)
            m1=(after[1]-y0)/(after[0]-x0)*(x1-x0)
            return ((2*t**3-3*t*t+1)*y0+(t**3-2*t*t+t)*m0+
                    (-2*t**3+3*t*t)*y1+(t**3-t*t)*m1)
    return PROFILE[0 if u<0 else -1][1]

def wind(u,cross,phase,fray):
    # Nearby knots deflect a continuous streamline into a local curl.
    base=center(u)
    plume=.44+.8*exp(-((u-.401)/.19)**2)+.38*exp(-((u-.81)/.17)**2)
    y=base+cross*plume+fray*(sin(u*35+phase)*.58+sin(u*89+phase*1.6)*.26+
                            sin(u*173+phase*2.1)*.16)
    px,py=u*WIDTH,y*HEIGHT
    for hx,hy,*_ in PROJECTS:
        kx,ky=hx*WIDTH,hy*HEIGHT
        dx,dy=px-kx,py-ky
        radius=hypot(dx,dy)
        turn=(1.48+sin(phase)*.38)*exp(-(radius/69)**1.5)
        px,py=kx+cos(turn)*dx-sin(turn)*dy,ky+sin(turn)*dx+cos(turn)*dy
    return px,py

def path(start,finish,cross,phase,fray,steps):
    coords=[wind(start+(finish-start)*j/steps,cross,phase,fray) for j in range(steps+1)]
    out=[f"M{coords[0][0]:.1f} {coords[0][1]:.1f}"]
    for i in range(len(coords)-1):
        a,b=coords[i],coords[i+1]
        before=coords[max(0,i-1)]
        after=coords[min(len(coords)-1,i+2)]
        cx=a[0]+(b[0]-before[0])/6
        cy=a[1]+(b[1]-before[1])/6
        dx=b[0]-(after[0]-a[0])/6
        dy=b[1]-(after[1]-a[1])/6
        out.append(f"C{cx:.1f} {cy:.1f} {dx:.1f} {dy:.1f} {b[0]:.1f} {b[1]:.1f}")
    return "".join(out)

defs='''<defs>
<linearGradient id="copper" gradientUnits="userSpaceOnUse" x1="0" x2="1120" y1="0" y2="0">
<stop stop-color="#7b2f15"/><stop offset=".29" stop-color="#d85d28"/>
<stop offset=".4" stop-color="#ffb56d"/><stop offset=".49" stop-color="#a8452e"/>
<stop offset=".655" stop-color="#ffb68b"/><stop offset=".8" stop-color="#b77c82"/>
<stop offset=".92" stop-color="#8fc1eb"/><stop offset="1" stop-color="#244f79"/>
</linearGradient>
<linearGradient id="ion" gradientUnits="userSpaceOnUse" x1="0" x2="1120" y1="0" y2="0">
<stop stop-color="#4b3d43"/><stop offset=".39" stop-color="#ffdc9e"/>
<stop offset=".55" stop-color="#c08062"/><stop offset=".66" stop-color="#fff3e9"/>
<stop offset=".87" stop-color="#ccebff"/><stop offset="1" stop-color="#457b9f"/>
</linearGradient>
<radialGradient id="warm"><stop stop-color="#ff913b" stop-opacity=".72"/><stop offset=".21" stop-color="#ff862d" stop-opacity=".36"/><stop offset=".56" stop-color="#a64c25" stop-opacity=".14"/><stop offset="1" stop-color="#30140e" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop stop-color="#99c8f2" stop-opacity=".49"/><stop offset=".3" stop-color="#598dbb" stop-opacity=".21"/><stop offset="1" stop-color="#10243f" stop-opacity="0"/></radialGradient>
<filter id="bloom" x="-12%" y="-60%" width="124%" height="220%"><feGaussianBlur stdDeviation="3.8"/></filter>
</defs>'''

background=[]
for px,py,rx,ry,colour in [
    (.20,.70,171,64,"warm"),(.40,.74,128,90,"warm"),(.53,.66,130,69,"warm"),
    (.66,.47,120,72,"warm"),(.77,.34,136,72,"cool"),(.875,.23,123,73,"cool"),
]:
    background.append(f'<ellipse cx="{px*WIDTH:.1f}" cy="{py*HEIGHT:.1f}" rx="{rx}" ry="{ry}" fill="url(#{colour})"/>')

strands=[]
for i in range(195):
    spine=i<38
    cross=rng.gauss(0,.075 if not spine else .018)
    phase=rng.uniform(0,2*pi)
    fray=rng.uniform(.010,.046 if not spine else .028)
    start=rng.uniform(-.06,.28)
    finish=rng.uniform(.69,1.08)
    if not spine and i%3==0:
        at=rng.choice((.30,.43,.55,.68,.81,.91))
        start=at-rng.uniform(.08,.24)
        finish=min(1.08,at+rng.uniform(.06,.22))
    line=path(start,finish,cross,phase,fray,41 if spine else 25)
    opacity=rng.uniform(.12,.29) if spine else rng.uniform(.025,.16)
    width=rng.uniform(.58,1.5) if spine else rng.uniform(.31,1.38)
    gradient="ion" if i%5==0 else "copper"
    strands.append((line,gradient,opacity,width))

NUMBER = re.compile(r"-?(?:\d+(?:\.\d+)?|\.\d+)")
WAVE_STEPS = 16
WAVE_DURATION = 5.6
WAVE_PHASES = [i/WAVE_STEPS for i in range(WAVE_STEPS)]+[0]

def ripple(x,phase):
    u=x/WIDTH
    # A single wave packet travels beyond both edges so the loop begins and ends flat.
    front=-.48+phase*1.96
    delta=u-front
    if abs(delta)>=.35:
        return 0
    edge=max(0,min(1,(.35-abs(delta))/.06))
    edge=edge*edge*(3-2*edge)
    crest=-49*exp(-((delta-.052)/.113)**2)
    trough=24*exp(-((delta+.103)/.13)**2)
    return (crest+trough)*edge

def bend_line(line,phase):
    index=0
    last_x=0
    def shift(match):
        nonlocal index,last_x
        index+=1
        if index%2==1:
            last_x=float(match[0])
            return match[0]
        return f"{float(match[0])+ripple(last_x,phase):.1f}"
    return NUMBER.sub(shift,line)

def compact(line):
    """Encode cubic segments relative to their start to keep the animation small."""
    values=[float(num) for num in NUMBER.findall(line)]
    x,y=values[:2]
    def fmt(value):
        return f"{value:.1f}".rstrip("0").rstrip(".") if abs(value)>=.05 else "0"
    result="M"+fmt(x)+" "+fmt(y)+"c"
    groups=[]
    for i in range(2,len(values),6):
        control=values[i:i+6]
        groups.append(" ".join(fmt(value-(x if j%2==0 else y)) for j,value in enumerate(control)))
        x,y=control[-2:]
    return result+" ".join(groups)

def bend_frames(line,animated):
    if not animated:
        return line,''
    frames=[compact(bend_line(line,p)) for p in WAVE_PHASES]
    return frames[0],(
        f'<animate attributeName="d" values="{";".join(frames)}" dur="{WAVE_DURATION}s" '
        'calcMode="linear" repeatCount="indefinite"/>'
    )

def anchored(x):
    offsets=";".join(f"0 {ripple(x,p):.1f}" for p in WAVE_PHASES)
    return (f'<animateTransform attributeName="transform" type="translate" values="{offsets}" '
            f'dur="{WAVE_DURATION}s" calcMode="linear" repeatCount="indefinite"/>')

def draw(animated):
    pieces=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="title desc">',
        '<title id="title">Projects in the stellar filament</title>',
        '<desc id="desc">Connected copper and blue filaments lead through three points, from left to right: Unreal Codex Bridge, TRIAD, Portfolio.</desc>',
        defs,f'<rect width="{WIDTH}" height="{HEIGHT}" fill="#030306"/>']
    for glint in background:
        x=float(re.search(r'cx="([0-9.]+)"',glint)[1])
        pieces.append('<g>'+(anchored(x) if animated else '')+glint+'</g>')
    pieces.append('<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#bloom)">')
    for line,gradient,opacity,width in strands[:43:2]:
        initial,move=bend_frames(line,animated)
        pieces.append(f'<path d="{initial}" stroke="url(#{gradient})" stroke-width="{width*5.2:.2f}" opacity="{opacity*.84:.3f}">{move}</path>')
    pieces.append('</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">')
    for line,gradient,opacity,width in strands:
        initial,move=bend_frames(line,animated)
        pieces.append(f'<path d="{initial}" stroke="url(#{gradient})" stroke-width="{width:.2f}" opacity="{opacity:.3f}">{move}</path>')
    seam=path(-.06,1.08,-.007,2.1,.017,42)
    initial,move=bend_frames(seam,animated)
    pieces.append(f'<path d="{initial}" stroke="#020205" stroke-width="5.4" opacity=".59">{move}</path>')
    for offset in (-.020,.013):
        lip=path(-.06,1.08,offset,2.1,.017,42)
        initial,move=bend_frames(lip,animated)
        pieces.append(f'<path d="{initial}" stroke="url(#ion)" stroke-width="1.1" opacity=".63">{move}</path>')
    if animated:
        for i,(offset,phase) in enumerate(((-.055,.63),(-.034,2.84),(-.018,4.14),
                                           (.006,1.45),(.025,3.42),(.046,5.51),(.069,.26))):
            # Only the highlight paths sway as the current travels downstream.
            line=path(-.11,1.12,offset,phase,.024,53)
            gradient="ion" if i in (1,4,6) else "copper"
            cycle=6.7+i*.70
            start=-(i*1.07+.8)
            initial,move=bend_frames(line,animated)
            for step,(length,thickness,opacity) in enumerate((
                (.840,.87,.13),(.29,2.8,.16),(.115,1.22,.57),(.045,.64,.76),
            )):
                role=' class="river-current"' if step==2 else ''
                shift=start-step*.12
                pieces.append(f'<path{role} d="{initial}" pathLength="1" stroke="url(#{gradient})" '
                    f'stroke-width="{thickness}" opacity="{opacity}" '
                    f'stroke-dasharray="{length:.3f} {1-length:.3f}">{move}'
                    f'<animate attributeName="stroke-dashoffset" from="0" to="-1" '
                    f'begin="{shift:.2f}s" dur="{cycle:.2f}s" repeatCount="indefinite"/></path>')
    pieces.append('</g>')
    for i,(x,y,label,role,color) in enumerate(PROJECTS):
        cx=x*WIDTH
        cy=y*HEIGHT
        pieces.append(f'<g id="project-{i+1}"><title>{escape(label+" — "+role)}</title>'
                      +(anchored(cx) if animated else '')+
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="16" fill="url(#{"cool" if i==2 else "warm"})"/>'
                      f'<path d="M{cx-12:.1f} {cy:.1f}h24 M{cx:.1f} {cy-7:.1f}v14" stroke="{color}" stroke-width=".46" opacity=".55"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.7" fill="{color}" opacity=".28"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.65" fill="{color}"/></g>')
    pieces.append('</svg>')
    return "\n".join(pieces)+"\n"

for name,animated in (("spacetime-rift-crossing.svg",True),("spacetime-rift-still.svg",False)):
    (ROOT/name).write_text(draw(animated),encoding="utf8",newline="\n")
