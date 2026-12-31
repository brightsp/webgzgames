"""Slices raw art into game sheets and traces the path.  usage: pack_assets.py <raw_dir> <dev_art_dir>
A generated sheet in <raw_dir> always wins over the development sheet with the same name."""
import sys,os,json,colorsys
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
from scipy import ndimage as nd
RAW,DEV=sys.argv[1:3];A='assets/sprites/';U='assets/ui/';man={}
def clean(im):
    a=np.array(im.convert('RGBA'));al=a[...,3].copy();al[al<26]=0
    lab,n=nd.label(al>0,structure=np.ones((3,3)))
    if n:
        sz=nd.sum(al>0,lab,range(1,n+1));bad=np.isin(lab,1+np.where(sz<60)[0]);al[bad]=0
    a[...,3]=al;a[al==0,:3]=0;return Image.fromarray(a)
def save(im,name,q=90): im.save(name+'.webp',quality=q,method=4,alpha_quality=95)
def sheet_ai(name,src,rows,fh):
    im=clean(Image.open(src));a=np.array(im)[...,3]>40;W,H=im.size
    # assign every blob to the grid cell holding its centre, so poses that lean over a cell edge stay whole
    lab,n=nd.label(nd.binary_dilation(a,iterations=3));cells=[[] for _ in range(4*rows)]
    com=nd.center_of_mass(a,lab,range(1,n+1));sz=nd.sum(a,lab,range(1,n+1))
    main={}
    for i,(y,x) in enumerate(com):
        c=min(rows-1,int(y/(H/rows)))*4+min(3,int(x/(W/4)));cells[c].append(i+1)
    fr=[]
    for c in cells:
        m=np.isin(lab,c);arr=np.array(im);arr[~m]=0;f=Image.fromarray(arr)
        big=max(c,key=lambda i:sz[i-1]);yy,xx=np.where(np.logical_and(lab==big,a));bot=yy.max();h=bot-yy.min()
        k=yy>bot-h*.16;ax=(xx[k].min()+xx[k].max())/2;fr.append((f,ax,bot,f.getbbox(),h))
    L=max(f[1]-f[3][0] for f in fr)+6;Rr=max(f[3][2]-f[1] for f in fr)+6;T=max(f[2]-f[3][1] for f in fr)+6;B=max(f[3][3]-f[2] for f in fr)+6
    s=fh/fr[0][4];cw,ch=int((L+Rr)*s),int((T+B)*s);o=Image.new('RGBA',(cw*4,ch*rows))
    for i,(f,ax,bot,_,_) in enumerate(fr):
        x0,y0=int(ax-L),int(bot-T);c=f.crop((x0,y0,x0+int(L+Rr),y0+int(T+B))).resize((cw,ch),Image.LANCZOS);o.paste(c,(i%4*cw,i//4*ch))
    return o,dict(fw=cw,fh=ch,ax=round(L*s,1),ay=round(T*s,1),h=fh)
def sheet_dev(name,src,rows,k):
    im=Image.open(src);cw,ch=int(340*k),int(370*k);o=im.resize((cw*4,ch*rows),Image.LANCZOS)
    b=o.crop((0,0,cw,ch)).getbbox();return o,dict(fw=cw,fh=ch,ax=round((14+150)*k,1),ay=round((60+250)*k,1),h=round((60+250)*k-b[1],1))
def evolve(o,hue,sat):
    a=np.array(o).astype(float);al=a[...,3]/255;hsv=np.array(o.convert('RGB').convert('HSV')).astype(int);hsv[...,0]=(hsv[...,0]+hue)%256;hsv[...,1]=np.clip(hsv[...,1]*sat,0,255)
    c=np.array(Image.fromarray(hsv.astype('uint8'),'HSV').convert('RGB')).astype(float)
    ring=np.clip(nd.gaussian_filter(nd.grey_dilation(al,footprint=np.hypot(*np.mgrid[-5:6,-5:6])<=5),.8),0,1);edge=np.clip(nd.gaussian_filter(nd.grey_dilation(al,footprint=np.hypot(*np.mgrid[-7:8,-7:8])<=7),.8),0,1)
    out=np.zeros_like(a);sh=np.linspace(0,1,out.shape[0])[:,None]
    rgb=np.where((ring>.5)[...,None],[255,206,58],[122,68,0]);rgb=rgb*(1-al[...,None])+c*al[...,None]
    out[...,:3]=rgb;out[...,3]=np.maximum(edge,al)*255;return Image.fromarray(out.clip(0,255).astype('uint8'))
EV={'pea':(22,1.12),'sun':(-9,1.15),'ice':(20,1.2),'chomp':(18,1.15)}
for n in EV:
    o,m=sheet_ai(n+'1',f'{RAW}/{n}1.png',3,230);save(o,A+n+'1');man[n+'1']=dict(m,src=A+n+'1.webp')
    if os.path.exists(f'{RAW}/{n}2.png'):o2,m2=sheet_ai(n+'2',f'{RAW}/{n}2.png',3,240)
    else:o2,m2=evolve(o,*EV[n]),dict(m)
    save(o2,A+n+'2');man[n+'2']=dict(m2,src=A+n+'2.webp')
    f=o.crop((0,0,m['fw'],m['fh']));f=f.crop(f.getbbox());s=max(f.size);q=Image.new('RGBA',(s+8,s+8));q.paste(f,((s+8-f.width)//2,(s+8-f.height)//2));save(q.resize((180,180),Image.LANCZOS),U+'unit_'+n)
for n,rows,k in (('ant',3,.62),('redant',3,.62),('cater',3,.68),('beetle',3,.72),('queen',4,1),('hero',4,.8)):
    if os.path.exists(f'{RAW}/{n}.png'):o,m=sheet_ai(n,f'{RAW}/{n}.png',rows,{'queen':300,'hero':210}.get(n,150))
    else:o,m=sheet_dev(n,f'{DEV}/{n}.png',rows,k)
    save(o,A+n);man[n]=dict(m,src=A+n+'.webp')
    f=o.crop((0,0,m['fw'],m['fh']));f=f.crop(f.getbbox());s=max(f.size);q=Image.new('RGBA',(s+8,s+8));q.paste(f,((s+8-f.width)//2,(s+8-f.height)//2));save(q.resize((180,180),Image.LANCZOS),U+'unit_'+n)
for n in ['platform','platform_gold','tunnel','heart','heart_bad']+[f[:-4] for f in os.listdir(DEV) if f.startswith('fx_') and f.endswith('.png')]:
    im=Image.open(f'{DEV}/{n}.png');k=.8 if not n.startswith('fx') else .75;im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS);save(im,A+n);man[n]=dict(src=A+n+'.webp',w=im.width,h=im.height)
for f in os.listdir(DEV):
    if f.startswith('ic_') and f.endswith('.png'):save(Image.open(f'{DEV}/{f}').resize((128,128),Image.LANCZOS),U+f[:-4])
# ---- background: base + top/bottom decor layers that slide into view on ultra-wide screens
bg=Image.open(f'{RAW}/bg_v1.png').convert('RGB');W,H=bg.size;K=2280/W
def up(i):return i.resize((2280,round(H*K)),Image.LANCZOS)
big=up(bg).filter(ImageFilter.UnsharpMask(2,70,2));save(big,A+'bg',88)
def layer(cut,top):
    xs=np.arange(W);c=np.interp(xs,*zip(*cut));yy=np.arange(H)[:,None];d=(c-yy) if top else (yy-c);m=np.clip(d/16+.5,0,1)
    l=big.convert('RGBA');l.putalpha(up(Image.fromarray((m*255).astype('uint8'))));return l
top=[(0,215),(110,212),(130,190),(400,186),(560,204),(700,200),(735,172),(1090,166),(1180,176),(1240,196),(1440,206),(1510,206),(1600,226),(1672,240)]
bot=[(0,632),(90,640),(170,690),(230,752),(310,770),(420,830),(620,840),(720,832),(840,850),(1000,820),(1090,776),(1210,766),(1330,740),(1420,730),(1580,696),(1600,640),(1672,632)]
t=layer(top,True);t=t.crop((0,0,2280,round(260*K)));save(t,A+'bg_top',88)
y0=round(620*K);b=layer(bot,False);b=b.crop((0,y0,2280,b.height));save(b,A+'bg_bottom',88)
man['bg']=dict(src=A+'bg.webp',w=2280,h=big.height);man['bg_top']=dict(src=A+'bg_top.webp',w=2280,h=t.height,y=0);man['bg_bottom']=dict(src=A+'bg_bottom.webp',w=2280,h=b.height,y=y0)
# ---- trace the painted path: distance transform ridge between its two ends
a=np.array(bg).astype(int);r,g,bl=a[...,0],a[...,1],a[...,2]
mask=(r>190)&(g>120)&(g<215)&(bl<150)&(r-g>25)&(r-bl>70);mask=nd.binary_closing(mask,iterations=5);lab,n=nd.label(mask);mask=nd.binary_fill_holes(lab==1+np.argmax(nd.sum(mask,lab,range(1,n+1))));mask=nd.binary_opening(mask,iterations=6)
dt=nd.distance_transform_edt(mask);print('path half width px',dt.max()*K)
import heapq
s=(375,130);e=(393,1548);cost=1+ (np.maximum(0,dt.max()-dt))**2*.6;D=np.full(mask.shape,1e18);prev={};D[s]=0;q=[(0,s)]
while q:
    d,u=heapq.heappop(q)
    if u==e:break
    if d>D[u]:continue
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            v=(u[0]+dy,u[1]+dx)
            if (dy or dx) and mask[v]:
                nd_=d+cost[v]*(1.414 if dy and dx else 1)
                if nd_<D[v]:D[v]=nd_;prev[v]=u;heapq.heappush(q,(nd_,v))
P=[e]
while P[-1]!=s:P.append(prev[P[-1]])
P=np.array(P[::-1],float)[:,::-1]*K;P=nd.gaussian_filter1d(P,22,axis=0,mode='nearest');P=P[::14]
L=np.hypot(*np.diff(P,axis=0).T).sum();print('path points',len(P),'length',L)
open('js/data/path.js','w').write('/* Traced from the painted background by tools/pack_assets.py. */\n(function (BD) { BD.data.path = '+json.dumps(np.round(P,1).tolist())+'; })(globalThis.BD);\n')
open('js/data/manifest.js','w').write('/* Generated by tools/pack_assets.py. */\n(function (BD) { BD.data.sprites = '+json.dumps(man,indent=1)+'; })(globalThis.BD);\n')
np.save(DEV+'/path.npy',P)
