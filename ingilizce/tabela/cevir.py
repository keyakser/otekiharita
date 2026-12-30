"""Yer adları, kaynak başlıkları ve Vikipedi madde adları çevrilmez."""
ATLA={'w','y','c','wk','ilce','z','s','o','k','dy','h','a'}
def cevir(alan,yazi):
    if alan=='k' and yazi.startswith('tr.wikipedia: '):return 'Turkish Wikipedia: '+yazi[14:]
    if alan=='k' and yazi.startswith('en.wikipedia: '):return 'Wikipedia: '+yazi[14:]
