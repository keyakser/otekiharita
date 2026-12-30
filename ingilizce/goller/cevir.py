import re
AY={'Ocak':'January','Şubat':'February','Mart':'March','Nisan':'April','Mayıs':'May','Haziran':'June','Temmuz':'July','Ağustos':'August','Eylül':'September','Ekim':'October','Kasım':'November','Aralık':'December'}
# alt satırları: "Denizli, Afyonkarahisar" gibi yalnız il adları çevrilmez
ATLA={'id','alt'}
def cevir(alan,s):
    m=re.fullmatch(r'(\d{1,2}) ('+'|'.join(AY)+')',s)
    if m: return f'{AY[m[2]]} {m[1]}'
    if alan=='km' and s.startswith('Landsat'): return s
    return None
