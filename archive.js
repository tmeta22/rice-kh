let historical,archiveYear=1989,province='',clearOnly=false
const archiveMode=()=>location.hash==='#history'
function archiveRoute(){
 const hash=location.hash
 const report=['#landsat','#trade','#irrigation'].includes(hash)
 const active=archiveMode()||report
 document.querySelector('main').hidden=active
 $('historical').hidden=!active
 text('mapNav','MODIS · 2001–26','MODIS · ២០០១–២៦')
 text('landNav','Landsat · 1988–2000','Landsat · ១៩៨៨–២០០០')
 text('historyLink','History · 1961–89','ប្រវត្តិ · ១៩៦១–៨៩')
 text('irrNav','Irrigation','ធារាសាស្ត្រ')
 text('economyNav','Harvest & trade','ប្រមូលផល និងពាណិជ្ជកម្ម')
 document.querySelectorAll('.sections a').forEach(a=>a.setAttribute('aria-current',a.hash===(active?hash:'#map-view')?'page':'false'))
 if(report){hash==='#irrigation'?showIrrigation():openReport(hash);document.title=$('headline').textContent;return}
 if(active){
  text('eyebrow','CAMBODIA / HISTORICAL ARCHIVE','កម្ពុជា / បណ្ណសារប្រវត្តិសាស្ត្រ')
  text('headline','Rice & Landsat · 1961–89','ស្រូវ និង Landsat · ១៩៦១–៨៩')
  if(historical)renderArchive()
  else{
   $('historical').textContent=T('Loading archive…','កំពុងផ្ទុក…')
   fetch('./archive.json').then(r=>r.json()).then(d=>{historical=d;if(archiveMode())renderArchive()}).catch(()=>{$('historical').textContent=T('Archive unavailable. Reload to retry.','សូមផ្ទុកទំព័រឡើងវិញ។')})
  }
 }else{
  localize()
  requestAnimationFrame(draw)
 }
 document.title=$('headline').textContent
}
function renderArchive(){
 const {rice,scenes,sample:s,baseline:b}=historical
 const years=Object.keys(rice).map(Number).filter(n=>n<=1989)
 const max=Math.max(...years.map(n=>rice[n]))
 const percent=x=>num(100*x.observed/x.eligible,1)+'%'
 const obs=s.obs.slice().sort((a,b)=>a[0].slice(17).localeCompare(b[0].slice(17)))
 const date=id=>id.slice(17,21)+'-'+id.slice(21,23)+'-'+id.slice(23,25)
 const l2=id=>'https://planetarycomputer.microsoft.com/api/stac/v1/collections/landsat-c2-l2/items/'+id
 $('historical').innerHTML=`
 <section class="card in"><div class="between"><h2>${T('National rice production','ផលិតកម្មស្រូវទូទាំងប្រទេស')}</h2><a href="https://ourworldindata.org/grapher/rice-production">FAO / Our World in Data ↗</a></div>
 <p>${T('Annual production across all seasons, in tonnes. Select a year to explore the Landsat archive.','ផលិតកម្មប្រចាំឆ្នាំគ្រប់រដូវ គិតជាតោន។ ជ្រើសឆ្នាំដើម្បីមើលបណ្ណសារ Landsat។')}</p>
 <div id="annualRead" aria-live="polite"></div><div class="riceBars">${years.map(n=>`<button data-archive-year="${n}" title="${n} · ${num(rice[n])} t" aria-label="${n} · ${num(rice[n])} t"><i style="height:${100*rice[n]/max}%"></i><small>${n===1961||n===1989||n%5===0&&n<1989?n:''}</small></button>`).join('')}</div>
 <div class="between"><label>${T('Year','ឆ្នាំ')}<select id="archiveYear">${years.map(n=>'<option>'+n+'</option>').join('')}</select></label><button id="historyCSV">${T('Download annual data ↓','ទាញយកទិន្នន័យប្រចាំឆ្នាំ ↓')}</button></div></section>
 <section class="card in"><div class="between"><h2>${T('Landsat scene finder','ស្វែងរករូបភាព Landsat')}</h2><a href="https://www.usgs.gov/landsat-missions/landsat-1">USGS ↗</a></div>
 <p>${T('Landsat began in July 1972. A scene footprint can overlap part of a province. Cloud cover applies to the whole scene. Counts include overlapping sensors and are not rice area.','Landsat ចាប់ផ្តើមនៅខែកក្កដា ១៩៧២។ រូបភាពអាចគ្របដណ្តប់តែផ្នែកខ្លះនៃខេត្ត។ ភាគរយពពកគិតលើរូបទាំងមូល។ ចំនួនរូបភាពមិនមែនជាផ្ទៃដីស្រូវទេ។')}</p>
 <div class="flex"><select id="archiveProv" aria-label="${levels()[1]}"><option value="">${T('All Cambodia','ទូទាំងកម្ពុជា')}</option>${units.filter(r=>r.level===1).map(r=>'<option value="'+r.code+'">'+esc(name(r))+'</option>').join('')}</select>
 <label class="clearCheck"><input type="checkbox" id="clearOnly"> ${T('Cloud cover ≤ 20%','ពពក ≤ ២០%')}</label><button id="sceneCSV">${T('Download results ↓','ទាញយកលទ្ធផល ↓')}</button></div>
 <h3 id="archiveCount" aria-live="polite"></h3><div class="archiveScroll" id="sceneList"></div></section>
 <section class="card in"><h2>${T('1988–89 · Takeo sample','១៩៨៨–៨៩ · គំរូនៅតាកែវ')}</h2>
 <p>${T('A 12 × 12 km test centered near 11.15° N, 104.95° E. This fixed sample stays the same when you change the filters above.','តំបន់សាកល្បង ១២ × ១២ គីឡូម៉ែត្រ នៅជិត 11.15° N, 104.95° E។ តម្រងខាងលើមិនប៉ះពាល់ដល់គំរូនេះទេ។')}</p>
 <div class="pilot"><div><img src="takeo.png" alt="${T('Landsat rice screening map of Takeo sample','ផែនទីគំរូតាកែវ')}"><div class="flex">${['#006753','#bacdb0','#988fa4','#e7ebe5'].map((c,i)=>'<span>'+dot(c)+T(['Candidate','Other observed','Insufficient','Outside mask'][i],['អាចជាស្រូវ','ផ្សេងទៀត','ខ្វះទិន្នន័យ','ក្រៅតំបន់'][i])+'</span>').join('')}</div></div>
 <div><small>${T('Experimental candidate area','ផ្ទៃដីស្រូវសាកល្បង')}</small><div class="huge">${num(s.detected,2)} ${ha()}</div>
 <p>${T('Threshold sensitivity','ការប្រែប្រួលតាមកម្រិត')} · ${num(s.strict,2)}–${num(s.loose,2)} ${ha()}</p>
 <p>${T('Landsat 5 alone','Landsat 5 តែឯង')} · ${percent(b)} ${T('observed','បានសង្កេត')} · ${num(b.detected,2)} ${ha()}</p>
 <p>${T('With Landsat 4 gap filling','បំពេញទិន្នន័យដោយ Landsat 4')} · ${percent(s)} ${T('observed','បានសង្កេត')} · ${num(s.observed,2)} / ${num(s.eligible,2)} ${ha()}</p>
 <p class="note">${T('Two observations eight days later fill missing pixels in January and March. The larger detected area reflects different coverage. The 2021 paddy mask and MODIS thresholds have no field validation here. Do not extrapolate to a province or compare directly with MODIS.','ទិន្នន័យពីរលើកក្រោយ ៨ ថ្ងៃបំពេញចន្លោះខែមករា និងមីនា។ ផ្ទៃដីរកឃើញខុសគ្នាដោយសារការគ្របដណ្តប់។ ផែនទីស្រែឆ្នាំ ២០២១ និងកម្រិត MODIS មិនទាន់បានផ្ទៀងផ្ទាត់នៅទីវាល។ មិនគួរពង្រីកលទ្ធផលទៅទូទាំងខេត្ត ឬប្រៀបធៀបផ្ទាល់នឹង MODIS ទេ។')}</p>
 <details><summary>${T('13 source observations','ប្រភពទិន្នន័យ ១៣ លើក')}</summary><div class="archiveScroll"><table><thead><tr><th>${T('Date','កាលបរិច្ឆេទ')}</th><th>Landsat</th><th>${T('Usable','ប្រើបាន')}</th><th>NDVI</th></tr></thead><tbody>${obs.map(([id,q,v])=>'<tr><td><a href="'+l2(id)+'">'+date(id)+'</a></td><td>'+id[3]+'</td><td>'+num(q,1)+'%</td><td>'+num(v,3)+'</td></tr>').join('')}</tbody></table></div></details></div></div></section>`
 const csv=(rows,file)=>download(new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}),file+'.csv')
 $('historyCSV').onclick=()=>csv([['year','cambodia_rice_tonnes'],...years.map(n=>[n,rice[n]])],'cambodia-rice-1961-1989')
 $('archiveProv').value=province
 $('clearOnly').checked=clearOnly
 function filter(){
  $('archiveYear').value=archiveYear
  $('annualRead').textContent=archiveYear+'   ·   '+num(rice[archiveYear])+' '+T('tonnes','តោន')
  document.querySelectorAll('[data-archive-year]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.archiveYear===archiveYear))
  const selected=scenes.filter(([id,cc,codes])=>+id.slice(17,21)===archiveYear&&(!province||codes.includes(province))&&(!clearOnly||cc!=null&&cc<=20))
  $('archiveCount').textContent=archiveYear+' · '+(archiveYear<1972?T('Before Landsat','មុនពេលមាន Landsat'):selected.length?selected.length+T(' scenes',' រូបភាព'):T('No matching records','គ្មានទិន្នន័យត្រូវគ្នា'))
  $('sceneList').innerHTML=selected.length?'<table><thead><tr><th>'+T('Date','កាលបរិច្ឆេទ')+'</th><th>Landsat</th><th>'+T('Cloud','ពពក')+'</th><th>USGS · STAC</th></tr></thead><tbody>'+selected.map(([id,c])=>'<tr><td>'+date(id)+'</td><td>'+id[3]+' · '+(id[1]==='M'?'MSS':'TM')+'</td><td>'+(c==null?'—':c+'%')+'</td><td><a href="https://landsatlook.usgs.gov/stac-server/collections/landsat-c2l1/items/'+id+'">'+id+'</a></td></tr>').join('')+'</tbody></table>':''
  $('sceneCSV').disabled=!selected.length
  $('sceneCSV').onclick=()=>csv([['usgs_id','cloud_pct','province_codes'],...selected.map(([id,c,p])=>[id,c,p.join('|')])],'landsat-'+archiveYear)
 }
 $('archiveYear').onchange=e=>{archiveYear=+e.target.value;filter()}
 $('archiveProv').onchange=e=>{province=e.target.value;filter()}
 $('clearOnly').onchange=e=>{clearOnly=e.target.checked;filter()}
 document.querySelectorAll('[data-archive-year]').forEach(el=>el.onclick=()=>{archiveYear=+el.dataset.archiveYear;filter()})
 filter()
}
window.addEventListener('hashchange',()=>{if(historical||document.getElementById('app').hidden===false){archiveRoute();window.scrollTo(0,0)}})
