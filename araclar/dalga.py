"""dalga: "Deprem kaç saniyede gelir?"  python3 araclar/dalga.py
Çıktı: kaynak/dalga/veri.json (depremler, can kaybı, faylar), kaynak/dalga/yukselti.png (R*256+G = (yükseklik+1000)/4 m), ham/dalga/sinama.json (JS süre denetimi)
Hız modeli: Kalafat, Gürbüz ve Üçer (1987), Kandilli'nin konum hesabında kullandığı katmanlı kabuk; Vp/Vs=1,73."""
import json,math,struct,zlib
from pathlib import Path
K=Path(__file__).resolve().parent.parent;H=K/'ham/dalga';C=K/'kaynak/dalga'
UST=[0,5.4,31.6,89.2];HIZ={'P':[4.5,5.91,7.8,8.3],'S':[2.6,3.42,4.51,4.8]} # km, km/sn. Son katmanın Vs'i Vp/1,73
def sure(d,h,w='P'):
    """Yüzeyde d km uzağa, h km derinlikten ilk varış (sn): doğrudan ışın ile ara yüzeylerden kırılan ışınların en erkeni (düz katman)"""
    V=HIZ[w];k=max(i for i in range(4) if h>=UST[i] and (i==0 or h>UST[i]));L=[((UST[i+1] if i<k else h)-UST[i],V[i]) for i in range(k+1)]
    vm=max(v for z,v in L if z>0) if h>0 else V[0]
    if h<=0:en=d/V[0]
    else:
        x=lambda p:sum(z*p*v/math.sqrt(max(1e-15,1-(p*v)**2)) for z,v in L);a,b=0,1/vm
        for _ in range(60):
            p=(a+b)/2
            if x(p)<d:a=p
            else:b=p
        p=(a+b)/2;en=p*d+sum(z*math.sqrt(max(0,1-(p*v)**2))/v for z,v in L)
    for j in range(k+1,4): # j'inci katmanın tepesinden kırılan ışın
        v=V[j];q=lambda z,u:z*math.sqrt(1/u**2-1/v**2);r=lambda z,u:z*u/math.sqrt(v*v-u*u);t=x0=0
        for i in range(j):
            z=UST[i+1]-UST[i];al=max(0,UST[i+1]-max(h,UST[i])) # yukarı bacak bütün katman, aşağı bacak kaynağın altı
            t+=q(z+al,V[i]);x0+=r(z+al,V[i])
        if d>=x0:en=min(en,d/v+t)
    return en
def png_oku(p):
    b=p.read_bytes();w,h=struct.unpack('>II',b[16:24]);n={2:3,6:4,0:1}[b[25]];i=8;D=b''
    while i<len(b):
        l,=struct.unpack('>I',b[i:i+4]);D+=b[i+8:i+8+l] if b[i+4:i+8]==b'IDAT' else b'';i+=l+12
    D=zlib.decompress(D);s=w*n;o=bytearray();on=bytearray(s)
    for y in range(h):
        f=D[y*(s+1)];r=bytearray(D[y*(s+1)+1:(y+1)*(s+1)])
        for i in range(s) if f else ():
            a=r[i-n] if i>=n else 0;u=on[i];c=on[i-n] if i>=n else 0
            if f==1:q=a
            elif f==2:q=u
            elif f==3:q=(a+u)//2
            else:e=a+u-c;A,B,Q=abs(e-a),abs(e-u),abs(e-c);q=a if A<=B and A<=Q else u if B<=Q else c
            r[i]=(r[i]+q)&255
        o+=r;on=r
    return w,h,n,o
def png_yaz(p,w,h,D): # RGB
    s=w*3;S=bytearray();on=bytes(s)
    for y in range(h):
        r=D[y*s:(y+1)*s];A=bytes((r[i]-(r[i-3] if i>=3 else 0))&255 for i in range(s));B=bytes((r[i]-on[i])&255 for i in range(s))
        z=lambda q:sum(min(x,256-x) for x in q);S+=(b'\1'+A) if z(A)<z(B) else (b'\2'+B);on=r
    c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d));p.write_bytes(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+c(b'IDAT',zlib.compress(bytes(S),9))+c(b'IEND',b''))
def yukselti():
    w,h,n,D=png_oku(K/'kimlik/film/sahne/g_besli_yukselti.png');W,Y=w//2,h//2;o=bytearray()
    for y in range(Y):
        for x in range(W):
            t=0
            for a in(0,1):
                for b in(0,1):i=((2*y+a)*w+2*x+b)*n;t+=D[i]*256+D[i+1]-8000
            v=max(0,round((max(-800,t/4)+1000)/4));o+=bytes((v>>8,v&255,0))
    png_yaz(C/'yukselti.png',W,Y,o);print('yükselti',W,Y,(C/'yukselti.png').stat().st_size//1024,'KB')
def main():
    C.mkdir(exist_ok=True);V=json.loads((K/'kaynak/deprem/veri.json').read_text());hs={}
    for h in V['hs']:hs.setdefault(h['i'],[]).append(h)
    q=[]
    for i,x in enumerate(V['q']):
        r=[x[0],x[9],x[10],round(x[4],1),x[5],x[6]]
        if i in hs:h=hs[i][0];r[0]=h['t'];r.append([h['y'],h['o'],h['k'],h.get('n') or 0])
        q.append(r)
    ID=['iscgem902291','usp0009d4z','usp000j9rr','us60007ewc','us6000jllz'];AD=['1939 Erzincan','1999 Gölcük','2011 Van','2020 Sivrice','2023 Pazarcık'];sec=[[next(i for i,x in enumerate(V['q']) if x[8]==u),a] for u,a in zip(ID,AD)]
    fay=[[[round(v) for v in f[0]],f[1]] for f in V['fay']]
    (C/'veri.json').write_text(json.dumps({'q':q,'fay':fay,'sec':sec},ensure_ascii=False,separators=(',',':')));print(len(q),len(fay),(C/'veri.json').stat().st_size//1024,'KB')
    (H/'sinama.json').write_text(json.dumps([[d,h,round(sure(d,h),4),round(sure(d,h,'S'),4)] for h in(0,3,5.4,8,10,17,20,31.6,40,70,120) for d in(0,1,12,40,75,130,180,260,400,700,1200)]))
    print([(d,round(sure(d,10),1),round(sure(d,10,'S'),1)) for d in(0,50,100,130,200,300,500)])
if __name__=='__main__':
    import sys
    if 'veri' not in sys.argv:C.mkdir(exist_ok=True);yukselti()
    main()
