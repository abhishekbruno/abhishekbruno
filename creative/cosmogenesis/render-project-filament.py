"""Draw an original cosmic filament. The three point sources are project anchors."""
from math import cos, exp, hypot, pi, sin
import json
from pathlib import Path
from random import Random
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

sky_rng=Random(824952)
sky=[]
for i in range(104):
    x=sky_rng.uniform(9,WIDTH-9)
    y=sky_rng.uniform(9,HEIGHT-9)
    if any(hypot(x-project[0]*WIDTH,y-project[1]*HEIGHT)<23 for project in PROJECTS):
        continue
    tone=("#a7c8ea","#c8c3d0","#e2ba9c")[i%3]
    radius=sky_rng.uniform(.30,.74) if i%11 else sky_rng.uniform(.77,1.03)
    sky.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{radius:.2f}" fill="{tone}" opacity="{sky_rng.uniform(.13,.52):.2f}"/>')
haze=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="url(#{tone})" opacity="{opacity}"/>'
             for x,y,rx,ry,tone,opacity in [(195,141,260,114,"cool",.20),(512,147,301,111,"warm",.10),
                                            (827,230,232,129,"cool",.14),(1041,99,189,114,"cool",.19)])
DUST=[]
for i in range(8):
    cross=(i-3.5)*.012
    phase=i*.73
    fray=.024+i%3*.005
    DUST.append((path(-.03,1.03,cross,phase,fray,46),
                 [wind(-.03+1.06*j/65,cross,phase,fray) for j in range(66)]))
FLARES=[]
for index,(u,span,rise) in enumerate(((.31,.205,48),(.54,.181,60),(.748,.18,43))):
    xa,ya=wind(u,0,index*.54,.023)
    xb,yb=wind(u+span,.011,index*.54,.023)
    p0=(xa,ya)
    p1=(xa+(xb-xa)*.22,min(ya,yb)-rise)
    p2=(xa+(xb-xa)*.66,min(ya,yb)-rise*.75)
    p3=(xb,yb)
    line=f'M{xa:.1f} {ya:.1f}C{p1[0]:.1f} {p1[1]:.1f} {p2[0]:.1f} {p2[1]:.1f} {xb:.1f} {yb:.1f}'
    points=[]
    for j in range(34):
        t=j/33
        z=1-t
        points.append(tuple(z**3*p0[k]+3*z*z*t*p1[k]+3*z*t*t*p2[k]+t**3*p3[k] for k in (0,1)))
    FLARES.append((line,points))

def moving_details():
    elements=['<g aria-hidden="true">']
    for i in range(23):
        track,_=DUST[i%len(DUST)]
        duration=6.6+i%7*.6
        begin=-(i*.59+.3)
        tone=("#ffc694","#fce1bd","#bcdefa")[i%3]
        elements.append(f'<circle r="{.48+i%5*.14:.2f}" fill="{tone}" opacity="0">'
                        f'<animateMotion path="{track}" begin="{begin:.2f}s" dur="{duration:.2f}s" repeatCount="indefinite" calcMode="linear"/>'
                        f'<animate attributeName="opacity" values="0;.67;.52;0" keyTimes="0;.12;.77;1" '
                        f'begin="{begin:.2f}s" dur="{duration:.2f}s" repeatCount="indefinite"/></circle>')
    for i,(line,_) in enumerate(FLARES):
        duration=6.8+i*.77
        for width,opacity in ((3.3,.17),(1.15,.76)):
            elements.append(f'<path d="{line}" pathLength="1" fill="none" stroke="#ffbd82" stroke-width="{width}" '
                            f'stroke-linecap="round" opacity="0" stroke-dasharray=".32 1">'
                            f'<animate attributeName="stroke-dashoffset" values=".34;-.82;-.82" keyTimes="0;.49;1" '
                            f'begin="-{i*1.87:.2f}s" dur="{duration:.2f}s" repeatCount="indefinite"/>'
                            f'<animate attributeName="opacity" values="0;{opacity};0;0" keyTimes="0;.18;.49;1" '
                            f'begin="-{i*1.87:.2f}s" dur="{duration:.2f}s" repeatCount="indefinite"/></path>')
    return ''.join(elements)+'</g>'

# A single static vector mask includes all strands. Four light sweeps share it.
FLOW_MASK='<path d="'+' '.join(line for line,*_ in strands)+'" fill="none" stroke="white" stroke-width=".87" stroke-linecap="round"/>'
BURSTS=[(188,98,34,"#82a9ea",12.8,2.1),(559,84,40,"#d98f87",15.7,7.4),(943,286,35,"#8fbce9",17.5,11.3)]

burst_rng=Random(63499)
BURST_SHAPES=[]
for j,(_,_,radius,*_) in enumerate(BURSTS):
    lobes=[]
    for fragment in range(7):
        start=fragment*pi*2/7+burst_rng.uniform(-.16,.16)
        span=burst_rng.uniform(.25,.80)
        points=[]
        for sample in range(11):
            a=start+span*sample/10
            shell=radius*(.84+.16*sin(a*3+j)+.09*cos(a*7+fragment)+burst_rng.uniform(-.04,.04))
            points.append((cos(a)*shell,sin(a)*shell*(.64+j*.09)))
        lobes.append(points)
    knots=[]
    for i in range(55):
        a=burst_rng.choice((.3,2.43,4.84))+burst_rng.uniform(-.8,.85) if i%3 else burst_rng.random()*pi*2
        spread=radius*burst_rng.uniform(.22,1.48)
        knots.append((cos(a)*spread,sin(a)*spread*.81,burst_rng.uniform(.36,1.30)))
    BURST_SHAPES.append((lobes,knots))

