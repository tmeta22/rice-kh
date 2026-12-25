"""Build the compact IAMS directory from the supplied screened CSV export."""
import csv, io, json, sys, zipfile, gzip
from pathlib import Path
from collections import Counter

root=Path(__file__).resolve().parent
def unique(rows,field):
    ids=[r[field] for r in rows]
    assert all(ids) and len(ids)==len(set(ids))

def build(path):
    with zipfile.ZipFile(path) as z:
        def read(name):
            with z.open('IAMS_'+name+'.csv') as f:
                return list(csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig',newline='')))
        p,s,r,b,w,d=map(read,['provinces','schemes','reservoirs','river_basins','water_sources','single_scheme_details'])
    assert list(map(len,(p,s,r,b,w,d)))==[25,2388,1615,39,582,1]
    for rows,key in zip((p,s,r,b,w),('province','scheme','reservoir','river_basin','water_source')):
        unique(rows,key+'_id')
    names={i['code']:i['en'] for i in json.loads(gzip.decompress((root/'layer0.bin').read_bytes()))['units'] if i['level']==1}
    def code(a):return a['province_id'].zfill(2) if a['province_id'] else ''
    provinces={}
    cs=Counter(map(code,s));cr=Counter(map(code,r))
    assert cs['']==2 and not cr['']
    for a in p:
        k=code(a)
        assert names[k]==a['province_en'].strip()
        assert cs[k]==int(a['exported_schemes'])==int(a['iams_scheme_count'])-int(a['schemes_excluded'])
        assert cr[k]==int(a['reservoirs'])
        provinces[k]=[names[k],a['province_kh'].strip(),cs[k],cr[k]]
    assert all(code(i) in provinces or not code(i) for i in s+r)
    basins={a['river_basin_id']:[a['river_basin_en'].strip(),a['river_basin_kh'].strip()] for a in b}
    assert all(a['river_basin_id'] in basins for a in w)
    detail=d[0]
    assert any(a['scheme_id']==detail['scheme_id'] and a['scheme_name_en']==detail['name_en'] for a in s)
    return dict(provinces=provinces,basins=basins,detail=detail,
        schemes=[[a['scheme_id'],code(a),a['scheme_name_en'].strip(),a['scheme_name_kh'].strip()] for a in s],
        reservoirs=[[a['reservoir_id'],code(a),a['reservoir_name_en'].strip(),a['reservoir_name_kh'].strip(),a['reservoir_code']] for a in r],
        sources=[[a['water_source_id'],a['river_basin_id'],a['catchment_name_kh'].strip()] for a in w])

if __name__=='__main__':
    payload=build(sys.argv[1])
    (root/'irrigation.json').write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')),encoding='utf8')
