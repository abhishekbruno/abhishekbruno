from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

repo = Path(__file__).resolve().parents[2]
dest = repo / "assets" / "monolith-motion"
dest.mkdir(exist_ok=True)
W, H = 840, 390
FONT = str(Path("C:/Windows/Fonts")) + "/"
def font(size, family="bahnschrift.ttf"):
    return ImageFont.truetype(FONT + family, size)
def ease(value):
    return 1-(1-max(0,min(value,1)))**3
def fade(start,end,t):
    return ease((t-start)/(end-start))
def interpolate(color, backdrop, phase):
    return tuple(round(backdrop[i]+(color[i]-backdrop[i])*phase) for i in range(3))

def shot(source, name, light=False, machine=False):
    original = Image.open(source).convert("RGB")
    original = ImageOps.fit(original,(W+60,H+40),centering=(.5,.46))
    ink = (24,28,29) if light else (241,238,228)
    muted = (47,53,55) if light else (179,186,185)
    rule = (28,82,108) if light else (112,207,233)
    ground = (223,215,198) if light else (10,12,14)
    x = np.arange(W)[None,:,None]
    y = np.arange(H)[:,None,None]
    ramp = np.clip((x-344)/330,0,1)**.78
    tint = np.array(ground)[None,None,:]
    marks = [(478,137),(550,151),(616,173),(680,181),(749,175)] if machine else [
        (520,110),(609,130),(660,162),(714,192),(757,216)]
    frames=[]
    for frame in range(20):
        t=frame/19
        camera=fade(0,.82,t)
        offset=int(10+15*camera)
        background=np.array(original.crop((offset,15,offset+W,15+H))).astype(float)
        glow=np.exp(-((x-(435+300*camera))/84)**2-((y-178)/195)**2)*(.105*math.sin(math.pi*t))
        exposure=.78+.22*fade(0,.34,t)
        lit=background*exposure+(255-background)*glow
        image=Image.fromarray(np.uint8(np.clip(lit*ramp+tint*(1-ramp),0,255)))
        draw=ImageDraw.Draw(image,"RGBA")
        title=fade(.24,.76,t)
        reveal=fade(.06,.57,t)
        trim=fade(.58,.99,t)
        draw.rectangle((15,15,W-16,H-16),outline=(*rule,round(74*reveal)),width=1)
        for px,py,sx,sy in [(15,15,1,1),(W-16,15,-1,1),(15,H-16,1,-1),(W-16,H-16,-1,-1)]:
            draw.line((px,py,px+sx*23*reveal,py),fill=(*rule,190),width=2)
            draw.line((px,py,px,py+sy*18*reveal),fill=(*rule,190),width=2)
        draw.text((39,37),"03  /  SYSTEM CUTAWAY" if machine else "00  /  THE ARCHITECT × MONOLITH",font=font(15,"consola.ttf"),fill=(*rule,round(255*reveal)))
        draw.line((40,69,40+190*reveal,69),fill=(*rule,170),width=1)
        first,second=("Unreal Codex","Bridge") if machine else ("Abhishek","Bruno")
        title_y=110+round(15*(1-title))
        draw.text((39,title_y),first,font=font(66 if not machine else 56),fill=(*ink,round(255*title)))
        draw.text((39,title_y+67),second,font=font(66),fill=(*ink,round(255*title)))
        caption="Client  /  Loopback MCP  /  Editor tools" if machine else "UNREAL EDITOR  /  MCP  /  WEB"
        draw.text((42,278),caption,font=font(16,"consola.ttf"),fill=(*muted,round(255*trim)))
        draw.text((42,334),"VIEW 03     SECTION A—A" if machine else "VIEW 00     ENGINEERING PORTFOLIO",font=font(13,"consola.ttf"),fill=(*rule,round(255*trim)))
        for i,(mx,my) in enumerate(marks):
            phase=fade(.39+i*.065,.68+i*.065,t)
            if phase<=0:
                continue
            base_y=313+(i%2)*20
            end_y=base_y-(base_y-my)*phase
            draw.line((mx,base_y,mx,end_y),fill=(*rule,round(126*phase)),width=1)
            draw.ellipse((mx-2,end_y-2,mx+2,end_y+2),fill=(*rule,round(215*phase)))
            if machine:
                draw.text((mx-8,base_y+2),str(i+1).zfill(2),font=font(11,"consola.ttf"),fill=(*rule,round(230*phase)))
        frames.append(image)
    frames[-1].save(dest/(name+".webp"),"WEBP",quality=88,method=6)
    frames[0].save(dest/(name+"-motion.webp"),"WEBP",save_all=True,
        append_images=frames[1:],duration=[75]*19+[2800],loop=1,quality=82,method=5)

source=repo/"creative"/"monolith"
shot(source/"architect-monolith-material-dark.webp","opening-dark")
shot(source/"architect-monolith-material-light.webp","opening-light",light=True)
shot(source/"machinery-production.webp","machinery",machine=True)
