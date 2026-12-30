# ilçe adları özgün ad; yalnız 'Merkez' çevrilir
ATLA={'ilce'}
def cevir(alan,s):
    if alan=='ilce' and s.endswith(' Merkez'): return s[:-7]+' Center'
    return None
