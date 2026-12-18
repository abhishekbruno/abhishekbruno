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

def compose(phase, animated=False):
    shear = .12*np.sin(angle*3-phase-radius*.023)+.09*np.sin(angle*6-2*phase+radius*.046)
    lights = source*(1+(mask*shear)[...,None]) if animated else source
    frame = Image.fromarray(np.uint8(np.clip(lights,0,255)))
    d = ImageDraw.Draw(frame,"RGBA")
    if animated:
        for a,radius2,point,seed in particles:
            # Integer harmonics keep the loop seamless while neighboring radii shear.
            orbit=a+phase*(2 if radius2<150 else 1)
            xx=math.cos(orbit)*radius2
            yy=math.sin(orbit)*radius2*.24
            px=width*.728+xx*math.cos(-.26)-yy*math.sin(-.26)
            py=height*.505+xx*math.sin(-.26)+yy*math.cos(-.26)
            if py<height*.459 and (px-width*.729)**2+(py-height*.458)**2<80**2:
                continue
            weight=(.38+.62*max(0,math.sin(orbit)))*seed
            c=(255,185,110,round(154*weight)) if seed>.26 else (142,225,244,round(140*weight))
            d.line((px,py,px+point*3,py-1),fill=c,width=1)
    d.multiline_text(title_position,title,font=title_font,fill="#f1f3ff",spacing=-6)
    if animated:
        for gx,gy,drift,timing,tint in glyph_particles:
            phase2=(phase/math.tau+timing)%1
            progress=min(1,phase2/.73)
            smooth=progress**3*(10-15*progress+6*progress**2)
            x0=gx+drift*(1-smooth)+math.sin(math.pi*smooth)*drift*.30
            y0=(8+38*tint)+(gy-(8+38*tint))*smooth
            glow=math.sin(math.pi*min(1,phase2/.86))**.62
            alpha=round(glow*(122+108*tint))
            if alpha<9:continue
            tail=(3+9*(1-smooth))*glow
            d.line((x0,y0-tail,x0,y0),fill=(96,184,248,alpha//2),width=1)
            d.ellipse((x0-.8,y0-.8,x0+.8,y0+.8),fill=(195,234,255,alpha))
    d.text((60,306),"Software engineering · Developer tools · Real-time 3D",font=font("bahnschrift.ttf",21),fill="#b9bdd0")
    return frame

compose(0).save(root/"about-bruno-still.webp","WEBP",quality=91,method=6)
frames=[compose(i/40*math.tau,True) for i in range(40)]
frames[0].save(root/"about-bruno-motion.webp","WEBP",save_all=True,append_images=frames[1:],
    duration=92,loop=0,quality=83,method=5)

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
    draw.text((48,64),"STILL CREATING",font=font("bahnschrift.ttf",49),fill="#f1f3ff")
    draw.text((50,133),"Developer tools and interactive applications",font=font("bahnschrift.ttf",20),fill="#b9bdd0")
    return image

horizon=[render_horizon(i/36*math.tau) for i in range(36)]
horizon[0].save(root/"event-horizon-orbit.webp","WEBP",save_all=True,append_images=horizon[1:],
    duration=110,loop=0,quality=82,method=5)
