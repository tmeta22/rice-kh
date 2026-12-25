async function loadLayer(i){
 const response=await fetch('./layer'+i+'.bin')
 if(!response.ok)throw Error('Missing atlas layer '+i)
 return response.arrayBuffer()
}
function enhance(){
 seasonTable()
 text('allYears','25 years','២៥ ឆ្នាំ')
 $('allYears').onclick=()=>{A=y[0];B=y.at(-1);mode=1;update()}
 text('trendCSV','Download 26 seasons ↓','ទាញយក ២៦ រដូវ ↓')
 $('trendCSV').onclick=()=>{
  const lines=['code,season_end,detected_ha,observed_ha,eligible_ha,stricter_ha,looser_ha,coverage_pct']
  for(const year of y){const row=getS(k,year);lines.push([k,year,...row,row[2] && row[1]!=null?(100*row[1]/row[2]).toFixed(2):''].join(','))}
  download(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),'rice_'+k+'_2001_2026.csv')
 }
 const toggle=$('toggleFilters')
 toggle.textContent=T('Filters & export','តម្រង និងនាំចេញ')+'   ·   '+A+' → '+B
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true')
 const path=[]
 for(let r=U[k];r;r=U[r.parent])path.unshift(r)
 $('trail').replaceChildren(...path.map((r,i)=>{
   const b=document.createElement('button')
   b.textContent=(i?'›  ':'')+name(r)
   b.disabled=r.code===k
   b.onclick=()=>choose(r.code)
   return b
 }))
 $('rank').closest('section').hidden=U[k].level===3
 text('share','Copy link','ចម្លងតំណ')
 $('share').onclick=async()=>{
   try{await navigator.clipboard.writeText(location.href);text('share','Copied ✓','បានចម្លង ✓')
   setTimeout(()=>text('share','Copy link','ចម្លងតំណ'),1700)}
   catch{prompt(T('Copy link','ចម្លងតំណ'),location.href)}
 }
 $('outlook').innerHTML='<div class="between"><h2>'+T('Cambodia · National rice outlook','កម្ពុជា · ទិន្នន័យស្រូវទូទាំងប្រទេស')+'</h2><a href="https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Phnom+Penh_Cambodia_CB2026-0003.pdf#page=4">USDA FAS ↗</a></div><p>'+T('Reported harvests and forecasts for Cambodia. These figures are independent of the satellite map and its filters.','ស្ថិតិប្រមូលផល និងការព្យាករណ៍ថ្នាក់ជាតិ។ ទិន្នន័យនេះមិនប្រែប្រួលតាមតម្រងផែនទីទេ។')+'</p><div class="crops">'+[
 ['2024–25',T('Reported','របាយការណ៍'),[880,4.3,3784],[2980,3.4,10132]],
 ['2025–26',T('Estimate','ប៉ាន់ស្មាន'),[880,4.2,3709],[2900,3.3,9570]],
 ['2026–27',T('Forecast','ព្យាករណ៍'),[900,4.5,4050],[2950,3.5,10376]]
 ].map(([year,status,d,w])=>'<article><div class="between"><b>'+year+'</b><small>'+status+'</small></div><div class="split"><div style="width:'+100*d[2]/(d[2]+w[2])+'%"></div></div>'+[d,w].map(([a,y,p],i)=>'<div class="between"><strong>'+ (i?T('Wet','វស្សា'):T('Dry','ប្រាំង'))+'</strong><b>'+num(p*1000)+' t</b></div><small>'+num(a*1000)+' ha · '+num(y,1)+' t/ha</small>').join('')+'</article>').join('')+'</div>'
}

function seasonTable(){
 const box=$('seasonRows')
 const heading=[T('Season','រដូវ'),T('Detected (ha)','រកឃើញ (ហិកតា)'),T('Observed','បានសង្កេត')]
 box.innerHTML='<thead><tr>'+heading.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+y.map(year=>{
  const [detected,observed,eligibleArea]=getS(k,year)
  const low=eligibleArea>0 && observed/eligibleArea<.75
  return '<tr><td><button data-season="'+year+'">'+season(year)+'</button></td><td>'+num(detected)+'</td><td class="'+(low?'lowCoverage':'')+'">'+pct(observed,eligibleArea)+'</td></tr>'
 }).join('')+'</tbody>'
 box.onclick=event=>{
  const year=Number(event.target.dataset.season)
  if(!year)return
  if(year===y[0])A=year
  else {B=year;if(A>=B)A=B-1}
  update()
  $('unitName').scrollIntoView({block:'start'})
 }
 text('seasonLabel','All seasons & coverage','រដូវទាំងអស់ និងភាគរយសង្កេត')
 text('coverageHelp','Select a season to view it. Amber marks coverage below 75%. The earliest season sets the baseline.','ជ្រើសរើសរដូវដើម្បីមើល។ ពណ៌លឿងបង្ហាញការសង្កេតក្រោម ៧៥%។ រដូវដំបូងជារដូវគោល។')
}

