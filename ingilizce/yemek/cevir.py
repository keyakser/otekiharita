import re
ATLA={'ad','diger','ic','pdf','id','no','ci','ara'}
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
W=r'[A-ZÇĞİÖŞÜÂ][\wçğıöşüâ]+'
def liste(s):
    L=re.split(r', | ve ',s); return ', '.join(L[:-1])+(' and ' if len(L)>1 else '')+L[-1]
def sin(s):
    for p,f in [(fr'({W}) il(?:i| sınırları|i sınırları| il sınırları|i ili)?',lambda m:f'{m[1]} province'),
        (fr'({W}) ili ve ilçeleri',lambda m:f'{m[1]} province and its districts'),
        (fr'({W})',lambda m:m[1]),
        (fr'({W}) (?:ili,? |ilinin |İli )?(Merkez|{W}) [İi]lçesi',lambda m:f'{"Central" if m[2]=="Merkez" else m[2]} district, {m[1]}'),
        (fr'({W}) ili,? ((?:{W}(?:, | ve ))+{W}) [İi]lçeleri',lambda m:f'{liste(m[2])} districts, {m[1]}')]:
        m=re.fullmatch(p,s)
        if m: return f(m)
def kurum(s):
    n=s
    R=[(r'(.+) Ticaret [Vv]e Sanayi Odası( ?Başkanlığı)?',r'\1 Chamber of Commerce and Industry'),(r'(.+) Ticaretve Sanayi Odası( ?başkanlığı)?',r'\1 Chamber of Commerce and Industry'),
       (r'(.+) Ticaret ve Sanayii Odası',r'\1 Chamber of Commerce and Industry'),(r'(.+) Ticaret Odası',r'\1 Chamber of Commerce'),(r'(.+) (Ticaret Borsası|Tic\.borsası)',r'\1 Commodity Exchange'),
       (r'(.+) Büyükşehir ?[Bb]elediyesi( Başkanlığı| Başkanlığı)?',r'\1 Metropolitan Municipality'),(r'(.+) Büyükşehir Belediye Başkanlığı',r'\1 Metropolitan Municipality'),
       (r'(.+?) ?Belediye ?(si)?( ?[Bb]aşkanlığı)?',r'\1 Municipality'),(r'(.+) Valiliği',r'\1 Governor’s Office'),(r'(.+) Kaymakamlığı',r'\1 District Governor’s Office'),
       (r'(.+) İlçe Tarım [Vv]e Orman Müdürlüğü',r'\1 District Directorate of Agriculture and Forestry'),(r'(.+) İl Kültür ve Turizm Müdürlüğü',r'\1 Provincial Directorate of Culture and Tourism'),
       (r'(.+?) (İl )?Bilim,? Sanayi ve Teknoloji( İl)? Müdürlüğü',r'\1 Provincial Directorate of Science, Industry and Technology'),(r'(.+) İl Özel İdaresi',r'\1 Provincial Special Administration')]
    for p,r in R:
        m=re.fullmatch(p,s)
        if m: return m.expand(r)
def cevir(alan,s):
    if alan=='ta':
        m=re.fullmatch(r'(\d{1,2}) (\w+) (\d{4})',s)
        return f'{AY[m[2]]} {m[1]}, {m[3]}' if m else None
    if alan=='sin': return sin(s)
    if alan=='yap': return kurum(s)
    return None
