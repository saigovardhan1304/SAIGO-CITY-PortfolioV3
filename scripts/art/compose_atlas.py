"""Color the original landmark atlas cards after rendering them with landmarks.py."""
import os
from pathlib import Path
import math
import random
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

root=Path(__file__).resolve().parents[2]
temp=Path(os.environ.get("SAIGO_ART_TMP","/tmp/saigo-atlas"))
out=root/"public"/"art"
out.mkdir(exist_ok=True)
palette={
    "ai":(30,154,165), "cloud":(130,70,177), "dev":(27,143,112),
    "cyber":(180,66,111), "knowledge":(178,119,57), "career":(62,113,183)
}

def build(name):
    w,h=760,420
    render=Image.open(temp/(name+".png")).convert("RGBA")
    render=render.crop(render.getbbox())
    render.thumbnail((440,390),Image.Resampling.LANCZOS)
    rgb=np.array(palette[name],dtype=float)
    y,x=np.mgrid[:h,:w]
    # Atmosphere in the district colors. The left margin is quieter for the title.
    glow=np.exp(-((x-w*.73)/(w*.47))**2-((y-h*.48)/(h*.82))**2)
    backdrop=np.array([12,16,35])+glow[:,:,None]*rgb*.47
    backdrop+=np.exp(-((x-w*.92)/(w*.26))**2-((y-h*.87)/(h*.41))**2)[:,:,None]*np.array([24,9,42])
    backdrop+=np.random.default_rng(37).normal(0,.8,(h,w,1))
    canvas=Image.fromarray(np.clip(backdrop,0,255).astype('uint8'),'RGB').convert('RGBA')
    grid=Image.new("RGBA",canvas.size)
    d=ImageDraw.Draw(grid)
    line=(*palette[name],54)
    for b in range(-420,1100,60):
        d.line((b,275,b-410,510),fill=line,width=1)
        d.line((b,275,b+410,510),fill=line,width=1)
    # Fade out the far edge of the map grid.
    mask=np.array(grid.getchannel("A"))
    mask=(mask*np.clip((y-277)/100,0,1)).astype('uint8')
    grid.putalpha(Image.fromarray(mask))
    canvas=Image.alpha_composite(canvas,grid)
    sky=Image.new("RGBA",canvas.size)
    d=ImageDraw.Draw(sky)
    rng=random.Random(229)
    for i in range(46):
        px=rng.randrange(26,w-10);py=rng.randrange(20,275)
        radius=1.1 if i%7==0 else .55
        d.ellipse((px-radius,py-radius,px+radius,py+radius),fill=(199,220,255,rng.randrange(28,90)))
    canvas=Image.alpha_composite(canvas,sky)
    px=round(w*.68-render.width*.5);py=round(h*.49-render.height*.5)
    shadow=Image.new('RGBA',canvas.size)
    d=ImageDraw.Draw(shadow)
    d.ellipse((px+render.width*.03,py+render.height*.78,px+render.width*.99,py+render.height*.99),fill=(4,9,26,143))
    canvas=Image.alpha_composite(canvas,shadow.filter(ImageFilter.GaussianBlur(12)))
    canvas.alpha_composite(render,(px,py))
    canvas.convert("RGB").save(out/(name+".webp"),quality=89,method=6)

if __name__=="__main__":
    for key in palette:
        if (temp/(key+".png")).is_file():build(key)
