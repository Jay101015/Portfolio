from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance, ImageChops
import numpy as np
import os; R=os.path.dirname(os.path.abspath(__file__))+'/'
src=Image.open(R+'hiker-01.jpg').convert('L')
def cut(box,keep,thr=185):
    im=src.crop(box); im=im.resize((im.width*3,im.height*3),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.0))
    a=np.asarray(im); y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]
    m=((a<thr)&keep(x,y)).astype('uint8')*255
    m=Image.fromarray(m).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    return m.crop(m.getbbox())
man=cut((1290,900,1460,1150),lambda x,y:(x>8+0.215*y)&(x<348+0.095*y)&(y<664)&(y>80))
hiker=cut((690,700,880,960),lambda x,y:(y<600+0.17*x)&(x<432)&(x>120))
jump=cut((1038,872,1170,1076),lambda x,y:x>-1,thr=118)
for n,m in (('man',man),('hiker',hiker),('jump',jump)): m.save(f'm_{n}.png'); print(n,m.size)
s=Image.new('L',(man.width+hiker.width+jump.width+40,max(man.height,hiker.height,jump.height)),60)
x=0
for m in (man,hiker,jump): s.paste(m,(x,0)); x+=m.width+20
s.save('masks.png')
BLK='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
NAVY=(19,27,43); RED=(226,35,35); W,H,BAND=1280,720,186
def F(s): return ImageFont.truetype(BLK,s)
def band(im,a,b,gap=34):
    d=ImageDraw.Draw(im); d.rectangle((0,0,W,BAND),fill='white'); d.rectangle((0,BAND-4,W,BAND+4),fill=NAVY)
    s=170
    while max(d.textlength(a,font=F(s)),d.textlength(b,font=F(s)))>612: s-=2
    wa=d.textlength(a,font=F(s)); wb=d.textlength(b,font=F(s)); x0=(W-(wa+gap+wb))/2
    d.text((x0,BAND/2-4),a,font=F(s),fill=RED,anchor='lm'); d.text((x0+wa+gap,BAND/2-4),b,font=F(s),fill=NAVY,anchor='lm')
def sky(cx,cy):
    y,x=np.mgrid[0:H,0:W]; d=np.clip(np.hypot(x-cx,(y-cy)*1.15)/900,0,1)[...,None]
    a=np.array([255,251,222.]); b=np.array([255,196,48.]); c=np.array([150,165,190.]); e=np.array([96,110,138.])
    t=np.where(d<0.33,a+(b-a)*(d/0.33),np.where(d<0.7,b+(c-b)*((d-0.33)/0.37),c+(e-c)*((d-0.7)/0.3)))
    return Image.fromarray(t.astype('uint8'))
def fig(name,h,flip=False):
    m=Image.open(f'm_{name}.png'); a=np.asarray(m).copy(); rows=(a>128).sum(1); top=int(np.argmax(rows>(40 if name=="hiker" else 4))); a[:top]=0; m=Image.fromarray(a); m=m.crop(m.getbbox()); k=h/m.height; m=m.resize((round(m.width*k),h),Image.LANCZOS)
    return ImageOps.mirror(m) if flip else m
def put(im,m,x,foot,col=NAVY): im.paste(Image.new('RGB',m.size,col),(x-m.width//2,foot-m.height),m)
def steps(variant):
    xs=[0,196,392,588,784]; tops=[672,628,584,540,496]
    im=sky(1010,360)
    ing=Image.open(R+'bars-06.jpg').convert('RGB'); k=330/ing.width; ing=ImageEnhance.Color(ing.resize((330,round(ing.height*k)),Image.LANCZOS)).enhance(1.3)
    box=(930,tops[4]-ing.height+34); im.paste(ImageChops.multiply(im.crop((box[0],box[1],box[0]+ing.width,box[1]+ing.height)),ing),box)
    d=ImageDraw.Draw(im)
    for i in range(5):
        d.rectangle((xs[i],tops[i],W,H),fill=NAVY); d.rectangle((xs[i],tops[i],xs[i+1] if i<4 else W,tops[i]+5),fill=(58,72,100))
    put(im,fig('jump',250),868,tops[4]-30)
    if variant==1:   # the 99 have turned back
        for x,i,h,fl in [(56,0,188,True),(140,0,170,True),(296,1,184,True),(488,2,176,True),(684,3,186,True)]: put(im,fig('hiker',h,fl),x,tops[i]+3)
    else:            # still climbing, a step at a time
        for x,i,h,fl in [(70,0,146,True),(146,0,136,False),(292,1,146,False),(488,2,142,True),(680,3,148,False)]: put(im,fig('hiker',h,fl),x,tops[i]+3)
    return im
im=steps(1); band(im,'99 STOP HERE.','1 GETS THIS.'); im.save('s1.png')
im=steps(1); band(im,'99 TURN BACK.','1 GETS THIS.'); im.save('s2.png')
ims=[Image.open(f's{i}.png') for i in (1,2)]
s=Image.new('RGB',(640*2+30,360+20+94+20),(120,120,120))
for i,x in enumerate(ims):
    s.paste(x.resize((640,360),Image.LANCZOS),(10+i*650,10)); s.paste(x.resize((168,94),Image.LANCZOS),(10+i*650,380))
s.save('sheet3.png')
