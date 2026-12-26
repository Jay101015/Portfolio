from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance, ImageChops
import numpy as np, os
R=os.path.dirname(os.path.abspath(__file__))+'/'   # run it from a scratch folder: it writes q1.png, q2.png, sheet4.png there
BLK='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
NAVY=(19,27,43); YEL=(255,232,107); W,H=1280,720
def F(s): return ImageFont.truetype(BLK,s)
def glow(size,cx,cy,r,inner,outer):
    w,h=size; y,x=np.mgrid[0:h,0:w]; d=np.clip(np.hypot(x-cx,y-cy)/r,0,1)[...,None]
    a=np.array(inner,float); b=np.array(outer,float); return Image.fromarray((a+(b-a)*d).astype('uint8'))
def text(im,xy,s,size,fill,anchor='la',shadow=None,sw=0,sfill=None):
    d=ImageDraw.Draw(im)
    if shadow: d.text((xy[0]+shadow,xy[1]+shadow),s,font=F(size),fill=(0,0,0),anchor=anchor)
    d.text(xy,s,font=F(size),fill=fill,anchor=anchor,stroke_width=sw,stroke_fill=sfill)
def mask(name,h,flip=False):
    m=Image.open(R+f'm_{name}.png'); k=h/m.height; m=m.resize((round(m.width*k),h),Image.LANCZOS)
    return ImageOps.mirror(m) if flip else m

# 1: real stone steps, one figure at the top
def one():
    a=np.asarray(Image.open(R+'stair-02.jpg').convert('RGB')).copy()
    a[:216,190:]=a[216:218,190:].mean(0)          # the opening's lintel goes: open sky above the steps
    for y in range(0,465):                         # so do the bird and the wall beside the top step
        a[y,1262:]=a[y,1190:1260].mean(0)
    im=Image.fromarray(a).filter(ImageFilter.GaussianBlur(0.6)).crop((216,119,1920,1078)).resize((W,H),Image.LANCZOS)
    im=ImageEnhance.Color(im).enhance(0.8)
    im=ImageChops.multiply(im,glow((W,H),1000,130,820,(255,222,104),(204,212,230)))
    m=mask('jump',236); im.paste(Image.new('RGB',m.size,(12,10,10)),(1030-m.width//2,262-m.height),m)
    text(im,(60,40),'ONLY 1%',158,NAVY); text(im,(64,188),'GET HERE',118,NAVY)
    text(im,(660,470),'99% STOP',104,(255,255,255))
    return im
# 2: real people on a real staircase, light at the top
def two():
    im=Image.open(R+'stair-04.jpg').convert('RGB').crop((0,250,1866,1300)).resize((W,H),Image.LANCZOS)
    im=ImageEnhance.Contrast(im).enhance(1.15)
    im=ImageChops.multiply(im,glow((W,H),930,250,560,(255,210,60),(150,166,200)))
    sh=Image.new('L',(W,H),0); ImageDraw.Draw(sh).rectangle((0,430,760,H),fill=215); sh=sh.filter(ImageFilter.GaussianBlur(60))
    im=Image.composite(Image.new('RGB',(W,H),(8,10,16)),im,sh)
    text(im,(44,468),'WHICH ONE',112,(255,255,255)); text(im,(44,582),'ARE YOU?',112,YEL)
    return im
for n,f in (('q1',one),('q2',two)): f().save(n+'.png')
ims=[Image.open(f'q{i}.png') for i in (1,2)]
s=Image.new('RGB',(640*2+30,360+20+94+20),(120,120,120))
for i,x in enumerate(ims):
    s.paste(x.resize((640,360),Image.LANCZOS),(10+i*650,10)); s.paste(x.resize((168,94),Image.LANCZOS),(10+i*650,380))
s.save('sheet4.png')
