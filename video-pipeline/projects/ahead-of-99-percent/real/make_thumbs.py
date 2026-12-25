from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance, ImageChops
import numpy as np
import os; R=os.path.dirname(os.path.abspath(__file__))+'/'
BLK='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
NAVY=(19,27,43); RED=(226,35,35); W,H,BAND=1280,720,186
def F(s): return ImageFont.truetype(BLK,s)
def band(im,a,b,gap=34):
    d=ImageDraw.Draw(im); d.rectangle((0,0,W,BAND),fill='white'); d.rectangle((0,BAND-4,W,BAND+4),fill=NAVY)
    s=170
    while max(d.textlength(a,font=F(s)),d.textlength(b,font=F(s)))>612: s-=2
    wa=d.textlength(a,font=F(s)); wb=d.textlength(b,font=F(s)); x0=(W-(wa+gap+wb))/2
    d.text((x0,BAND/2-4),a,font=F(s),fill=RED,anchor='lm'); d.text((x0+wa+gap,BAND/2-4),b,font=F(s),fill=NAVY,anchor='lm')
def cover(im,w,h,cx=0.5,cy=0.5):
    r=max(w/im.width,h/im.height); im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
    x=round((im.width-w)*cx); y=round((im.height-h)*cy); return im.crop((x,y,x+w,y+h))
def commuters(w,h):
    im=Image.open(R+'commuters-02.jpg').convert('RGB').crop((72,585,872,1285))
    im=cover(im,w,h,0.3,0.6); g=ImageOps.grayscale(im); g=ImageEnhance.Contrast(g).enhance(1.15); g=ImageEnhance.Brightness(g).enhance(0.92)
    return ImageOps.colorize(g,(14,18,28),(232,238,248))
def gold(w,h,cx=0.45,cy=0.55):
    im=Image.open(R+'bullion-01.jpg').convert('RGB'); im=cover(im,w,h,cx,cy)
    im=ImageEnhance.Color(im).enhance(1.35); return ImageEnhance.Contrast(im).enhance(1.08)
def sunburst(w,h,cx,cy):
    y,x=np.mgrid[0:h,0:w]; d=np.hypot(x-cx,(y-cy)*1.1)/ (0.85*w); d=np.clip(d,0,1)[...,None]
    a=np.array([255,250,214]); b=np.array([255,190,40]); c=np.array([240,140,10])
    t=np.where(d<0.5,a+(b-a)*(d/0.5),b+(c-b)*((d-0.5)/0.5)); return Image.fromarray(t.astype('uint8'))
def jumper(height):
    im=Image.open(R+'hiker-01.jpg').convert('L').crop((1038,872,1170,1076))
    k=height/im.height; im=im.resize((round(im.width*k),height),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    return im.point(lambda v: 255 if v<118 else 0).filter(ImageFilter.GaussianBlur(0.8))   # the figure, as a mask
def ingots(w):
    im=Image.open(R+'bars-06.jpg').convert('RGB'); k=w/im.width; im=im.resize((w,round(im.height*k)),Image.LANCZOS)
    return ImageEnhance.Color(im).enhance(1.25)
def multiply_on(bg,fg,xy):
    box=(xy[0],xy[1],xy[0]+fg.width,xy[1]+fg.height); bg.paste(ImageChops.multiply(bg.crop(box),fg),box)
def divider(im,x): ImageDraw.Draw(im).rectangle((x-5,BAND,x+5,H),fill='white')
AH=H-BAND
# 1: the commute and the gold
im=Image.new('RGB',(W,H)); im.paste(commuters(600,AH),(0,BAND)); im.paste(gold(680,AH),(600,BAND)); divider(im,600); band(im,'99 STOP HERE.','1 GETS THIS.'); im.save('p1.png')
# 2: the commute and the one who didn't
im=Image.new('RGB',(W,H)); im.paste(commuters(600,AH),(0,BAND)); sb=sunburst(680,AH,350,170)
ing=ingots(500); multiply_on(sb,ing,(100,AH-ing.height))
m=jumper(300); sb.paste(Image.new('RGB',m.size,(30,18,8)),(350-m.width//2,6),m)
im.paste(sb,(600,BAND)); divider(im,600); band(im,'99 GAVE UP.','1 DIDN\u2019T.'); im.save('p2.png')
# 3: the gold alone
im=Image.new('RGB',(W,H)); im.paste(gold(W,AH,0.5,0.62),(0,BAND)); band(im,'99 MISS THIS.','1 DOESN\u2019T.'); im.save('p3.png')
ims=[Image.open(f'p{i}.png') for i in (1,2,3)]
s=Image.new('RGB',(640*3+40,360+20+94+20),(120,120,120))
for i,x in enumerate(ims):
    s.paste(x.resize((640,360),Image.LANCZOS),(10+i*650,10)); s.paste(x.resize((168,94),Image.LANCZOS),(10+i*650,380))
s.save('sheet2.png')
