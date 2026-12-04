import os, math, random
from PIL import Image, ImageDraw
random.seed(3)
def c(h,a=255): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(a,)
INK=c('171326'); NAVY=c('17304f'); NAVY2=c('27507a'); DEEP=c('0f1c33'); W1=c('6b4a3a'); W2=c('8a6248'); W3=c('a47a58'); W0=c('4a322c')
G1=c('2b774e'); G2=c('3fa46a'); G3=c('62c48a'); WHT=c('f4f2ea'); GRY=c('b8bccc'); GRD=c('6e6a7e'); GLD=c('ffc14d'); GLH=c('fff0b0'); RED=c('d6383c'); PNK=c('e8909c'); PKD=c('b8607c'); CY=c('70f0e8'); PUR=c('9460c0'); YEL=c('ffd23f')
ASSETS=[]
def new(w,h,col=(0,0,0,0)):
    im=Image.new('RGBA',(w,h),col); return im,ImageDraw.Draw(im)
def outline(im,col=INK):
    a=im.load(); o=im.copy(); b=o.load(); W,H=im.size
    for y in range(H):
        for x in range(W):
            if a[x,y][3]==0 and any(0<=x+i<W and 0<=y+j<H and a[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))): b[x,y]=col
    return o
def save(folder,name,im,desc,ol=False):
    if ol: im=outline(im)
    os.makedirs(folder,exist_ok=True); im.save(f'{folder}/{name}.png'); ASSETS.append((f'{folder}/{name}.png',im.size,desc)); return im
