import json,pathlib
S=json.loads((pathlib.Path(__file__).parent/'sozluk.json').read_text())
ATLA={'ara'}
def cevir(alan,yazi):
    # arama metni: "ilçe nereye"
    if alan=='ara':
        for k in sorted((k for k in S if isinstance(S[k],str)),key=len,reverse=True):
            if yazi.endswith(' '+k):return yazi[:-len(k)]+S[k]
    return None
