"""Encode identically framed renders as transparent WebP fallback plates."""
from pathlib import Path
import os
from PIL import Image, ImageFilter, ImageEnhance
src=Path(os.environ.get('SAIGO_ART_TMP','/tmp/saigo-atlas'))
dest=Path(__file__).resolve().parents[2]/'public'/'art'
for name in ('city','city-0','city-1','city-2'):
    path=src/(name+'.png')
    if not path.is_file():continue
    im=Image.open(path).convert('RGBA')
    alpha=im.getchannel('A')
    color=ImageEnhance.Color(im.convert('RGB')).enhance(1.06)
    color=color.filter(ImageFilter.UnsharpMask(radius=.62,percent=80,threshold=3))
    color.putalpha(alpha);color.save(dest/(name+'.webp'),quality=90,method=6)
