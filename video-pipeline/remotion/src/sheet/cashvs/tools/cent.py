import subprocess, numpy as np, sys
# usage: cent.py video x0 y0 x1 y1 f0 f1 [dark|red]  -> centroid of dark pixels per frame (sub-pixel), to spot 1 px steps
src=sys.argv[1]; x0,y0,x1,y1,f0,f1=map(int,sys.argv[2:8]); mode=sys.argv[8] if len(sys.argv)>8 else 'dark'
W,H=1920,1080
p=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
i=0; ys=[]; xs=[]
while True:
    buf=p.stdout.read(W*H*3)
    if len(buf)<W*H*3: break
    if f0<=i<=f1:
        a=np.frombuffer(buf,np.uint8).reshape(H,W,3)[y0:y1,x0:x1].astype(np.float32)
        if mode=='dark': w=np.clip(120-a.sum(axis=2)/3,0,None)
        else: w=np.clip(a[:,:,0]-a[:,:,1]-60,0,None)
        s=w.sum()
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
        ys.append(float((w*yy).sum()/s) if s>0 else -1); xs.append(float((w*xx).sum()/s) if s>0 else -1)
    i+=1
    if i>f1: break
p.kill()
d=np.diff(ys)
print('y centroid:', ' '.join(f'{v:.2f}' for v in ys))
print('dy per frame:', ' '.join(f'{v:+.2f}' for v in d))
print('max |dy|', float(np.abs(d).max()))