def R(d,x0,y0,x1,y1,f,o=None): d.rectangle([x0,y0,x1,y1],fill=f,outline=o)
def E(d,x0,y0,x1,y1,f,o=None): d.ellipse([x0,y0,x1,y1],fill=f,outline=o)
def P(d,pts,f,o=None): d.polygon(pts,fill=f,outline=o)
def L(d,pts,f,w=1): d.line(pts,fill=f,width=w)
def cross(d,cx,cy,s,col): R(d,cx-s//3,cy-s,cx+s//3,cy+s,col); R(d,cx-s,cy-s//3,cx+s,cy+s//3,col)
# ---------- A objects
def split(folder,name,im,box_front,desc):
    full=outline(im); front,_=new(*im.size); base=full.copy()
    front.paste(full.crop(box_front),box_front[:2]); base.paste((0,0,0,0),box_front)
    save(folder,name+'_bawah',base,desc+' - lapisan bawah'); save(folder,name+'_depan',front,desc+' - lapisan depan')
    return full
F='A_objek'
im,d=new(64,96)
R(d,3,2,60,13,W2); R(d,5,4,58,6,W3); R(d,5,12,58,88,W1); R(d,8,14,55,84,WHT); R(d,52,14,55,84,GRY)
R(d,15,18,48,32,c('d8e4f0')); R(d,17,30,46,32,GRY); R(d,8,40,55,84,G2); R(d,8,40,55,46,c('c8ecd8')); R(d,50,47,55,84,G1)
for x in(18,32,44): L(d,[(x,52),(x-3,76)],G1)
cross(d,32,64,6,WHT); R(d,3,82,60,92,W2); R(d,5,84,58,85,W3)
for x in(4,54): R(d,x,92,x+5,94,W0)
split(F,'ranjang_pasien',im,(0,80,64,96),'Ranjang pasien')
im,d=new(64,32)
R(d,2,3,61,20,c('8fa8b8')); R(d,4,5,59,8,c('b8d0dc')); R(d,2,21,61,24,GRD)
for x in(5,55): R(d,x,25,x+3,30,GRD)
R(d,8,9,21,17,WHT); L(d,[(10,12),(19,12)],GRY); L(d,[(10,14),(17,14)],GRY)
R(d,27,6,31,16,G2); R(d,28,4,30,5,WHT); R(d,34,9,38,16,c('c87830')); R(d,35,7,37,8,WHT)
E(d,42,8,56,17,GRY); E(d,45,10,53,15,GRD); L(d,[(46,19),(55,10)],WHT)
save(F,'meja_medis',im,'Meja medis',True)
im,d=new(32,32)
R(d,11,5,20,9,GRD); R(d,13,7,18,9,(0,0,0,0)); R(d,3,10,28,27,WHT); R(d,3,22,28,27,GRY); R(d,3,14,28,14,GRY)
R(d,9,13,22,25,G2); cross(d,16,19,5,WHT); R(d,5,12,7,14,GLD); R(d,24,12,26,14,GLD)
save(F,'kotak_p3k',im,'Kotak P3K',True)
im,d=new(32,64)
R(d,2,2,29,60,W2); R(d,2,2,29,6,W3); R(d,5,9,26,37,DEEP)
for y in(18,27,36):
    R(d,5,y,26,y+1,W3)
    for x,col in zip((6,11,17,22),(G3,WHT,c('c87830'),c('78c4ea'))): R(d,x,y-6,x+3,y-1,col); R(d,x+1,y-7,x+2,y-7,GRY)
L(d,[(16,9),(16,37)],W3); L(d,[(8,11),(8,15)],CY)
R(d,5,41,15,57,W1); R(d,17,41,26,57,W1); R(d,13,48,14,50,GLD); R(d,18,48,19,50,GLD); cross(d,16,4,2,G3)
R(d,3,61,6,62,W0); R(d,25,61,28,62,W0)
split(F,'lemari_obat',im,(0,0,32,40),'Lemari obat')
im,d=new(32,32)
L(d,[(23,12),(27,2)],GRY,2); R(d,26,1,28,3,RED); R(d,2,12,29,28,c('3c4a64')); R(d,2,12,29,14,c('5a6c8c'))
R(d,5,17,15,25,INK)
for y in(18,20,22,24): L(d,[(6,y),(14,y)],GRD)
R(d,18,17,27,21,G1); L(d,[(19,19),(21,19),(22,17),(23,21),(24,19),(26,19)],G3)
E(d,18,23,21,26,GLD); E(d,24,23,27,26,WHT); cross(d,9,9,2,G3)
save(F,'radio_medis',im,'Radio komunikasi medis',True)
im,d=new(32,64)
E(d,5,54,26,62,GRD); E(d,8,55,23,59,GRY); R(d,14,22,17,57,GRY); R(d,17,22,17,57,GRD)
L(d,[(15,24),(22,16)],GRD,3)
P(d,[(8,5),(24,5),(29,17),(3,17)],G2); R(d,11,2,21,5,G1); L(d,[(10,7),(6,15)],G3); E(d,6,14,26,21,GLH); E(d,10,16,22,19,WHT)
split(F,'lampu_periksa',im,(0,0,32,24),'Lampu pemeriksaan')
# ---------- B nerve
F='B_saraf'
im,d=new(32,32)
E(d,6,6,25,25,c('28b8d8')); E(d,9,9,22,22,CY); E(d,12,11,17,15,WHT)
P(d,[(17,8),(11,17),(15,17),(13,24),(21,14),(17,14),(20,8)],YEL,INK)
for x,y in((15,2),(15,28),(2,15),(28,15)): R(d,x,y,x+1,y+1,CY)
save(F,'impuls_blok',im,'Blok impuls (pemain minigame)',True)
def path(name,dirs,desc,cap=False):
    im,d=new(32,32)
    ends={'L':(0,10,21,21),'R':(10,10,31,21),'U':(10,0,21,21),'D':(10,10,21,31)}
    mask,md=new(32,32)
    for k in dirs: R(md,*ends[k],WHT)
    if cap: E(md,8,8,23,23,WHT)
    m=mask.load(); p=im.load()
    def inside(x,y): return m[min(31,max(0,x)),min(31,max(0,y))][3]>0
    for y in range(32):
        for x in range(32):
            if inside(x,y):
                edge=any(not inside(x+i,y+j) for i in(-2,-1,0,1,2) for j in(-2,-1,0,1,2) if abs(i)+abs(j)<=2)
                p[x,y]=c('28b8d8') if edge else c('1c5878')
    for k in dirs:
        for t in range(2,16,6):
            x,y={'L':(t,15),'R':(30-t,15),'U':(15,t),'D':(15,30-t)}[k]; R(d,x,y,x+1,y+1,CY)
    R(d,14,14,17,17,CY)
    if cap: E(d,11,11,20,20,CY); E(d,13,13,18,18,WHT)
    save(F,name,im,desc)
path('jalur_lurus','LR','Jalur lurus (kiri-kanan)')
path('jalur_belok','LD','Belokan (kiri-bawah)')
path('jalur_simpang3','LRD','Persimpangan tiga (kiri-kanan-bawah)')
path('jalur_simpang4','LRUD','Persimpangan empat')
path('jalur_ujung','L','Ujung jalur (terbuka ke kiri)',True)
im,d=new(32,32)
P(d,[(8,3),(23,3),(29,10),(29,22),(23,28),(8,28),(2,22),(2,10)],c('a0244c'))
P(d,[(9,6),(22,6),(26,11),(26,21),(22,25),(9,25),(5,21),(5,11)],c('e0486c'))
L(d,[(10,10),(21,21)],WHT,3); L(d,[(21,10),(10,21)],WHT,3)
save(F,'penghalang',im,'Penghalang jalur',True)
im,d=new(32,32)
E(d,9,9,22,22,GLD); E(d,12,12,19,19,GLH)
for a in range(0,360,45):
    r=math.radians(a); L(d,[(15.5+10*math.cos(r),15.5+10*math.sin(r)),(15.5+14*math.cos(r),15.5+14*math.sin(r))],YEL,2)
save(F,'ikon_cahaya',im,'Rangsangan cahaya',True)
def eye(d):
    P(d,[(6,48),(26,28),(48,22),(70,28),(90,48),(70,66),(48,72),(26,66)],WHT)
    E(d,30,29,66,65,c('3a6cb0')); E(d,39,38,57,56,INK); E(d,42,40,48,46,WHT)
    L(d,[(6,48),(26,27),(48,21),(70,27),(90,48)],c('c98a66'),6)
    for x,y in((22,29),(36,22),(48,19),(60,22),(74,29)): L(d,[(x,y),(x+(x-48)//5,y-9)],W0,3)
def neuron(d,col,hi,rev):
    cx=24 if not rev else 72
    for dx,dy in((-18,-22),(-20,4),(-10,24),(6,-26),(10,22)):
        sx=dx if not rev else -dx; L(d,[(cx,48),(cx+sx,48+dy)],col,4); E(d,cx+sx-3,45+dy,cx+sx+3,51+dy,col)
    L(d,[(cx,48),(48,48),(96-cx,48)],col,7)
    for x in(38,50,62): R(d,x-4,42,x+4,54,hi)
    E(d,cx-14,34,cx+14,62,col); E(d,cx-6,42,cx+6,54,hi)
    ex=96-cx; s=1 if not rev else -1
    for dy in(-16,0,16): L(d,[(ex-4*s,48),(ex+14*s,48+dy)],col,3); E(d,ex+14*s-4,44+dy,ex+14*s+4,52+dy,hi)
    ax=40; P(d,[(ax,14),(ax+14,14),(ax+14,9),(ax+26,18),(ax+14,27),(ax+14,22),(ax,22)] if True else [],YEL)
def brain(d,ox=0,oy=0,s=1.0):
    def q(a,b,cc,e): return (ox+a*s,oy+b*s,ox+cc*s,oy+e*s)
    for b in [(10,26,46,62),(24,14,64,50),(46,16,82,52),(60,30,88,62),(20,40,60,70),(44,38,76,68)]: E(d,*q(*b),PNK)
    E(d,*q(58,58,82,76),PKD); P(d,[(ox+a*s,oy+b*s) for a,b in((46,62),(58,62),(62,86),(52,86))],PKD)
    for pts in([(18,42),(28,36),(36,44),(32,52)],[(36,24),(44,30),(54,24)],[(60,26),(58,36),(70,40),(78,36)],[(22,58),(34,60),(44,54),(56,56),(66,50),(80,52)],[(46,36),(50,44),(60,46)]):
        L(d,[(ox+a*s,oy+b*s) for a,b in pts],PKD,max(1,int(2*s)))
im,d=new(96,96); eye(d); save(F,'ilus_mata',im,'Ilustrasi mata',True)
im,d=new(96,96); neuron(d,c('28b8d8'),CY,False); save(F,'ilus_saraf_sensorik',im,'Saraf sensorik (cyan, panah ke kanan)',True)
im,d=new(96,96); brain(d); save(F,'ilus_otak',im,'Otak',True)
im,d=new(96,96); neuron(d,G2,c('c0f0a0'),False); save(F,'ilus_saraf_motorik',im,'Saraf motorik (hijau, panah ke kanan)',True)
im,d=new(96,96)
E(d,12,26,84,80,c('f0bd8c')); 
for k in range(5): d.arc([14+k*3,24+k*6,82-k*3,74+k*3],190,350,fill=c('c8484c'),width=4)
L(d,[(16,60),(32,70),(48,73),(64,70),(80,60)],W0,3)
for x,y in((22,65),(35,72),(48,74),(61,72),(74,65)): L(d,[(x,y),(x+(x-48)//6,y+8)],W0,2)
P(d,[(42,4),(54,4),(54,10),(60,10),(48,20),(36,10),(42,10)],YEL)
save(F,'ilus_otot_kelopak',im,'Otot kelopak mata',True)
im,d=new(32,32)
L(d,[(8,3),(8,29)],GRY,2); P(d,[(10,4),(27,9),(10,16)],G2); R(d,10,6,13,13,G3); E(d,3,26,14,30,GRD)
save(F,'penanda_checkpoint',im,'Checkpoint',True)
im,d=new(32,32)
E(d,2,2,29,29,GLD); E(d,6,6,25,25,DEEP); E(d,9,9,22,22,GLD); E(d,13,13,18,18,WHT)
save(F,'penanda_tujuan',im,'Tujuan',True)
# ---------- C hormones 64x64
F='C_hormon'
def badge():
    im,d=new(64,64); E(d,1,1,62,62,NAVY); E(d,4,4,59,59,NAVY2); E(d,6,6,57,57,DEEP); return im,d
def glow(d,x,y,r): E(d,x-r-3,y-r-3,x+r+3,y+r+3,None,GLH)
im,d=badge(); brain(d,5,4,.55); E(d,27,34,37,42,GLD,INK); glow(d,32,38,5); save(F,'ikon_hipotalamus',im,'Hipotalamus (titik emas pada otak)',True)
im,d=badge(); R(d,16,12,48,20,PNK); R(d,29,20,34,34,PKD); E(d,19,31,35,50,GLD,INK); E(d,31,33,45,48,c('e89830'),INK); E(d,23,35,28,40,GLH); save(F,'ikon_hipofisis',im,'Kelenjar hipofisis (menggantung pada tangkai)',True)
im,d=badge(); E(d,18,22,46,54,c('a0485c'),INK); E(d,36,30,52,46,DEEP); P(d,[(18,27),(27,10),(36,13),(45,27),(32,22)],GLD,INK); L(d,[(27,15),(24,22)],GLH,2); save(F,'ikon_adrenal',im,'Kelenjar adrenal (emas, di atas ginjal)',True)
im,d=new(64,64); R(d,6,2,57,61,WHT); R(d,6,2,57,13,G2); R(d,6,56,57,61,GRY); cross(d,32,7,4,WHT)
def hexa(x,y,r,n=6): P(d,[(x+r*math.cos(math.radians(360/n*i-90)),y+r*math.sin(math.radians(360/n*i-90))) for i in range(n)],c('c8ecd8'),G1)
hexa(18,43,8); hexa(31,43,8); hexa(38,31,8); hexa(48,23,7,5)
for x,y in((12,36),(49,13),(18,30)): E(d,x-2,y-2,x+2,y+2,RED)
save(F,'kartu_kortisol',im,'Simbol hormon kortisol (skematis, bukan struktur kimia akurat)',True)
im,d=new(64,32); P(d,[(4,11),(40,11),(40,3),(60,16),(40,28),(40,20),(4,20)],GLD); R(d,6,13,40,14,GLH); save(F,'panah_penghubung',im,'Panah ke kanan; rotasi untuk arah lain',True)
# ---------- D antibiotics 192x128
F='D_antibiotik'
def station():
    im,d=new(192,128); R(d,2,2,189,125,NAVY); R(d,6,6,185,121,c('223f66')); R(d,6,98,185,121,W1); R(d,6,98,185,102,W3); return im,d
def flask(d,x,y,col):
    P(d,[(x+8,y),(x+18,y),(x+18,y+16),(x+28,y+40),(x-2,y+40),(x+8,y+16)],c('c8e4f0'),INK); P(d,[(x+5,y+24),(x+21,y+24),(x+27,y+39),(x-1,y+39)],col); R(d,x+6,y-3,x+20,y,GRY,INK)
im,d=station()
R(d,14,16,70,46,DEEP,INK); R(d,16,18,68,20,W2)
for x in(20,36,52): flask(d,x,24,c('62c48a')) if False else R(d,x,28,x+10,45,G3,INK)
E(d,56,50,150,106,c('c8e4f0'),INK); E(d,62,54,144,100,c('e8d8a0'),INK)
for x,y,r in((90,72,17),(120,82,11),(112,64,7)):
    E(d,x-r,y-r,x+r,y+r,WHT); E(d,x-r+3,y-r+3,x+r-3,y+r-3,c('4c9c84')); E(d,x-r//3,y-r//3,x+r//3,y+r//3,c('78c4a8'))
    for _ in range(r): R(d,x+random.randint(-r//2,r//2),y+random.randint(-r//2,r//2),*[0,0],None) if False else d.point((x+random.randint(-r//2,r//2),y+random.randint(-r//2,r//2)),fill=G1)
flask(d,153,60,GLD)
save(F,'1_penicillium_lab',im,'Koloni Penicillium pada cawan petri di laboratorium')
im,d=station()
for x in(22,82):
    R(d,x,30,x+40,94,GRY,INK); E(d,x,20,x+40,40,WHT,INK); R(d,x+4,36,x+10,90,WHT); E(d,x+11,50,x+29,68,DEEP,INK); E(d,x+14,53,x+26,65,GLD)
    R(d,x+6,94,x+10,100,GRD); R(d,x+30,94,x+34,100,GRD)
L(d,[(42,20),(42,13),(160,13),(160,40)],G3,4); L(d,[(62,80),(82,80)],G3,4)
R(d,138,40,176,98,c('3c4a64'),INK); R(d,143,46,171,64,DEEP); L(d,[(145,60),(151,52),(158,56),(169,48)],G3,2)
for i,col in enumerate((G3,GLD,RED)): E(d,143+i*11,74,150+i*11,81,col,INK)
save(F,'2_fasilitas_produksi',im,'Fasilitas produksi terkontrol (tangki dan panel pantau)')
im,d=station()
R(d,40,12,64,100,c('c8e4f0'),INK)
for y,col in((30,c('e8d8a0')),(48,c('c87830')),(66,GLD),(82,c('d8d0c0'))): R(d,43,y,61,y+14,col)
P(d,[(44,100),(60,100),(54,108),(50,108)],GRY,INK); L(d,[(70,60),(106,60)],YEL,4); P(d,[(104,52),(118,60),(104,68)],YEL,INK)
flask(d,132,60,WHT); 
for x,y in((139,88),(147,93),(143,82),(152,86)): R(d,x,y,x+3,y+3,CY)
R(d,12,20,24,100,GRD,INK); R(d,24,34,40,37,GRD)
save(F,'3_pemurnian',im,'Pemisahan dan pemurnian (kolom berlapis ke labu)')
im,d=station()
R(d,20,22,92,96,WHT,INK); R(d,42,16,70,26,GRD,INK)
for y in(38,56,74): R(d,28,y,40,y+11,c('c8ecd8'),INK); L(d,[(30,y+5),(33,y+8),(39,y),],G1,2); R(d,47,y+3,82,y+5,GRY)
E(d,104,26,156,78,c('c8e4f0'),INK); E(d,110,32,150,72,NAVY2,INK); L(d,[(148,72),(174,98)],W2,8)
P(d,[(130,38),(144,44),(141,60),(130,68),(119,60),(116,44)],G2,INK); L(d,[(123,52),(128,58),(138,45)],WHT,3)
save(F,'4_pemeriksaan_mutu',im,'Pemeriksaan mutu dan keamanan')
im,d=station()
R(d,26,34,86,100,WHT,INK); R(d,26,34,86,48,G2,INK); cross(d,56,72,14,G2); R(d,34,90,78,93,GRY)
R(d,98,52,124,100,c('c87830'),INK); R(d,101,42,121,52,WHT,INK); R(d,102,66,120,86,WHT); cross(d,111,76,6,G2)
R(d,132,62,178,100,GRY,INK)
for y in(70,86):
    for x in(139,153,167): E(d,x-4,y-5,x+5,y+5,WHT,INK); R(d,x-3,y,x+4,y+3,RED)
save(F,'5_obat_kemasan',im,'Antibiotik dalam kemasan')
im,d=station(); R(d,6,98,185,121,c('223f66'))
def pill(x0,y0,x1,y1,f): d.rounded_rectangle([x0,y0,x1,y1],radius=(y1-y0)//2,fill=f,outline=INK)
pill(24,30,150,98,GLD); pill(31,37,143,91,c('8a5cb0')); pill(36,42,138,86,c('c8a0e0'))
L(d,[(60,64),(70,54),(82,70),(94,56),(104,70),(116,60)],PUR,3)
for x,y in((50,72),(66,78),(98,50),(122,74),(80,50)): E(d,x,y,x+4,y+4,PUR)
L(d,[(150,64),(160,58),(168,68),(178,60),(184,66)],G3,2)
L(d,[(92,14),(92,31)],WHT,2); E(d,88,29,96,37,WHT,INK); R(d,60,12,92,15,WHT)
save(F,'6_bakteri_dinding_sel',im,'Bakteri; lapisan emas luar = dinding sel')
im,d=new(192,128); R(d,40,8,151,122,W2,INK); R(d,48,18,143,116,WHT,INK); R(d,76,3,115,18,GRY,INK)
R(d,56,26,76,46,G2,INK); cross(d,66,36,7,WHT)
for y in(30,38): R(d,84,y,134,y+3,GRD)
for y in(56,66,76,86): R(d,56,y,134,y+2,GRY)
L(d,[(56,103),(68,103),(73,94),(79,110),(85,103),(104,103)],RED,2); E(d,114,94,132,112,None,G1); L(d,[(118,103),(122,107),(129,98)],G1,2)
save(F,'7_kartu_laporan_medis',im,'Kartu laporan tenaga medis')
# ---------- E UI
F='E_ui'
def frame(w,h,fill,edge=W2,hi=W3,corner=True):
    im,d=new(w,h); R(d,2,0,w-3,h-1,INK); R(d,0,2,w-1,h-3,INK); R(d,2,2,w-3,h-3,edge); R(d,4,2,w-5,3,hi); R(d,8,8,w-9,h-9,INK); R(d,10,10,w-11,h-11,fill)
    if corner:
        for x in(3,w-9):
            for y in(3,h-9): R(d,x,y,x+5,y+5,GLD,INK); R(d,x+1,y+1,x+2,y+2,GLH)
    return im,d
im,d=frame(832,480,DEEP); R(d,16,16,815,63,NAVY2); R(d,16,64,815,67,G2); save(F,'panel_quest',im,'Panel utama; pita judul y16-63, isi x24-807 y80-455')
im,d=frame(912,168,c('132642')); save(F,'panel_dialog',im,'Panel dialog; isi x24-887 y24-143')
im,d=frame(240,304,c('e8e0cc'),G2,G3,False); R(d,10,10,229,45,G1); R(d,10,46,229,47,INK); save(F,'kartu_info',im,'Kartu informasi; judul y10-45, isi x20-219 y60-283')
for n,fill,edge,hi,desc in(('tombol_normal',G1,W2,W3,'normal'),('tombol_hover',G2,GLD,GLH,'hover'),('tombol_disabled',c('4a4e60'),c('6e6a7e'),c('8d879a'),'disabled')):
    im,d=frame(192,48,fill,edge,hi,False)
    if n!='tombol_disabled': R(d,12,11,179,13,G3 if n=='tombol_normal' else c('a0e8b8'))
    save(F,n,im,'Tombol '+desc)
def icon(n,col,draw,desc):
    im,d=new(32,32); E(d,2,2,29,29,col); d.arc([4,4,27,27],180,300,fill=WHT); draw(d); save(F,n,im,desc,True)
icon('ikon_benar',G2,lambda d:L(d,[(8,16),(13,22),(23,10)],WHT,4),'Benar')
icon('ikon_salah',RED,lambda d:(R(d,14,7,17,19,WHT),R(d,14,22,17,25,WHT)),'Salah')
icon('ikon_kembali',NAVY2,lambda d:P(d,[(7,15),(16,7),(16,12),(24,12),(24,19),(16,19),(16,24)],WHT),'Kembali')
icon('ikon_lanjut',NAVY2,lambda d:P(d,[(24,15),(15,7),(15,12),(7,12),(7,19),(15,19),(15,24)],WHT),'Lanjut')
icon('ikon_tutup',W2,lambda d:(L(d,[(10,10),(21,21)],WHT,4),L(d,[(21,10),(10,21)],WHT,4)),'Tutup')
sheet,_=new(128,32)
for i,o in enumerate((0,1,2,1)):
    im,d=new(32,32)
    P(d,[(15,3-o+2),(24,14-o),(16,25-o),(15,25-o),(7,14-o),(16,3-o+2)],GLD); R(d,14,10-o,17,16-o,INK); R(d,14,19-o,17,21-o,INK)
    im=outline(im); im=outline(im,GLH if o else YEL); 
    E(ImageDraw.Draw(im),11,28,20,30,c('ffd23f'))
    sheet.paste(im,(i*32,0))
save(F,'penanda_interaksi_sheet',sheet,'Spritesheet 4 frame 32x32, penanda menyala')
im,d=frame(480,48,DEEP,W2,W3,False); save(F,'progress_bingkai',im,'Bingkai progress; ruang isi x12-467 y12-35')
im,d=new(456,24); R(d,0,0,455,23,G2); R(d,0,0,455,5,G3); R(d,0,19,455,23,G1); save(F,'progress_isi',im,'Isi progress; tempel di (12,12) lalu crop sesuai nilai')
for n,fill,rim,desc in(('checkpoint_kosong',DEEP,GRD,'belum tercapai'),('checkpoint_aktif',NAVY2,GLD,'sedang aktif'),('checkpoint_selesai',G2,GLD,'selesai')):
    im,d=new(32,32); P(d,[(15,2),(16,2),(29,15),(29,16),(16,29),(15,29),(2,16),(2,15)],rim); P(d,[(15,7),(16,7),(24,15),(24,16),(16,24),(15,24),(7,16),(7,15)],fill)
    if 'selesai' in n: L(d,[(11,16),(14,19),(21,12)],WHT,2)
    save(F,n,im,'Checkpoint '+desc,True)
# ---------- F backgrounds
F='F_cutscene'
def room(wall,wall2):
    im,d=new(960,600,wall)
    for x in range(0,960,64): L(d,[(x,0),(x,380)],wall2,4)
    R(d,0,0,959,35,W0); R(d,0,36,959,43,W2)
    for x in range(40,960,220): R(d,x,0,x+23,383,W1,INK); R(d,x+4,0,x+7,383,W2)
    R(d,0,384,959,599,c('4a342e'))
    for y in range(400,600,28):
        L(d,[(0,y),(959,y)],c('382824'),3)
        for x in range((y*7)%160,960,190): L(d,[(x,y),(x,y+28)],c('382824'),3)
    R(d,0,374,959,390,W2,INK); return im,d
def porthole(d,x,y,r=44):
    E(d,x-r-10,y-r-10,x+r+10,y+r+10,c('c89a50'),INK); E(d,x-r,y-r,x+r,y+r,DEEP,INK)
    d.chord([x-r+1,y-r+1,x+r-1,y+r-1],20,160,fill=NAVY2)
    for dx,dy in((-20,-18),(12,-26),(24,-6),(-4,-8)): R(d,x+dx,y+dy,x+dx+2,y+dy+2,WHT)
def lantern(im,x,y):
    g,gd=new(960,600)
    for r,a in((150,16),(105,22),(66,30),(36,44)): lay,ld=new(960,600); E(ld,x-r,y-r,x+r,y+r,c('ffb050',a)); im.alpha_composite(lay)
    d=ImageDraw.Draw(im); L(d,[(x,43),(x,y-24)],INK,3); R(d,x-16,y-24,x+15,y-17,W0,INK); R(d,x-12,y-16,x+11,y+16,GLD,INK); R(d,x-5,y-9,x+4,y+9,GLH); R(d,x-16,y+17,x+15,y+23,W0,INK)
im,d=room(c('223250'),c('1b2842'))
porthole(d,150,170); porthole(d,810,170)
def bunk(x,y,col):
    R(d,x,y-70,x+14,y+135,W2,INK); R(d,x+236,y-70,x+250,y+135,W2,INK)
    for yy in(y,y+90):
        R(d,x+14,yy,x+235,yy+26,col,INK); R(d,x+20,yy-14,x+76,yy,WHT,INK); R(d,x+14,yy+26,x+235,yy+38,W1,INK)
bunk(60,250,c('3c5c8c')); bunk(650,250,c('2b774e'))
R(d,400,290,560,306,W3,INK); R(d,412,306,426,384,W1,INK); R(d,534,306,548,384,W1,INK); R(d,440,268,462,290,GRY,INK); R(d,490,276,530,290,c('c87830'),INK)
R(d,398,110,562,200,W1,INK); 
for x in(414,462,510): R(d,x,126,x+34,186,c('3a4c6c'),INK); R(d,x+8,118,x+26,126,GRY,INK)
lantern(im,330,130); lantern(im,630,130); save(F,'bg_ruang_awak_malam',im.convert('RGB').convert('RGBA'),'Latar ruang awak, malam')
im,d=room(c('2c4a56'),c('243e4a'))
porthole(d,480,160,40)
R(d,70,110,230,374,W2,INK); R(d,84,126,216,270,DEEP,INK)
for y in(170,218,266):
    R(d,84,y,216,y+5,W3)
    for i,x in enumerate(range(94,200,26)): R(d,x,y-30,x+16,y-1,(G3,WHT,c('c87830'),c('78c4ea'))[i%4],INK)
R(d,84,286,148,362,W1,INK); R(d,152,286,216,362,W1,INK)
R(d,290,300,306,384,W2,INK); R(d,306,320,590,350,WHT,INK); R(d,314,300,380,320,c('d8e4f0'),INK); R(d,390,312,590,350,G2,INK); R(d,306,350,590,368,W1,INK); R(d,590,284,606,384,W2,INK)
R(d,660,290,890,308,c('8fa8b8'),INK); R(d,674,308,688,384,GRD,INK); R(d,862,308,876,384,GRD,INK)
R(d,690,240,780,290,c('3c4a64'),INK); R(d,700,250,736,280,INK); R(d,744,250,770,262,G1); L(d,[(768,240),(786,200)],GRY,4); R(d,806,254,866,290,WHT,INK); cross(d,836,272,12,G2)
R(d,690,90,850,190,WHT,INK); cross(d,770,140,32,G2)
lantern(im,360,140); lantern(im,615,140); save(F,'bg_ruang_kesehatan',im.convert('RGB').convert('RGBA'),'Latar ruang kesehatan, lampu hangat')
im,d=new(960,600,c('2e4668'))
for x in range(0,960,48): L(d,[(x,0),(x,383)],c('375276'),2)
for y in range(0,384,48): L(d,[(0,y),(959,y)],c('375276'),2)
R(d,0,384,959,599,c('333a50'))
for x in range(0,960,80): L(d,[(x,384),(x,599)],c('2a3044'),2)
for y in range(430,600,52): L(d,[(0,y),(959,y)],c('2a3044'),2)
R(d,60,70,340,200,W1,INK)
for y in(125,190):
    R(d,66,y,334,y+7,W3)
    for i,x in enumerate(range(80,310,46)): R(d,x,y-38,x+24,y-1,(G3,GLD,c('78c4ea'),PUR,WHT)[i],INK); R(d,x+6,y-46,x+18,y-38,GRY,INK)
R(d,390,60,610,220,WHT,INK); E(d,425,90,515,180,c('e8d8a0'),INK); E(d,450,112,495,157,c('4c9c84'),WHT)
for y in(100,125,150): R(d,535,y,585,y+7,GRY)
R(d,660,100,880,374,GRY,INK); R(d,680,120,860,250,DEEP,INK); E(d,740,150,800,210,G1,INK); R(d,680,270,860,280,GRD)
for i,col in enumerate((G3,GLD,RED)): E(d,690+i*34,300,712+i*34,322,col,INK)
R(d,40,280,620,304,c('8fa8b8'),INK)
for x in(60,320,584): R(d,x,304,x+18,384,GRD,INK)
for x,col in((90,G3),(160,GLD),(500,c('78c4ea'))): flask(d,x,238,col)
R(d,300,262,380,280,GRD,INK); L(d,[(330,262),(350,210),(320,190)],c('3c4a64'),14); R(d,306,178,332,200,INK); R(d,320,240,372,248,GRY,INK)
R(d,0,374,959,386,c('5a6c8c'),INK)
save(F,'bg_laboratorium',im,'Latar laboratorium edukatif')
# ---------- preview
from PIL import ImageFont
rows=[];x=y=10;rh=0;pos=[]
for path_,sz,_ in ASSETS:
    s=0.34 if sz[0]>=900 and sz[1]==600 else (0.4 if sz[0]>=800 else (1 if sz[0]>=96 else 2))
    w,h=int(sz[0]*s),int(sz[1]*s); cw=max(w,len(os.path.basename(path_))*6)+14
    if x+cw>1200: x=10;y+=rh+28;rh=0
    pos.append((path_,x,y,w,h)); x+=cw; rh=max(rh,h)
pv,d=new(1200,y+rh+30,c('34303c'))
for p_,x,y,w,h in pos:
    pv.alpha_composite(Image.open(p_).resize((w,h),Image.NEAREST),(x,y)); d.text((x,y+h+4),os.path.basename(p_)[:-4],fill=WHT)
pv.convert('RGB').save('preview.png')
import json
json.dump(ASSETS,open('assets.json','w'))
