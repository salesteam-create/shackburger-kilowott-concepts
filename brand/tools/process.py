# Cuts and converts brand/raw assets into web-ready WebP in site/public/b
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage
R='/home/user/shackburger-kilowott-concepts/brand/raw/'
O='/home/user/shackburger-kilowott-concepts/site/public/b/'
os.makedirs(O,exist_ok=True)
sizes={}
def save(im,name,widths,q=88):
    im=im.copy()
    for w in widths:
        w=min(w,im.width); h=round(im.height*w/im.width)
        im.resize((w,h),Image.LANCZOS).save(f'{O}{name}-{w if w in widths else w}.webp','WEBP',quality=q,method=6)
    sizes[name]=[im.width,im.height,[min(w,im.width) for w in widths]]
def trim(im,pad=8):
    bb=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox()
    x0,y0,x1,y1=bb; return im.crop((max(x0-pad,0),max(y0-pad,0),min(x1+pad,im.width),min(y1+pad,im.height)))
def pieces(f,prefix,minarea=20000):
    im=Image.open(R+f).convert('RGBA'); a=np.array(im.getchannel('A'))>20
    lab,n=ndimage.label(ndimage.binary_dilation(a,iterations=6))
    out=[]
    for i,sl in enumerate(ndimage.find_objects(lab)):
        h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
        if h*w<minarea: continue
        mask=(lab[sl]==i+1)
        c=np.array(im)[sl].copy(); c[...,3]=c[...,3]*mask
        out.append(((sl[0].start//300,sl[1].start),Image.fromarray(c)))
    out.sort(key=lambda t:t[0])
    for k,(_,p) in enumerate(out): save(trim(p),f'{prefix}{k+1}',[700,350])
    return len(out)
# transparent graphics
for n,w in [('wordmark',[900,450]),('type-smash',[2400,1200]),('type-smashed',[1200,600]),('type-legende',[1400,700]),('hero-box',[1400,700]),('phone',[1100,550])]:
    save(trim(Image.open(R+n+'.png').convert('RGBA')),n,w)
for p in 'hello point talk burger spatula think wow dance peek bye'.split():
    save(trim(Image.open(R+f'pose-{p}.png').convert('RGBA')),f'pose-{p}',[900,450])
print('stickers',pieces('stickers.png','st'))
print('doodles',pieces('doodles.png','dd',6000))
print('merch',pieces('merch.png','mx'))
# photos
for n in 'pack-set bag-cup billboard storefront party tray griddle bite'.split():
    save(Image.open(R+n+'.png').convert('RGB'),n,[1600,800],82)
pt=Image.open(R+'pattern.png').convert('RGB'); pt.resize((900,900),Image.LANCZOS).save(O+'pattern.webp','WEBP',quality=80)
json.dump(sizes,open('/home/user/shackburger-kilowott-concepts/site/src/bsizes.json','w'))
