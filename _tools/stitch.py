import json, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]
font = None
for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
    if os.path.exists(f): font = ImageFont.truetype(f, 20)
font = font or ImageFont.load_default()
for meta in glob.glob(f'{out}/_ex-*.json'):
    stem = meta[:-5]; labels = json.load(open(meta))
    mode = 'dark' if stem.endswith('-dark') else 'light'
    bg, fg = ((10,10,12),(240,240,245)) if mode=='dark' else ((255,255,255),(20,20,25))
    imgs = [Image.open(f'{stem}-{i:02d}.png') for i in range(len(labels))]
    if not imgs: continue
    W = max(i.width for i in imgs) + 48
    H = sum(i.height + 56 for i in imgs) + 24
    canvas = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(canvas); y = 24
    for lab, im in zip(labels, imgs):
        d.text((24, y), lab, fill=fg, font=font); y += 36
        canvas.paste(im, (24, y)); y += im.height + 20
    name = os.path.basename(stem)[4:]  # strip _ex-
    canvas.save(f'{out}/{name}-examples.png')
    for i in range(len(labels)): os.remove(f'{stem}-{i:02d}.png')
    os.remove(meta)
print(sorted(os.listdir(out)))
