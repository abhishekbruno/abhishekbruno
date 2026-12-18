from pathlib import Path
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path(__file__).resolve().parent
width, height = 1120, 468
art = ImageOps.fit(
    Image.open(root / "black-hole-key-art.webp").convert("RGB"),
    (width, height),
)
source = np.asarray(art).astype(np.float32)
y, x = np.indices((height, width), dtype=np.float32)
dx = x-width*.728
dy = y-height*.458
disk_x = np.cos(.26)*dx-np.sin(.26)*dy
disk_y = np.sin(.26)*dx+np.cos(.26)*dy
angle = np.arctan2(disk_y*2.4,disk_x)
radius = np.sqrt(disk_x**2+(disk_y*2.4)**2)
detail = np.clip(source.max(axis=2)/130,0,1)**.7
mask = np.clip((x-width*.46)/(width*.18),0,1)*detail
rng = random.Random(5693)
particles = [
    (rng.random()*math.tau, rng.uniform(85,277), rng.uniform(.4,1.3), rng.random())
    for _ in range(97)
]


font_dir = Path("C:/Windows/Fonts")
def font(name,size):
    return ImageFont.truetype(str(font_dir/name),size)

title = "ABHISHEK\nBRUNO"
title_font = font("bahnschrift.ttf",85)
title_position = (55,104)
glyph_mask = Image.new("L",(width,height))
ImageDraw.Draw(glyph_mask).multiline_text(title_position,title,font=title_font,fill=255,spacing=-6)
ink = np.asarray(glyph_mask)
glyph_particles = []
for y2 in range(107,291,4):
    for x2 in range(51,470,4):
        if ink[y2,x2]>170 and rng.random()<.66:
            glyph_particles.append((x2,y2,rng.uniform(-46,46),rng.random(),rng.random()))

def ease(value):
    value=max(0,min(value,1))
    return value**3*(10-15*value+6*value**2)

def disk_point(a,radius):
    xx=math.cos(a)*radius
    yy=math.sin(a)*radius*.24
    return (width*.728+xx*math.cos(-.26)-yy*math.sin(-.26),
            height*.505+xx*math.sin(-.26)+yy*math.cos(-.26))

def trail(u,start_x,start_y,gx,gy,drift):
    q=1-u
    ctrl_x1=start_x*.73+gx*.27
    ctrl_x2=start_x*.21+gx*.79
    ctrl_y1=start_y-28+drift*.3
    ctrl_y2=min(gy-55,start_y-60)+drift*.55
    return (q*q*q*start_x+3*q*q*u*ctrl_x1+3*q*u*u*ctrl_x2+u*u*u*gx,
            q*q*q*start_y+3*q*q*u*ctrl_y1+3*q*u*u*ctrl_y2+u*u*u*gy)

