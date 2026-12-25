const reportState={year:2024,season:1995,region:'KH',goods:'1006',type:0}
const reportTable=(head,rows)=>'<div class="reportScroll"><table><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const reportSelect=(label,id,values,selected)=>'<label>'+label+'<select id="'+id+'">'+values.map(([v,n])=>'<option value="'+v+'" '+(v==selected?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
const reportCard=(label,value)=>'<article><small>'+label+'</small><strong>'+value+'</strong></article>'
let nationalData,economyData
async function openReport(mode){
 const box=$('historical')
 const land=mode==='#landsat'
 text('headline',land?'Landsat dry seasons':'Harvest & trade',land?'រដូវប្រាំង Landsat':'ការប្រមូលផល និងពាណិជ្ជកម្ម')
 text('eyebrow',land?'CAMBODIA / 1972–2000':'CAMBODIA / 1961–2025',land?'កម្ពុជា / ១៩៧២–២០០០':'កម្ពុជា / ១៩៦១–២០២៥')
 box.textContent=T('Loading…','កំពុងផ្ទុក…')
 try{
  if(land)nationalData??=await (await fetch('national.json')).json()
  else economyData??=await (await fetch('economy.json')).json()
  if(location.hash===mode)(land?showLand:showEconomy)()
 }catch(e){console.error(e);box.textContent=T('Data unavailable. Reload to retry.','សូមផ្ទុកទំព័រឡើងវិញ។')}
}
function showLand(){
 const st=reportState,code=st.region,year=st.season,idx=code==='KH'?0:+code
 const areas=units.filter(r=>r.level<=1)
 const yearList=nationalData.map(d=>[d.year,season(d.year)])
 const d=nationalData.find(d=>d.year===year)
 const [el,any,obs,hit,low,high]=d.values[idx]
 const cover=T('Observed','បានសង្កេត'),det=T('Candidate ha','អាចជាស្រូវ (ហិកតា)')
 const valid=obs>0
 const dataRows=nationalData.map(d=>{
  const [e,a,o,h,l,u]=d.values[idx]
  return ['<button data-period="'+d.year+'">'+season(d.year)+'</button>',pct(a,e),pct(o,e),num(o),o?num(h,1):'—',o?num(l,1)+' – '+num(u,1):'—']
 })
 $('historical').innerHTML=`<section class="card in">
 <div class="between"><h2>${T('Dry-season rice screening','ការស្វែងរកស្រូវប្រាំង')}</h2><a href="landsat.csv" download>CSV ↓</a></div>
 <p>${T('Experimental Landsat estimates on the fixed 2021 paddy footprint. Counts cover observed land only. Changes in observation coverage can dominate the apparent trend.','ការប៉ាន់ស្មានសាកល្បងដោយ Landsat លើផែនទីដីស្រែឆ្នាំ ២០២១។ គិតតែផ្ទៃដីដែលបានសង្កេតគ្រប់គ្រាន់។ ភាពខុសគ្នានៃការសង្កេតអាចប៉ះពាល់ដល់និន្នាការ។')}</p>
 <div class="flex">${reportSelect(T('Season','រដូវ'),'landYear',yearList,year)}${reportSelect(levels()[1],'landRegion',areas.map(r=>[r.code,name(r)]),code)}</div>
 <div class="landGrid"><div><canvas id="historicalMap" width="1287" height="1176" aria-label="${name(U[code])+' '+season(year)}"></canvas>
 <div class="flex">${['#005c4b','#a9caa3','#a899b7','#d7d9d7'].map((c,j)=>'<small>'+dot(c)+T(['Candidate','Other observed','Too few dates','No usable dates'][j],['អាចជាស្រូវ','ផ្សេងទៀត','ទិន្នន័យខ្វះ','គ្មានទិន្នន័យ'][j])+'</small>').join('')}</div></div>
 <div><h2>${esc(name(U[code]))} · ${season(year)}</h2><div class="huge">${valid?num(hit,1)+' '+ha():'—'}</div><small>${T('Candidate rice on observed land','អាចជាស្រូវលើដីដែលបានសង្កេត')}</small>
 <p>${T('Threshold sensitivity','កម្រិតប្រែប្រួល')} · ${valid?num(low,1)+' – '+num(high,1)+' '+ha():'—'}</p>
 <b>${cover} · ${pct(obs,el)}</b><progress value="${obs}" max="${el}"></progress>
 <small>${num(obs)} / ${num(el)} ${ha()}</small>
 ${obs<.75*el?'<p class="note">'+T('Less than 75% observed. Do not extrapolate to the whole region.','បានសង្កេតក្រោម ៧៥%។ មិនអាចប៉ាន់ស្មានតំបន់ទាំងមូលបានទេ។')+'</p>':''}
 <p>${T('Countrywide scenes used / available','រូបភាពប្រើប្រាស់ / មាន ទូទាំងប្រទេស')} · ${d.used} / ${d.scenes}</p>
 <small>${T('Approx. 480 m overviews. Modern paddy and historical crop patterns differ. No field validation.','កម្រិតប្រហែល ៤៨០ ម៉ែត្រ។ ដីស្រែបច្ចុប្បន្នខុសពីអតីតកាល។ មិនទាន់ផ្ទៀងផ្ទាត់នៅទីវាល។')}</small></div></div></section>
 <section class="card in"><h2>${T('Season coverage','ការគ្របដណ្តប់តាមរដូវ')} · ${esc(name(U[code]))}</h2>
 ${reportTable([T('Season','រដូវ'),T('Any usable date','យ៉ាងហោចមួយថ្ងៃ'),cover,cover+' (ha)',det,T('Sensitivity (ha)','កម្រិតប្រែប្រួល')],dataRows)}
 <p>${T('At least 7 of 11 time slots must pass quality checks, including early, middle and late observations. A dash means no qualifying observations. Zero means no detections on observed land.','ត្រូវមានទិន្នន័យល្អយ៉ាងតិច ៧ ក្នុង ១១ ពេល រួមទាំងដើម កណ្តាល និងចុងរដូវ។ សញ្ញា — បង្ហាញទិន្នន័យខ្វះ។ សូន្យមានន័យថាមិនរកឃើញលើដីដែលបានសង្កេត។')}</p>
 <p>${T('1972–87 · No compatible surface reflectance series found for these earlier dry seasons. Explore the original scene inventory in History.','១៩៧២–៨៧ · មិនមានទិន្នន័យឆ្លុះបញ្ចាំងផ្ទៃដីសមស្របគ្រប់គ្រាន់។ មើលបញ្ជីរូបភាពក្នុងប្រវត្តិ។')}</p>
 <details><summary>${T('1972–73 to 1986–87 · footprint check','១៩៧២–៧៣ ដល់ ១៩៨៦–៨៧ · ពិនិត្យវិសាលភាព')}</summary>
 <p>${T('Upper bound on eligible paddy meeting the timing rule from Level 1 scene footprints alone, before cloud checks. This column measures potential coverage only. A zero means insufficient overlap, not zero cultivation.','ផ្ទៃដីអតិបរមាដែលអាចមានរូបភាពគ្រប់ពេល តាមវិសាលភាពរូបភាពកម្រិត ១ មុនពិនិត្យពពក។ សូន្យសំដៅលើការគ្របដណ្តប់មិនគ្រប់គ្រាន់ មិនមែនគ្មានស្រូវទេ។')}</p>
 ${reportTable([T('Season','រដូវ'),T('Scenes','រូបភាព'),T('Dates','កាលបរិច្ឆេទ'),T('Slots','ពេល'),T('Potential coverage ha','ផ្ទៃដីអតិបរមា')],Object.entries(nationalData[0].early).map(([yr,areas])=>[season(+yr),...areas[idx].map(x=>num(x))]))}
 <a href="early-coverage.csv" download>1972–87 CSV ↓</a></details>
 <div class="flex"><a href="#history">${T('Earlier scenes & Takeo pilot','រូបភាពចាស់ និងគំរូតាកែវ')}</a><a href="landsat-scenes.csv" download>USGS CSV ↓</a><a href="https://github.com/tmeta22/rice-kh#national-landsat-method">${T('Methods','វិធីសាស្ត្រ')} ↗</a></div></section>`
 $('landYear').onchange=e=>{st.season=+e.target.value;showLand()}
 $('landRegion').onchange=e=>{st.region=e.target.value;showLand()}
 document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{st.season=+b.dataset.period;showLand();window.scrollTo(0,0)})
 const img=new Image(),canvas=$('historicalMap'),g=canvas.getContext('2d')
 img.onload=()=>{
  const [x,y,X,Y]=code==="KH"?[0,0,2574,2352]:G[code].bbox,scale=Math.min(1230/(X-x),1120/(Y-y))
  g.translate(643,588);g.scale(scale,scale);g.translate(-(x+X)/2,-(y+Y)/2)
  g.save();if(code!=='KH')g.clip(G[code].path,'evenodd');g.imageSmoothingEnabled=false;g.drawImage(img,0,0,2574,2352);g.restore()
  for(const r of areas.slice(1)){
   g.lineWidth=(r.code===code?3:1.2)/scale;g.strokeStyle=r.code===code?'#063836':'#718780';g.stroke(G[r.code].path)
  }
 }
 img.onerror=()=>canvas.replaceWith(T('Map unavailable','មិនមានផែនទី'))
 img.src='landsat/'+year+'.png'
}
function showEconomy(){
 const {prod,un,trade,wits,census}=economyData
 const st=reportState,yr=st.year
 const years=Array.from({length:65},(_,i)=>2025-i)
 const goods=[['1006',T('All rice','អង្ករនិងស្រូវសរុប')],['100610',T('Paddy','ស្រូវ')],['100620',T('Husked','អង្ករសម្រូប')],['100630',T('Semi/fully milled','អង្ករកិន')],['100640',T('Broken','អង្ករបាក់')]]
 const kinds=[T('Non-aromatic','ស្រូវមិនក្រអូប'),T('Aromatic','ស្រូវក្រអូប'),T('Sticky','ស្រូវដំណើប')]
 const faoCodes=['','27','28','31','32']
 const imports=T('Imports','នាំចូល'),exportsLabel=T('Exports','នាំចេញ'),area=T('Harvested ha','ប្រមូលផល (ហិកតា)'),production=T('Production t','ផលិតកម្ម (តោន)'),yieldLabel=T('Yield t/ha','ទិន្នផល (តោន/ហិកតា)')
 const q=(v,p=0)=>v==null?'—':num(v,p)
 const fa=(r,d=1,divisor=1)=>r?q(r[0]/divisor,d)+' <small>'+r[1]+'</small>':'—'
 const tr=(r,value=false)=>r==null?'—':q(r[value?1:0],value?0:1)+(r[2]&&!value?' *':'')
 const fy=prod[yr],uy=un[yr]?.['1006']
 const rowFor=(y,code)=>{
  const v=un[y]?.[code],f=trade[y]?.[faoCodes[goods.findIndex(g=>g[0]===code)]]
  const compare=(flow,key)=>{
   const a=v?.[flow]?.[0],b=f?.[key]?.[0]
   const flag=a!=null&&b!=null&&Math.abs(a-b)>Math.max(.1,.05*a)
   return fa(f?.[key])+(flag?' <span class="difference">Δ</span>':'')
  }
  return [tr(v?.M),tr(v?.X),tr(v?.M,true),tr(v?.X,true),compare('M','Import quantity'),compare('X','Export quantity')]
 }
 const w=(flow)=>{const r=wits[yr+flow];return r?.[2]==='Kg'&&r[1]!=null?q(r[1]/1000,1):'—'}
 const censusRows=Object.entries(census).sort(([a],[b])=>a==='KH'?-1:b==='KH'?1:a.localeCompare(b)).map(([k,v])=>[v[0],...v.slice(st.type*5+1,st.type*5+6).map((n,i)=>q(n,i===4?1:0))])
 const flags=T('A official · E estimated · I imputed · X external · * estimated net weight · — unavailable or not comparable','A ផ្លូវការ · E ប៉ាន់ស្មាន · I បំពេញតម្លៃ · X ប្រភពក្រៅ · * ទម្ងន់ប៉ាន់ស្មាន · — គ្មាន ឬមិនអាចប្រៀបធៀប')
 const tradeHeads=['UN '+imports+' t','UN '+exportsLabel+' t','UN '+imports+' USD','UN '+exportsLabel+' USD','FAO '+imports+' t','FAO '+exportsLabel+' t']
 $('historical').innerHTML=`
 <section class="card in"><div class="between"><h2>${T('Cambodia · all seasons','កម្ពុជា · គ្រប់រដូវ')}</h2><a href="rice-data.csv" download>${T('Annual data','ទិន្នន័យប្រចាំឆ្នាំ')} CSV ↓</a></div>
 <div class="between">${reportSelect(T('Calendar year','ឆ្នាំ'),'econYear',years.map(y=>[y,y]),yr)}<small>FAOSTAT 1961–2024 · UN Comtrade 2000–2025</small></div>
 <div class="indicatorGrid">${reportCard(area,fa(fy?.['Area harvested'],0))}${reportCard(production,fa(fy?.Production,0))}${reportCard(yieldLabel,fa(fy?.Yield,2,1000))}${reportCard(imports+' · HS 1006 t',tr(uy?.M))}${reportCard(exportsLabel+' · HS 1006 t',tr(uy?.X))}</div>
 <small>${flags}</small><p><small>Δ ${T('FAO and UN weights differ by more than 5% of the UN figure and 0.1 t. Check definitions and flags before comparing.','ទម្ងន់ FAO និង UN ខុសគ្នាលើស ៥% នៃតួលេខ UN និង ០,១ តោន។ សូមពិនិត្យនិយមន័យ។')}</small></p>
 <h3>${T('Trade by product','ពាណិជ្ជកម្មតាមប្រភេទ')} · ${yr}</h3>
 ${reportTable(['HS',...tradeHeads],goods.map(([code,label])=>[code+' · '+label,...rowFor(yr,code)]))}
 <p>${T('WITS world total for HS 1006','សរុបតាម WITS សម្រាប់ HS 1006')} · ${imports} ${w('I')} t · ${exportsLabel} ${w('E')} t</p>
 <small>${T('WITS republishes Comtrade with rounding. HS 1006 already includes all four forms. FAO milled-equivalent quantities in the CSV are separate and must not be added.','WITS ផ្សាយទិន្នន័យ Comtrade ដោយបង្គត់លេខ។ HS 1006 រួមបញ្ចូលទាំងបួនប្រភេទ។ កុំបូកបរិមាណបម្លែងជាអង្ករកិនពី FAO ក្នុង CSV។')}</small></section>
 <section class="card in"><h2>${T('Annual harvest & trade series','ស្ថិតិប្រមូលផល និងពាណិជ្ជកម្មប្រចាំឆ្នាំ')}</h2>
 ${reportSelect(T('Trade product','ផលិតផល'),'goods',goods,st.goods)}
 ${reportTable([T('Year','ឆ្នាំ'),area,production,yieldLabel,...tradeHeads],years.map(y=>[y,fa(prod[y]?.['Area harvested'],0),fa(prod[y]?.Production,0),fa(prod[y]?.Yield,2,1000),...rowFor(y,st.goods)]))}
 <small>${flags}</small><p><small>Δ ${T('FAO and UN weights differ by more than 5% of the UN figure and 0.1 t. Check definitions and flags before comparing.','ទម្ងន់ FAO និង UN ខុសគ្នាលើស ៥% នៃតួលេខ UN និង ០,១ តោន។ សូមពិនិត្យនិយមន័យ។')}</small></p></section>
 <section class="card in"><div class="between"><h2>${T('Cambodia agricultural census · 2023','ជំរឿនកសិកម្មកម្ពុជា · ២០២៣')}</h2><a href="census-2023.csv" download>CSV ↓</a></div>
 <p>${T('Census parcel figures by rice type. Coverage and definitions differ from FAO. Holdings may grow several types.','ទិន្នន័យក្បាលដីតាមប្រភេទស្រូវ។ វិសាលភាព និងនិយមន័យខុសពី FAO។ កសិដ្ឋានមួយអាចដាំច្រើនប្រភេទ។')}</p>
 ${reportSelect(T('Rice type','ប្រភេទស្រូវ'),'riceKind',kinds.map((v,i)=>[i,v]),st.type)}
 ${reportTable([levels()[1],T('Holdings','កសិដ្ឋាន'),T('Planted ha','ផ្ទៃដីដាំដុះ'),area,production,yieldLabel],censusRows)}
 <a href="https://nis.gov.kh/nis/Agriculture%20Census/2-CAC2023-Main%20Report_EN.pdf#page=136">NIS · D1 ↗</a></section>
 <section class="card in"><h2>${T('Why export totals differ','ហេតុអ្វីតួលេខនាំចេញខុសគ្នា')}</h2>
 <p>${T('For 2025 the Cambodia Rice Federation reported 940,321 t of milled rice exports and 6.85 million t of paddy border trade. UN customs records report 5,690,791 t across HS 1006. These series have different scopes.','ឆ្នាំ ២០២៥ សហព័ន្ធស្រូវអង្ករកម្ពុជារាយការណ៍អង្ករកិននាំចេញ ៩៤០,៣២១ តោន និងស្រូវតាមព្រំដែន ៦,៨៥ លានតោន។ ទិន្នន័យគយ UN កត់ត្រា ៥,៦៩០,៧៩១ តោន ក្នុង HS 1006។ វិសាលភាពខុសគ្នា។')} <a href="https://www.akp.gov.kh/post/detail/358179">CRF / AKP ↗</a></p>
 <p>${T('USDA FAS Phnom Penh · New Post estimates in milled-equivalent tonnes by marketing year. The last row is a forecast.','USDA FAS ភ្នំពេញ · ប៉ាន់ស្មានបម្លែងជាតោនអង្ករកិនតាមឆ្នាំទីផ្សារ។ ជួរចុងក្រោយជាការព្យាករណ៍។')}</p>
 ${reportTable([T('Marketing year','ឆ្នាំទីផ្សារ'),area,imports+' t',exportsLabel+' t'],[['2024–25','3,860,000','30,000','4,300,000'],['2025–26','3,780,000','20,000','4,000,000'],['2026–27','3,850,000','20,000','4,100,000']])}
 <p>${T('January–June 2026 only · CRF reported 630,319 t of milled rice and more than 2.77 million t of paddy exports.','មករា–មិថុនា ២០២៦ · CRF រាយការណ៍ការនាំចេញអង្ករកិន ៦៣០,៣១៩ តោន និងស្រូវលើស ២,៧៧ លានតោន។')} <a href="https://akp.gov.kh/post/detail/375173">AKP ↗</a></p>
 <div class="flex"><a href="https://www.fao.org/faostat/en/#data/QCL">FAO QCL</a><a href="https://www.fao.org/faostat/en/#data/TCL">FAO TCL</a><a href="https://comtradeplus.un.org/">UN Comtrade</a><a href="https://wits.worldbank.org/trade/comtrade/en/country/KHM/year/2023/tradeflow/Exports/partner/ALL/product/1006">WITS</a><a href="https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Phnom+Penh_Cambodia_CB2026-0003.pdf#page=3">USDA FAS</a></div></section>`
 for(const [id,field] of [['econYear','year'],['goods','goods'],['riceKind','type']])$(id).onchange=e=>{st[field]=field==='goods'?e.target.value:+e.target.value;showEconomy();$(id).focus({preventScroll:true})}
}

