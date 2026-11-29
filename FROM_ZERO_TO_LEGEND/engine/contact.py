import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; out = sys.argv[2]; files = sys.argv[3:] or sorted(glob.glob(d + '/f_*.png'), key=lambda f: float(os.path.basename(f)[2:-4]))
cols = 4; w, h = 360, 640; rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), 'black'); dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((w, h)); sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    dr.text(((i % cols) * w + 8, (i // cols) * h + 8), os.path.basename(f), fill='yellow')
sheet.save(out)
