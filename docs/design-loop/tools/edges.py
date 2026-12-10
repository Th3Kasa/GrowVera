import json,sys
from PIL import Image
for f in sys.argv[1:]:
  for r in json.load(open(f)):
    im=Image.open(r['file']).convert('RGB'); W,H=im.size
    px=lambda x,y: im.getpixel((min(W-1,max(0,round(x))),min(H-1,max(0,round(y)))))
    bg=px(r['x']-14, r['y']+r['h']/2)
    worst=0; at=None
    for fx,fy in [(.12,.5),(.88,.5),(.5,.1),(.2,.2),(.8,.2),(.15,.35),(.85,.35),(.25,.5),(.75,.5),(.5,.2),(.1,.8),(.9,.8)]:
      c=px(r['x']+r['w']*fx, r['y']+r['h']*fy)
      if sum(c)<690: continue
      d=max(abs(a-b) for a,b in zip(c,bg))
      if d>worst: worst,at=d,(fx,fy,c)
    print(f"{r['route']:20} {r['w']:5} {r['name'].split('/')[-1]:15} bg={bg} worst={worst} {at}")
