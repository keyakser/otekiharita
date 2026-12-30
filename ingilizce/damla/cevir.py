import re
OZEL={'Fırat':'Euphrates','Dicle':'Tigris','Asi':'Orontes','Van Gölü':'Lake Van','Urmiye Gölü':'Lake Urmia','Tavşanlı ile Gediz arası':'Between Tavşanlı and Gediz','Güven Dağı':'Mount Güven',
'Suriye':'Syria','Gürcistan':'Georgia','Azerbaycan':'Azerbaijan','Ermenistan':'Armenia','Yunanistan':'Greece','Irak':'Iraq','İran':'Iran','Bulgaristan':'Bulgaria','Kuveyt':'Kuwait'}
SON=[(r' (Deresi|Dere)$','{} Creek'),(r' (Çayı|Çay|Irmağı)$','{} River'),(r' Suyu$','{} Stream'),(r' Gölü$','Lake {}'),(r' Ovası$','{} Plain'),(r' Sazlığı$','{} Marsh'),(r' Dağları$','{} Mountains')]
def cevir(alan,s):
    if alan=='baraj': return s # baraj adları olduğu gibi: Dicle Barajı -> Dicle Dam
    if s in OZEL: return OZEL[s]
    for a,f in SON:
        if re.search(a,s): return f.format(re.sub(a,'',s))
    return s if alan in('ad','sim') else None # köy adları ve eksiz akarsu adları Türkçe kalır
