import re
ATLA={'ara','yr','alt','sag','yerler'}
AY=dict(zip('Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(),'January February March April May June July August September October November December'.split()))
A='|'.join(AY)
def tarih(s):
    m=re.fullmatch(rf'(\d{{1,2}}) ({A}) (\d{{4}})',s)
    if m:return f'{AY[m[2]]} {m[1]}, {m[3]}'
    m=re.fullmatch(rf'({A}) (\d{{4}})',s)
    if m:return f'{AY[m[1]]} {m[2]}'
def cevir(alan,s):
    t=tarih(s)
    if t:return t
    m=re.fullmatch(r'Başvuru no (\d+/\d+), (.+)',s)
    if m and tarih(m[2]):return f'Application no. {m[1]}, {tarih(m[2])}'
    m=re.fullmatch(r'(.+) / Türkiye',s)
    if m:return m[1].replace(' ve diğerleri',' and Others')+' v. Turkey'
    m=re.fullmatch(r'(\d{4}) · (.+)',s)
    if m and m[2] in DURUM:return f'{m[1]} · {DURUM[m[2]]}'
    if s in DURUM:return DURUM[s]
    if s=='Uludere (ikinci satır)':return 'Uludere (second row)'
    return None
DURUM={
'İhlal: özgürlük hakkı':'Violation: right to liberty','İhlal: soruşturma yetersiz':'Violation: inadequate investigation','İhlal: yaşam hakkı':'Violation: right to life','İhlal: yaşam korunmadı':'Violation: life not protected','Kayıttan düşürüldü':'Struck out','Dostane çözüm':'Friendly settlement','İhlal bulunmadı':'No violation found','İhlal: etkili başvuru hakkı':'Violation: right to an effective remedy','Mahkûmiyet bilgisi bulunamadı':'No record of a conviction found','Zamanaşımı':'Statute of limitations','Kesinleşmiş mahkûmiyet':'Final conviction','Aydınlatıldı olarak kayıtlı':'Recorded as solved','Aydınlatılmadı':'Unsolved','Kesinleşme bilgisi yok':'No information on finality','Dava sürüyor':'Trial continuing','Beraat':'Acquittal','AİHM: soruşturma yetersiz':'European Court: inadequate investigation','Karar verildi, bir bölümü kesinleşti':'Ruled, partly final','Akıbeti bilinmiyor':'Fate unknown','AYM: kabul edilemez':'Constitutional Court: inadmissible','AYM: soruşturma yetersiz':'Constitutional Court: inadequate investigation','Kazı durduruldu':'Excavation stopped','Kimlik belirlenemedi':'Identity not established','Adli Tıp incelemesi':'Forensic examination','Kazı yapıldı':'Excavated','İhbar':'Tip-off','Tarihi tartışmalı':'Date disputed','Takipsizlik':'No prosecution','Soruşturma sürüyor':'Investigation continuing','Oturmalar sürüyor':'Vigils continuing','AYM: ihlal':'Constitutional Court: violation','Açık':'Open','Anıt':'Monument'}
