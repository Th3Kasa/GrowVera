import sys, os
from PIL import Image
src, out, step = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1100
os.makedirs(out, exist_ok=True)
im = Image.open(src); w, h = im.size
base = os.path.splitext(os.path.basename(src))[0]
i = 0
for y in range(0, h, step):
    im.crop((0, y, w, min(h, y + step))).save(f"{out}/{base}-{i:02d}.png"); i += 1
print(base, i)
