"""Deform the supplied optical plate and advect sparks through its strands."""
from pathlib import Path
from random import Random
import math

import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent
plate = Image.open(root / "filament-source.webp").convert("RGB")
plate.thumbnail((1120, 420), Image.Resampling.LANCZOS)
width,height = plate.size
source = np.asarray(plate).astype(np.float32)
yy,xx = np.indices((height,width),dtype=np.float32)
u,v = xx/width,yy/height
samples = np.array([.62,.71,.66,.70,.74,.60,.46,.42,.26,.16,.14])
samples_at = np.linspace(0,1,len(samples))
center = np.interp(u,samples_at,samples).astype(np.float32)
distance = (v-center)
band = np.exp(-(distance/.158)**2*.7)
luminance = source.max(axis=2)/255
weight = band*np.clip(luminance*1.13,0,.82)
kernels = []
for x0,y0,strength in ((.396,.72,1.0),(.654,.46,.72),(.873,.235,.63)):
    ax=(u-x0)*width
    ay=(v-y0)*height
    envelope = strength*np.exp(-((ax/92)**2+(ay/51)**2)*.62)
    kernels.append((ax,ay,envelope))
rng=Random(515193)
particles=[(rng.random(),rng.uniform(-.075,.075),rng.randrange(1,3),rng.random(),rng.uniform(.58,1.62)) for _ in range(176)]
def sample(coords_x,coords_y):
    x0=np.clip(np.floor(coords_x).astype(np.intp),0,width-1)
    y0=np.clip(np.floor(coords_y).astype(np.intp),0,height-1)
    x1=np.minimum(x0+1,width-1)
    y1=np.minimum(y0+1,height-1)
    xf=np.clip(coords_x-x0,0,1)[...,None]
    yf=np.clip(coords_y-y0,0,1)[...,None]
    return (source[y0,x0]*(1-xf)+source[y0,x1]*xf)*(1-yf)+(source[y1,x0]*(1-xf)+source[y1,x1]*xf)*yf
def point(pos,offset,phase):
    x=pos*width
    y=(np.interp(pos,samples_at,samples)+offset+.009*math.sin(pos*18-phase*2))*height
    return x,y
def render(index,frames):
    phase=index/frames*math.tau
    shift_x=band*(5.0*np.sin(phase-u*12+distance*9)+3.0*np.sin(2*phase-u*24+distance*19))
    shift_y=band*(3.7*np.sin(phase*2-u*13+distance*4)-2.1*np.sin(phase-u*23))
    for i,(ax,ay,envelope) in enumerate(kernels):
        turn=.13*math.sin(phase+i*.6)+.031*math.sin(2*phase-i*.41)
        shift_x+=-ay*envelope*turn
        shift_y+=ax*envelope*turn
    plate_pixels=sample(xx+shift_x,yy+shift_y)
    pulses=(.16*np.cos(u*math.tau*2-phase*2)+.057*np.cos(u*31-phase*3+distance*32))*weight
    plate_pixels+=plate_pixels*pulses[...,None]
    image=Image.fromarray(np.uint8(np.clip(plate_pixels,0,255)))
    draw=ImageDraw.Draw(image,"RGBA")
    for start,offset,speed,glint,radius in particles:
        pos=(start+index/frames*speed)%1
        tail_pos=pos-(.003+glint*.011)
        if tail_pos<0:
            continue
        fade=math.sin(pos*math.pi)**.72
        x,y=point(pos,offset,phase)
        tx,ty=point(tail_pos,offset,phase)
        alpha=round((90+glint*145)*fade)
        ink=(255,178,99) if pos<.70 else (169,216,255)
        draw.line((tx,ty,x,y),fill=(*ink,round(alpha*.57)),width=1 if radius<1.2 else 2)
        draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=(*ink,alpha))
    return image

frames=[render(i,44) for i in range(44)]
frames[0].save(root/"stellar-filament-advection.webp",format="WEBP",save_all=True,
               append_images=frames[1:],duration=78,loop=0,quality=83,method=4)