def compose(phase, animated=False):
    shear = .19*np.sin(angle*3-phase-radius*.023)+.13*np.sin(angle*6-2*phase+radius*.046)
    lights = source*(1+(mask*shear)[...,None]) if animated else source
    frame = Image.fromarray(np.uint8(np.clip(lights,0,255)))
    d = ImageDraw.Draw(frame,"RGBA")
    if animated:
        for a,radius2,point,seed in particles:
            rate=3 if radius2<123 else 2 if radius2<184 else 1
            orbit=a+phase*rate
            px,py=disk_point(orbit,radius2)
            if math.sin(orbit)<0 and (px-width*.729)**2+(py-height*.458)**2<80**2:
                continue
            weight=(.42+.58*max(0,math.sin(orbit)))*seed
            c=(255,193,122,round(218*weight)) if seed>.20 else (142,225,244,round(165*weight))
            length=(.028+point*.024)
            tx,ty=disk_point(orbit-length,radius2)
            d.line((tx,ty,px,py),fill=c,width=1 if seed<.76 else 2)
        moment=phase/math.tau
        titleColumn=np.clip((x-50)/386,0,1)
        titleRow=np.where(y<186,0,.048)
        letterDelay=.38+titleColumn*.16+titleRow
        arrive=np.clip((moment-letterDelay)/.135,0,1)
        arrive=arrive**2*(3-2*arrive)
        end=ease((.992-moment)/.13)
        title_alpha=Image.fromarray(np.uint8(ink*arrive*end))
        frame.paste((241,243,255),(0,0),title_alpha)
        for gx,gy,drift,timing,tint in glyph_particles:
            group=min(1,max(0,(gx-50)/386))
            launched=.083+group*.145+(.046 if gy>=186 else 0)+timing*.10
            travel=(moment-launched)/(.342+timing*.075)
            if travel<=0 or travel>=1.14:
                continue
            source_x,source_y=disk_point(math.pi-.18+timing*.39,150+73*tint)
            u=ease(travel)
            px,py=trail(u,source_x,source_y,gx,gy,drift)
            prior=max(0,u-(.024+.041*(1-u)))
            tx,ty=trail(prior,source_x,source_y,gx,gy,drift)
            intensity=ease(travel/.13)*ease((1.14-travel)/.31)
            alpha=round(intensity*(113+126*tint))
            if alpha<9:continue
            warm=(255,197,129,alpha)
            cold=(171,225,255,alpha)
            c=warm if u<.38 else cold
            d.line((tx,ty,px,py),fill=(*c[:3],alpha//2),width=1)
            d.ellipse((px-.85,py-.85,px+.85,py+.85),fill=c)
    else:
        d.multiline_text(title_position,title,font=title_font,fill="#f1f3ff",spacing=-6)
    d.text((60,306),"Software engineering · Developer tools · Real-time 3D",font=font("bahnschrift.ttf",21),fill="#b9bdd0")
    return frame

compose(0).save(root/"about-bruno-still.webp","WEBP",quality=91,method=6)
frames=[compose(i/58*math.tau,True) for i in range(58)]
frames[0].save(root/"accretion-to-name.webp","WEBP",save_all=True,append_images=frames[1:],
    duration=82,loop=0,quality=82,method=5)

def render_horizon(phase):
    size = (1008,249)
    image = Image.new("RGB",size,(3,3,6))
    draw = ImageDraw.Draw(image,"RGBA")
    cx,cy = 754,133
    roll = -.23+.07*math.sin(phase)
    for ring in range(5):
        points=[]
        for i in range(134):
            angle=i/133*math.tau
            depth=math.sin(angle)
            perspective=1/(1-depth*.15)
            radius=(124+ring*14)*(1+.025*math.sin(angle*3-phase*2+ring))
            xx=math.cos(angle)*radius*perspective
            yy=depth*(18+ring*4)*perspective+math.sin(2*angle+phase)*4
            points.append((cx+xx*math.cos(roll)-yy*math.sin(roll),cy+xx*math.sin(roll)+yy*math.cos(roll)))
        draw.line(points,fill=(133,166,226,max(17,105-ring*18)),width=1)
    for i in range(200):
        angle=(i*.741+phase*(1+i%2))%math.tau
        radius=78+(i%37)*3
        xx=math.cos(angle)*radius
        yy=math.sin(angle)*radius*.124
        px=cx+xx*math.cos(roll)-yy*math.sin(roll)
        py=cy+xx*math.sin(roll)+yy*math.cos(roll)
        brightness=36+i%7*24
        color=(255,181,94,brightness) if i%13==0 else (157,205,247,brightness)
        draw.line((px,py,px+.9+i%5*.45,py-.65),fill=color,width=1)
    # The leading edge moves clockwise while the typography remains anchored.
    for trail in range(48):
        a=phase-trail*.019
        b=a-.023
        radius=144
        def project(value):
            xx=math.cos(value)*radius
            yy=math.sin(value)*radius*.206
            return (cx+xx*math.cos(roll)-yy*math.sin(roll),cy+xx*math.sin(roll)+yy*math.cos(roll))
        brightness=round(206*(1-trail/48)**1.6)
        draw.line((*project(a),*project(b)),fill=(180,220,255,brightness),width=2)
    draw.text((48,64),"STILL CREATING",font=font("bahnschrift.ttf",49),fill="#f1f3ff")
    draw.text((50,133),"Developer tools and interactive applications",font=font("bahnschrift.ttf",20),fill="#b9bdd0")
    return image

horizon=[render_horizon(i/36*math.tau) for i in range(36)]
horizon[0].save(root/"event-horizon-clockwise.webp","WEBP",save_all=True,append_images=horizon[1:],
    duration=110,loop=0,quality=82,method=5)