def incursions(animated):
    layers=['<g aria-hidden="true">']
    for i,(x,y,r,color,duration,delay) in enumerate(BURSTS):
        lobes,knots=BURST_SHAPES[i]
        layers.append(f'<g transform="translate({x} {y})"><ellipse rx="{r*1.25:.1f}" ry="{r*.52:.1f}" fill="url(#cool)" opacity=".25" transform="rotate(-29)"/>'
                      f'<path d="M-49 18C-26 19 -24 7 -10 4S2 5 12 -3S20 -19 47 -17 M-35 14C-16 15 -8 6 1 5S12 1 21 -8" fill="none" stroke="{color}" stroke-width=".64" opacity=".42"/>')
        if animated:
            timing=f'begin="-{delay}s" dur="{duration}s" repeatCount="indefinite"'
            layers.append(f'<g opacity="0"><animate attributeName="opacity" values="0;.64;.39;0;0" keyTimes="0;.10;.25;.51;1" {timing}/>'
                          f'<animateTransform attributeName="transform" type="scale" values=".11;1.58;1.58" keyTimes="0;.51;1" {timing}/>')
            for j,points in enumerate(lobes):
                path_data='M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in points)
                layers.append(f'<path d="{path_data}" fill="none" stroke="{color}" stroke-width="{1.1 if j%3 else 2.8}" opacity=".45" stroke-linecap="round"/>')
            for j,(px,py,size) in enumerate(knots):
                layers.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{size:.2f}" fill="{color}" opacity="{.17+j%5*.12:.2f}"/>')
            layers.append(f'</g><ellipse rx="{r*.49:.1f}" ry="{r*.36:.1f}" fill="url(#warm)" opacity="0">'
                          f'<animate attributeName="opacity" values="0;.62;.18;0;0" keyTimes="0;.065;.136;.23;1" {timing}/></ellipse>')
        layers.append('</g>')
    return ''.join(layers)+'</g>'

def draw(animated):
    pieces=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="title desc">',
        '<title id="title">Projects in the stellar filament</title>',
        '<desc id="desc">Connected copper and blue filaments lead through three points, from left to right: Unreal Codex Bridge, TRIAD, Portfolio.</desc>',
        defs,f'<rect width="{WIDTH}" height="{HEIGHT}" fill="#030306"/>',haze,*sky,incursions(animated),*background,
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#bloom)">']
    for line,gradient,opacity,width in strands[:43:2]:
        pieces.append(f'<path d="{line}" stroke="url(#{gradient})" stroke-width="{width*5.2:.2f}" opacity="{opacity*.84:.3f}"/>')
    pieces.append('</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">')
    for line,gradient,opacity,width in strands:
        pieces.append(f'<path d="{line}" stroke="url(#{gradient})" stroke-width="{width:.2f}" opacity="{opacity:.3f}"/>')
    pieces.append('</g>')
    if animated:
        pieces.append(f'<defs><mask id="filament-current-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="{WIDTH}" height="{HEIGHT}">{FLOW_MASK}</mask>'
                      '<linearGradient id="current-light"><stop stop-color="#d38d65" stop-opacity="0"/>'
                      '<stop offset=".46" stop-color="#ffce96" stop-opacity=".24"/>'
                      '<stop offset=".69" stop-color="#bde5ff" stop-opacity=".63"/>'
                      '<stop offset="1" stop-color="#bde5ff" stop-opacity="0"/></linearGradient></defs>')
        pieces.append('<g mask="url(#filament-current-mask)" aria-hidden="true">')
        for n in range(4):
            duration=8.2+n*.38
            pieces.append(f'<rect x="-247" width="247" height="{HEIGHT}" fill="url(#current-light)">'
                f'<animate attributeName="x" from="-247" to="{WIDTH}" begin="-{n*2.39:.2f}s" '
                f'dur="{duration:.2f}s" repeatCount="indefinite"/></rect>')
        pieces.append('</g>')
    if animated:pieces.append(moving_details())
    for i,(x,y,label,role,color) in enumerate(PROJECTS):
        cx=x*WIDTH
        cy=y*HEIGHT
        pieces.append(f'<g id="project-{i+1}"><title>{escape(label+" — "+role)}</title>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="16" fill="url(#{"cool" if i==2 else "warm"})"/>'
                      f'<path d="M{cx-12:.1f} {cy:.1f}h24 M{cx:.1f} {cy-7:.1f}v14" stroke="{color}" stroke-width=".46" opacity=".55"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.7" fill="{color}" opacity=".28"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.65" fill="{color}"/></g>')
    pieces.append('</svg>')
    return "\n".join(pieces)+"\n"

for name,animated in (("project-filament-perf.svg",True),("project-filament-perf-still.svg",False)):
    (ROOT/name).write_text(draw(animated),encoding="utf8",newline="\n")

if __name__=="__main__":
    bundle={key:[[[round(x,2),round(y,2)] for x,y in points] for _,points in geometry]
            for key,geometry in (("dust",DUST),("flares",FLARES))}
    bundle["bursts"]=BURSTS
    bundle["burstShapes"]=[[[[round(x,2),round(y,2)] for x,y in lane] for lane in lobes]+[[[round(x,2),round(y,2),round(size,2)] for x,y,size in knots]] for lobes,knots in BURST_SHAPES]
    (ROOT/"filament-light-mask.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}">{FLOW_MASK}</svg>\n',
        encoding="utf8",newline="\n")
    (ROOT/"filament-motion-tracks.json").write_text(json.dumps(bundle,separators=(",",":"))+"\n",encoding="utf8",newline="\n")
