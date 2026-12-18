"""Draw an original cosmic filament. The three point sources are project anchors."""
from math import cos, exp, hypot, pi, sin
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

# Small background particles are atmosphere. Only the labeled sources are project points.
space_rng=Random(174051)
dust=[]
for i in range(58):
    x=space_rng.uniform(16,WIDTH-16)
    y=space_rng.uniform(12,HEIGHT-15)
    r=space_rng.uniform(.35,1.02)
    tint=("#b6d6eb","#f5bc92","#95a2c6")[i%3]
    dust.append((x,y,r,tint,space_rng.uniform(.13,.44)))
PROJECT_ANNOTATIONS=[
    (402,325,"start","Editor automation"),
    (714,225,"start","Local desktop sessions"),
    (1041,126,"end","Interactive 3D"),
]

def surroundings(animated):
    marks=['<g id="distant-dust" aria-hidden="true">']
    for i,(x,y,r,tint,opacity) in enumerate(dust):
        body=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{tint}" opacity="{opacity:.2f}">'
        if animated and i%3==0:
            rate=10+i%7*1.3
            dx=9+i%4*3
            body+=(
                f'<animateTransform attributeName="transform" type="translate" '
                f'values="-{dx} 2;0 -2;{dx} -5" dur="{rate:.1f}s" '
                f'begin="-{i*.37:.2f}s" repeatCount="indefinite"/>'
                f'<animate attributeName="opacity" values="0;{opacity:.2f};{opacity*.68:.2f};0" '
                f'keyTimes="0;.23;.78;1" dur="{rate:.1f}s" begin="-{i*.37:.2f}s" repeatCount="indefinite"/>'
            )
        marks.append(body+'</circle>')
    return ''.join(marks)+'</g>'

def drifting_waves():
    marks=[]
    for i in range(5):
        cross=(i-2)*.020
        start=-.03+i*.013
        end=1.03-i*.019
        phases=[path(start,end,cross,(j%4)*pi/2+i*.48,.036+i*.003,29) for j in range(5)]
        marks.append(f'<path d="{phases[0]}" stroke="url(#{"ion" if i%2 else "copper"})" '
                     f'stroke-width="{.68+i*.16:.2f}" stroke-opacity="{.36-i*.042:.2f}" '
                     'pathLength="1" stroke-dasharray=".095 .905">'
                     f'<animate attributeName="d" values="{";".join(phases)}" dur="{6.4+i*.92:.2f}s" repeatCount="indefinite"/>'
                     f'<animate attributeName="stroke-dashoffset" from="0" to="-1" begin="-{i*1.23:.2f}s" '
                     f'dur="{7.5+i*1.05:.2f}s" repeatCount="indefinite"/></path>')
    for i in range(27):
        trace=path(-.055,1.055,(i%9-4)*.021,i*.57,.024+(i%4)*.006,29)
        seconds=7.4+i%7*.82
        warm=i<18
        marks.append(f'<circle r="{.47+i%4*.18:.2f}" fill="{"#ffbd85" if warm else "#b9dcff"}" opacity=".0">'
                     f'<animateMotion path="{trace}" begin="-{i*.83:.2f}s" dur="{seconds:.2f}s" calcMode="linear" repeatCount="indefinite"/>'
                     f'<animate attributeName="opacity" values="0;.54;.39;0" keyTimes="0;.16;.81;1" '
                     f'begin="-{i*.83:.2f}s" dur="{seconds:.2f}s" repeatCount="indefinite"/></circle>')
    return marks

def draw(animated):
    pieces=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="title desc">',
        '<title id="title">Projects in the stellar filament</title>',
        '<desc id="desc">Connected copper and blue filaments lead through three points, from left to right: Unreal Codex Bridge, TRIAD, Portfolio.</desc>',
        defs,f'<rect width="{WIDTH}" height="{HEIGHT}" fill="#030306"/>',*background,surroundings(animated),
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#bloom)">']
    for line,gradient,opacity,width in strands[:43:2]:
        pieces.append(f'<path d="{line}" stroke="url(#{gradient})" stroke-width="{width*5.2:.2f}" opacity="{opacity*.84:.3f}"/>')
    pieces.append('</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">')
    for line,gradient,opacity,width in strands:
        pieces.append(f'<path d="{line}" stroke="url(#{gradient})" stroke-width="{width:.2f}" opacity="{opacity:.3f}"/>')
    if animated:
        for i,(line,gradient,_,_) in enumerate(strands[:14]):
            pieces.append(f'<path d="{line}" pathLength="1" stroke="url(#{gradient})" stroke-width="{.66+i%3*.36:.2f}" opacity="{.33+i%4*.10:.2f}" stroke-dasharray=".031 .969"><animate attributeName="stroke-dashoffset" from="0" to="-1" begin="-{i*.57:.2f}s" dur="{7.0+i%5*1.15:.2f}s" repeatCount="indefinite"/></path>')
    pieces.append('</g>')
    if animated:
        pieces.extend(drifting_waves())
    for i,(x,y,label,role,color) in enumerate(PROJECTS):
        cx=x*WIDTH
        cy=y*HEIGHT
        pieces.append(f'<g id="project-{i+1}"><title>{escape(label+" — "+role)}</title>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="16" fill="url(#{"cool" if i==2 else "warm"})"/>'
                      f'<path d="M{cx-12:.1f} {cy:.1f}h24 M{cx:.1f} {cy-7:.1f}v14" stroke="{color}" stroke-width=".46" opacity=".55"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.7" fill="{color}" opacity=".28"/>'
                      f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.65" fill="{color}"/>')
        ax,ay,align,purpose=PROJECT_ANNOTATIONS[i]
        pieces.append(f'<g text-anchor="{align}" font-family="system-ui,sans-serif" paint-order="stroke" '
                      f'stroke="#030306" stroke-width="4" stroke-linejoin="round">'
                      f'<text x="{ax}" y="{ay}" fill="#f0edf5" font-size="21" font-weight="600">{escape(label)}</text>'
                      f'<text x="{ax}" y="{ay+22}" fill="#bdc6d9" font-size="16">{escape(purpose)}</text></g></g>')
    pieces.append('</svg>')
    return "\n".join(pieces)+"\n"

for name,animated in (("cosmic-drift.svg",True),("cosmic-drift-still.svg",False)):
    (ROOT/name).write_text(draw(animated),encoding="utf8",newline="\n")
