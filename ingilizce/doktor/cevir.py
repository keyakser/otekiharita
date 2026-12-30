def cevir(alan,s):
    if alan=='ad' and s.endswith(' Şehir Hastanesi'): return s[:-len(' Şehir Hastanesi')]+' City Hospital'
    return None
