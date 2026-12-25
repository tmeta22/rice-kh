let irrigationData,irrigationLayer='irr_irrigation_scheme',irrigationProvince='KH',irrigationKind='schemes',irrigationQuery='',irrigationRequest=0
const layerOptions=[['irr_irrigation_scheme','Schemes · points','គម្រោង · ចំណុច'],['irr_canal','Canals · current','ប្រឡាយ · បច្ចុប្បន្ន'],['irr_structure','Structures · current','សំណង់ · បច្ចុប្បន្ន'],['CISIS_polygon','CISIS areas · historical','ផ្ទៃដី CISIS · ប្រវត្តិសាស្ត្រ'],['CISIS_canal','CISIS lines · historical','ប្រឡាយ CISIS · ប្រវត្តិសាស្ត្រ'],['CISIS_structure','CISIS structures · historical','សំណង់ CISIS · ប្រវត្តិសាស្ត្រ']]
async function showIrrigation(){
 text('headline','Irrigation directory & GIS','បញ្ជី និងផែនទីប្រព័ន្ធធារាសាស្ត្រ')
 text('eyebrow','CAMBODIA / MOWRAM','កម្ពុជា / MOWRAM')
 $('historical').innerHTML='<section class="card in">'+T('Loading irrigation data…','កំពុងផ្ទុកទិន្នន័យ…')+'</section>'
 try{
 irrigationData??=await (await fetch('irrigation.json')).json()
 const request=++irrigationRequest
 const response=await fetch('./gis/'+irrigationLayer+'.geojson')
 if(!response.ok)throw Error('GIS unavailable')
 const geo=await response.json()
 if(location.hash!=='#irrigation')return
 if(request!==irrigationRequest)return
 const label=layerOptions.find(i=>i[0]===irrigationLayer)
 $('historical').innerHTML='<section class="card in"><h2>'+T('Irrigation systems','ប្រព័ន្ធធារាសាស្ត្រ')+'</h2><p>'+T('Screened MOWRAM reference lists and GIS layers, accessed December 2026. GIS records and list entries may not match. Current and historical layers may overlap.','បញ្ជី និងផែនទី MOWRAM ប្រមូលខែធ្នូ ២០២៦។ ទិន្នន័យផែនទី និងបញ្ជីអាចមិនត្រូវគ្នា។ ស្រទាប់បច្ចុប្បន្ន និងប្រវត្តិសាស្ត្រអាចត្រួតគ្នា។')+'</p><div class="flex">'+reportSelect(T('Layer','ស្រទាប់'),'irrLayer',layerOptions.map(a=>[a[0],T(a[1],a[2])]),irrigationLayer)+reportSelect(levels()[1],'irrProvince',units.filter(r=>r.level<=1).map(r=>[r.code,name(r)]),irrigationProvince)+'</div><div class="landGrid"><div><canvas id="historicalMap" width="1287" height="1176" aria-label="'+esc(T(label[1],label[2]))+'"></canvas><small>'+T('Simplified display; click a point for its attributes.','ផែនទីបង្ហាញសាមញ្ញ។ ចុចលើចំណុចដើម្បីមើលព័ត៌មាន។')+'</small></div><div><h3 id="irrCount"></h3><p id="irrInfo">'+T('Select a point on the map. Lines and areas are displayed for context.','ជ្រើសចំណុចនៅលើផែនទី។ បន្ទាត់និងផ្ទៃបង្ហាញសម្រាប់បរិបទ។')+'</p><p class="note">'+T('Feature positions, status and completeness have not been field verified. The GIS source reported an expired server certificate at acquisition.','ទីតាំង ស្ថានភាព និងភាពពេញលេញមិនទាន់បានផ្ទៀងផ្ទាត់។ វិញ្ញាបនបត្រម៉ាស៊ីនមេប្រភពបានផុតកំណត់ពេលទាញយក។')+'</p></div></div></section><section class="card in"><h2>'+T('Search reference lists','ស្វែងរកក្នុងបញ្ជី')+'</h2><div class="flex"><select id="irrKind"><option value="schemes">'+T('Schemes','គម្រោង')+'</option><option value="reservoirs">'+T('Reservoirs','អាងទឹក')+'</option><option value="sources">'+T('Water sources','ប្រភពទឹក')+'</option></select><input id="irrSearch" type="search" placeholder="'+T('Name or code','ឈ្មោះ ឬលេខកូដ')+'"></div><p id="irrResults"></p><div class="reportScroll"><table id="irrRows"></table></div><p>'+T('Two schemes have no assigned province. Basin water sources do not have province assignments. Reservoir and scheme IDs are independent.','គម្រោងពីរមិនមានខេត្តកំណត់។ ប្រភពទឹកតាមអាងមិនមានខេត្តកំណត់។ លេខសម្គាល់អាងទឹក និងគម្រោងខុសគ្នា។')+'</p><p>MOWRAM · <a href="https://github.com/tmeta22/rice-kh#irrigation-data">'+T('Sources and limitations','ប្រភព និងកម្រិត')+' ↗</a></p></section>'
 $('irrLayer').onchange=e=>{irrigationLayer=e.target.value;showIrrigation()}
 $('irrProvince').onchange=e=>{irrigationProvince=e.target.value;showIrrigation()}
 const canvas=$('historicalMap'),g=canvas.getContext('2d'),bbox=irrigationProvince==='KH'?[0,0,2574,2352]:G[irrigationProvince].bbox
 const scale=Math.min(1230/(bbox[2]-bbox[0]),1120/(bbox[3]-bbox[1])),ox=643-(bbox[0]+bbox[2])*scale/2,oy=588-(bbox[1]+bbox[3])*scale/2
 g.translate(ox,oy);g.scale(scale,scale)
 for(const u of units.filter(x=>x.level===1)){g.fillStyle='#f1f5ec';g.fill(G[u.code].path,'evenodd');g.strokeStyle='#91a69d';g.lineWidth=1/scale;g.stroke(G[u.code].path)}
 if(irrigationProvince!=='KH'){g.save();g.clip(G[irrigationProvince].path,'evenodd')}
 const pins=[]
 function drawGeometry(geom,prop){
  if(!geom)return
  const xy=coords=>{const p=pos(coords[0],coords[1]);return p}
  const line=a=>{g.beginPath();a.forEach((c,i)=>{const [x,y]=xy(c);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
  const polygon=a=>{g.beginPath();for(const ring of a)ring.forEach((c,i)=>{const [x,y]=xy(c);i?g.lineTo(x,y):g.moveTo(x,y)});g.fill('evenodd');g.stroke()}
  const {type,coordinates:c}=geom
  if(type==='Point'){const [x,y]=xy(c);g.beginPath();g.arc(x,y,3/scale,0,2*Math.PI);g.fill();pins.push([x,y,prop])}
  else if(type==='LineString')line(c)
  else if(type==='MultiLineString')c.forEach(line)
  else if(type==='Polygon')polygon(c)
  else if(type==='MultiPolygon')c.forEach(polygon)
 }
 g.strokeStyle='#177d91';g.fillStyle=irrigationLayer.includes('polygon')?'#61adac88':'#b45a22';g.lineWidth=1.4/scale
 for(const f of geo.features)drawGeometry(f.geometry,f.properties)
 if(irrigationProvince!=='KH')g.restore()
 $('irrCount').textContent=T(label[1],label[2])+' · '+geo.features.length+' '+T('records nationwide','ធាតុទូទាំងប្រទេស')
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(),x=((e.clientX-r.left)*canvas.width/r.width-ox)/scale,y=((e.clientY-r.top)*canvas.height/r.height-oy)/scale
  const hit=pins.reduce((best,p)=>Math.hypot(p[0]-x,p[1]-y)<8/scale?p:best,null)
  if(hit)$('irrInfo').textContent=Object.entries(hit[2]).filter(([k,v])=>v!=null&&v!==''&&v!=='NULL').map(([k,v])=>k.replaceAll('_',' ')+' · '+v).join(' | ')
 }
 $('irrKind').value=irrigationKind; $('irrSearch').value=irrigationQuery
 function search(){
  const kind=irrigationKind=$('irrKind').value,q=lookup(irrigationQuery=$('irrSearch').value),d=irrigationData
  const list=d[kind].filter(r=>{const province=kind==='sources'?'':r[1];return (irrigationProvince==='KH'||province===irrigationProvince||kind==='sources')&&lookup(r.join(' ')+' '+(kind==='sources'?d.basins[r[1]].join(' '):'')).includes(q)})
  $('irrResults').textContent=list.length+' '+T('records · showing up to 200','ធាតុ · បង្ហាញអតិបរមា ២០០')
  $('irrRows').innerHTML='<thead><tr><th>'+T('Name','ឈ្មោះ')+'</th><th>'+T('Province / basin','ខេត្ត / អាង')+'</th><th>'+T('Code / ID','លេខកូដ')+'</th></tr></thead><tbody>'+list.slice(0,200).map(r=>{const place=kind==='sources'?d.basins[r[1]][km?1:0]||d.basins[r[1]][0]:d.provinces[r[1]]?.[km?1:0]||T('Unassigned','មិនកំណត់');const name=kind==='sources'?r[2]:(km?r[3]||r[2]:r[2]||r[3]);return '<tr><td>'+esc(name)+'</td><td>'+esc(place)+'</td><td>'+esc(kind==='reservoirs'?r[4]||r[0]:r[0])+(kind==='schemes'&&r[0]===d.detail.scheme_id?' · '+esc(d.detail.scheme_code)+' · '+esc(d.detail.area_ha)+' ha':'')+'</td></tr>'}).join('')+'</tbody>'
 }
 $('irrKind').onchange=search;$('irrSearch').oninput=search;search()
 }catch(e){console.error(e);$('historical').textContent=T('Unable to load irrigation data.','មិនអាចផ្ទុកទិន្នន័យធារាសាស្ត្រ។')}
}
