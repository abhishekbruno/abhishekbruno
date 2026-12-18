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
    font_dir=Path("C:/Windows/Fonts")
    def font(name,size):
        return ImageFont.truetype(str(font_dir/name),size)
    d.text((58,65),"COSMOGENESIS  /  EX NIHILO",font=font("consola.ttf",19),fill="#88ddf6")
    d.line((58,103,211,103),fill="#4b7889",width=1)
    d.multiline_text((55,120),"ABHISHEK\nBRUNO",font=font("bahnschrift.ttf",85),fill="#f1f3ff",spacing=-6)
    d.text((60,326),"Unreal Editor · MCP · Interactive web",font=font("bahnschrift.ttf",21),fill="#b9bdd0")
    d.text((60,375),"00 / SINGULARITY",font=font("consola.ttf",15),fill="#88ddf6")
    return frame

compose(0).save(root/"black-hole-still.webp","WEBP",quality=91,method=6)
frames=[compose(i/40*math.tau,True) for i in range(40)]
frames[0].save(root/"black-hole-motion.webp","WEBP",save_all=True,append_images=frames[1:],
    duration=92,loop=0,quality=83,method=5)
