
'use strict';
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search),W=2574,H=2352,N=W*H,cv=$('map'),ctx=cv.getContext('2d'),layer=document.createElement('canvas'),lc=layer.getContext('2d');
layer.width=W;layer.height=H;
let D,units,V,U,G,raw,F,ids,y,water,children={},A=2025,B=2026,mode=1,k='KH',village='',km=params.get('lang')!=='en',zoom=1,cx=W/2,cy=H/2,scale=1,sort=1,dir=-1,tableRows,shown=[],pins=[];
const T=(en,kh)=>km?kh:en,text=(id,en,kh)=>$(id).textContent=T(en,kh),num=(n,d=0)=>n==null?'—':Math.abs(n)<.005?'0':n.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d}),signed=n=>n==null?'—':(n>0?'+':'')+num(n,Math.abs(n)<10?1:0),season=n=>(n-1)+'–'+String(n).slice(-2),ha=()=>T('ha','ហិកតា'),name=r=>km?r.kh:r.en,dot=c=>'<i style="background:'+c+'"></i>',status=x=>x<0?'negative':x>0?'positive':'',pct=(n,d)=>d&&n!=null?num(n/d*100,1)+'%':'—',esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const levels=()=>[T('Cambodia','កម្ពុជា'),T('Province / capital','រាជធានី / ខេត្ត'),T('District / municipality','ក្រុង / ស្រុក / ខណ្ឌ'),T('Commune / sangkat','ឃុំ / សង្កាត់'),T('Village','ភូមិ')];
const modeLabels=()=>[T('Rice area','ផ្ទៃដីស្រូវ'),T('Change','បម្រែបម្រួល'),T('Peak month','ខែបៃតងខ្ពស់បំផុត')];
const getS=(code,year=B)=>D.s[year][U[code].i],getC=code=>D.c[A+'-'+B][U[code].i];
const palettes=()=>{const none=[T('Insufficient data','ទិន្នន័យមិនគ្រប់គ្រាន់'),'#a596ac'],other=[T('Other paddy','ដីស្រែផ្សេងទៀត'),'#d2dbc4'];return [
[[T('Detected','បានរកឃើញ'),'#007452'],other,none],
[[T('Gain','កើន'),'#008760'],[T('Loss','ថយ'),'#d84c19'],[T('Both seasons','ទាំងពីររដូវ'),'#524999'],[T('Neither season','គ្មានទាំងពីររដូវ'),'#dce1cd'],none],
[[T('January','មករា'),'#b26113'],[T('February','កុម្ភៈ'),'#00765e'],[T('March','មីនា'),'#6851a8'],other,none]][mode]};
const labels=()=>[T('Detected (ha)','រកឃើញ (ហិកតា)'),T('Observed','បានសង្កេត'),T('Gain','កើន'),T('Loss','ថយ'),T('Both','ទាំងពីរ'),T('Net','សុទ្ធ'),T('Net %','សុទ្ធ %')];
function localize(){
 const homeLink=$('homeLink')
 homeLink.href=km?'./?lang=km':'./?lang=en'
 homeLink.title=T('Home','ទំព័រដើម')
 homeLink.setAttribute('aria-label',homeLink.title)
 text('creditsLink','Sources & licenses','ប្រភព និងអាជ្ញាបណ្ណ')
 document.documentElement.lang=km?'km':'en';text('eyebrow','CAMBODIA   /   2000–2026','កម្ពុជា   /   ២០០០–២០២៦');text('headline','Dry-season rice monitor','ការតាមដានផ្ទៃដីស្រូវប្រាំង');document.title=$('headline').textContent;
 text('lang','ភាសាខ្មែរ','English');text('about','Data & methods','ទិន្នន័យ និងវិធីសាស្ត្រ');text('find','Find a place or code','ស្វែងរកទីតាំង ឬលេខកូដ');$('query').placeholder=T('Place name or code','ឈ្មោះឡាតាំង ឬលេខកូដ');
 text('base','Baseline','រដូវគោល');text('compare','Comparison','រដូវប្រៀបធៀប');text('decade','10 years','១០ ឆ្នាំ');text('png','Save map','រក្សាទុកផែនទី');text('csv','Export CSV ↓','ទាញយក CSV ↓');
 text('seriesTitle','Detected area by end year','ផ្ទៃដីរកឃើញតាមឆ្នាំបញ្ចប់រដូវ');$('ha').textContent=ha();text('ndtitle','Vegetation greenness · NDVI','សន្ទស្សន៍ភាពបៃតង · NDVI');text('ndsub','Mean across observed paddy by period','មធ្យមភាគលើដីស្រែដែលបានសង្កេតតាមពេល');
 text('refhead','National harvested area · NIS and USDA','ផ្ទៃដីប្រមូលផលទូទាំងប្រទេស · NIS និង USDA');
 text('footer','Sources · NASA MODIS · Ginting et al. Open-SEA-Rice-10 · MLMUPC / WFP / OCHA · NCDD via ODC · Natural Earth. Historical data, refreshed manually.','ប្រភព · NASA MODIS · Ginting et al. Open-SEA-Rice-10 · MLMUPC / WFP / OCHA · NCDD តាម ODC · Natural Earth។ ទិន្នន័យប្រវត្តិសាស្ត្រ ធ្វើបច្ចុប្បន្នភាពដោយដៃ។');
 for(let [id,en,kh] of [['plus','Zoom in','ពង្រីក'],['minus','Zoom out','បង្រួម'],['home','Show Cambodia','បង្ហាញកម្ពុជាទាំងមូល'],['close','Close','បិទ'],['map','Interactive map of Cambodia','ផែនទីអន្តរកម្មនៃកម្ពុជា']]){$(id).setAttribute('aria-label',T(en,kh));$(id).title=T(en,kh)}
 for(let i=1;i<5;i++)$('l'+i).textContent=levels()[i];
 $('history').innerHTML='<p>'+T('Source years are shown as published. A harvested hectare and a detected hectare describe different measures. Gaps are left unfilled.','ឆ្នាំយោងតាមប្រភពដើម។ ផ្ទៃដីប្រមូលផល និងផ្ទៃដីរកឃើញដោយផ្កាយរណបជារង្វាស់ខុសគ្នា។ ឆ្នាំដែលខ្វះទិន្នន័យត្រូវបានទុកចន្លោះ។')+'</p><table><tr><th>'+T('Source year','ឆ្នាំយោង')+'</th><th>'+T('Harvested (ha)','ប្រមូលផល (ហិកតា)')+'</th><th>'+T('Source','ប្រភព')+'</th></tr>'+D.ref.map(r=>'<tr><td>'+r.year_label+'</td><td>'+num(+r.harvested_ha)+'</td><td>'+r.source+(r.status=='estimate'?T(' estimate',' ប៉ាន់ស្មាន'):'')+'</td></tr>').join('')+'</table>';
}
function shape(g){
 let path=new Path2D(),bbox=[1e9,1e9,-1e9,-1e9];
 function add(g){
 if(g.type=='GeometryCollection'){g.geometries.forEach(add);return}
 let lines=g.type=='MultiPolygon'?g.coordinates.flat():g.type=='LineString'?[g.coordinates]:g.coordinates;
 for(const line of lines){for(let i=0;i<line.length;i++){const [x,y]=line[i];if(!i)path.moveTo(x,y);else path.lineTo(x,y);bbox[0]=Math.min(x,bbox[0]);bbox[1]=Math.min(y,bbox[1]);bbox[2]=Math.max(x,bbox[2]);bbox[3]=Math.max(y,bbox[3])}if(g.type.includes('Polygon'))path.closePath()}}
 add(g);return {path,bbox,type:g.type}}
function code(u,v){
 if(v==255)return -1;
 if(mode==0)return v==254?2:v?0:1;
 if(mode==2)return v==254?4:v==0?3:v<=5?0:v<=7?1:2;
 if(u>=254||v>=254)return 4;
 return u?v?2:1:v?0:3}

let eligible,cellCount;
const pindex=year=>(year-y[0])*cellCount;
function paint(){
 const colors=palettes().map(([,c])=>parseInt('ff'+c.slice(5)+c.slice(3,5)+c.slice(1,3),16)),pic=lc.createImageData(W,H),pix=new Uint32Array(pic.data.buffer);
 let off=pindex(A),last=pindex(B),allow=ids.map(x=>x&&(k=='KH'||x.code.startsWith(k)));
 for(let j=0;j<N;j++){
  const index=eligible[j]
  if(index>=0 && allow[F[j]])pix[j]=colors[code(raw[off+index],raw[last+index])]
 }
 lc.putImageData(pic,0,0);draw()
}
const pos=(x,y)=>[(x-102.25)*468,(14.75-y)*480];
function draw(){
 if(!G)return;
 let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 const d=Math.min(2,Math.max(1.5,devicePixelRatio));cv.width=w*d;cv.height=h*d;ctx.scale(d,d);
 scale=Math.min((w-23)/W,(h-18)/H)*zoom;
 ctx.fillStyle='#e5ede7';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
 const screen=(x,y)=>[w/2+(x-cx)*scale,h/2+(y-cy)*scale],visible=([l,t,r,b])=>l<cx+w/(2*scale)&&r>cx-w/(2*scale)&&t<cy+h/(2*scale)&&b>cy-h/(2*scale);
 for(let q of children.KH){ctx.fillStyle=k=='KH'?'#fcfaf0':'#f2f4ee';ctx.fill(G[q.code].path,'evenodd')}
 if(G[k]){ctx.fillStyle='#fffdf3';ctx.fill(G[k].path,'evenodd')}
 ctx.imageSmoothingEnabled=scale<1;ctx.imageSmoothingQuality='high';ctx.drawImage(layer,0,0);
 for(let [g,n] of water){ctx.fillStyle='#abd3dd';ctx.strokeStyle='#86bacd';ctx.lineWidth=(n=='Mekong'?2.4:n=='Tonle Sap'?1.5:.85)/scale;if(g.type.includes('Polygon'))ctx.fill(g.path,'evenodd');else ctx.stroke(g.path)}
 const depth=Math.min(3,Math.max(U[k].level+1,zoom>6?3:zoom>2?2:1));
 for(let l=depth;l>=1;l--){
  ctx.strokeStyle=l==1?'#526f65':l==2?'#70877c':'#8d9e91';ctx.lineWidth=(l==1?.95:.72)/scale;
  for(let u of units)if(u.level==l&&G[u.code]&&visible(G[u.code].bbox))ctx.stroke(G[u.code].path)
 }
 if(G[k]){ctx.strokeStyle='#0c483a';ctx.lineWidth=2.2/scale;ctx.stroke(G[k].path)}
 ctx.restore();
 let size=w<500?10:12;
 const tag=(n,x,y,lake=false)=>{
  ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.font='600 '+size+'px Kh, Segoe UI, sans-serif';ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle='#fffff4e8';ctx.fillStyle=lake?'#28637a':'#28453d';if(lake)ctx.rotate(.5);ctx.strokeText(n,0,-7);ctx.fillText(n,0,-7);
  if(!lake){ctx.beginPath();ctx.arc(0,0,2.7,0,7);ctx.stroke();ctx.fill()}ctx.restore()
 };
 if(zoom<5)for(let [key,x,y] of [['02',103.2,13.08],['17',103.83,13.38],['12',104.93,11.56],['10',106,12.49],['19',105.97,13.54],['07',104.18,10.61],['06',104.89,12.71],['lake',104.17,12.72]]){
 if(w<620&&key=='06')continue;
 tag(key=='lake'?T('Tonlé Sap','បឹងទន្លេសាប'):name(U[key]),...screen(...pos(x,y)),key=='lake')}
 pins=[];
 if(U[k].level>=2||zoom>9){
  for(let v of V){if(!v.lon||k!='KH'&&!v.code.startsWith(k))continue;let [x,y]=screen(...pos(v.lon,v.lat));if(x<0||y<0||x>w||y>h)continue;pins.push([v,x,y]);ctx.fillStyle='#8b4417';ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,zoom>20?4:3,0,7);ctx.fill();ctx.stroke()}
  const chosen=pins.find(([v])=>v.code==village);
  if(chosen){let [v,x,y]=chosen;ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fillStyle='#b24c12';ctx.fill();ctx.stroke();tag(name(v),Math.min(w-64,Math.max(64,x)),y-7)}
 }
 ctx.fillStyle='#173c34';ctx.textAlign='left';ctx.font='12px Kh, sans-serif';const kmn=[.25,.5,1,2,5,10,20,50,100].filter(i=>i*4.32*scale<=90).at(-1)||.25;ctx.fillText(kmn+T(' km',' គម'),14,h-21);ctx.fillRect(14,h-16,kmn*4.32*scale,2);ctx.textAlign='right';ctx.fillText(T('N ↑','ជើង ↑'),w-14,h-13)
}
function fit(){
 let g=G[k]||G[k.slice(0,-2)];
 if(!g){cx=W/2;cy=H/2;zoom=1;return}
 let [l,t,r,b]=g.bbox;cx=(l+r)/2;cy=(t+b)/2;zoom=Math.min(72,.78*Math.min(W/(r-l),H/(b-t)));
 if(village&&U[village].lon){let [x,y]=pos(U[village].lon,U[village].lat);cx=(cx+x)/2;cy=(cy+y)/2;zoom=Math.min(78,Math.max(26,zoom*.91))}
}
function choose(c){
 if(!U[c])return;village=U[c].level==4?c:'';k=village?U[c].parent:c;sort=1;dir=-1;$('matches').hidden=true;$('query').value='';fit();update()
}
function limit(){cx=Math.max(0,Math.min(W,cx));cy=Math.max(0,Math.min(H,cy));if(zoom==1){cx=W/2;cy=H/2}}
function magnify(f,x=0,y=0){let old=zoom;zoom=Math.max(1,Math.min(96,zoom*f));cx+=x/scale*(1-old/zoom);cy+=y/scale*(1-old/zoom);limit();draw()}
$('plus').onclick=()=>magnify(1.5);$('minus').onclick=()=>magnify(1/1.5);$('home').onclick=()=>choose('KH');
cv.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();magnify(e.deltaY>0?.8:1.25,e.offsetX-cv.clientWidth/2,e.offsetY-cv.clientHeight/2)};
let drag;const tip=$('tip');
function point(e){
 let x=Math.floor(cx+(e.offsetX-cv.clientWidth/2)/scale),y=Math.floor(cy+(e.offsetY-cv.clientHeight/2)/scale);
 let p=pins.find(([,x,y])=>Math.hypot(x-e.offsetX,y-e.offsetY)<7);
 if(p)return [p[0],-1];
 if(x<0||y<0||x>=W||y>=H)return [];
 let i=y*W+x;return [ids[F[i]],i]}
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy];cv.setPointerCapture(e.pointerId);tip.hidden=true};
cv.onpointermove=e=>{
 if(drag){cx=drag[2]-(e.clientX-drag[0])/scale;cy=drag[3]-(e.clientY-drag[1])/scale;limit();draw();return}
 tip.hidden=true;let [r,i]=point(e);if(!r)return;
 let m=eligible[i]<0?-1:code(raw[pindex(A)+eligible[i]],raw[pindex(B)+eligible[i]]);
 tip.innerHTML='<b>'+esc(name(r))+' · '+r.code+'</b><br>'+esc(name(U[r.parent]))+' · '+esc(name(U[r.code.slice(0,2)]))+(i<0?'':k!='KH'&&!r.code.startsWith(k)?'':m<0?'<br>'+T('Outside eligible paddy','ក្រៅផ្ទៃដីស្រែដែលបានជ្រើស'):'<br>'+palettes()[m][0]+' · '+D.f[i]+T('% paddy','% ដីស្រែ'));
 tip.hidden=false;tip.style.left=Math.min(e.offsetX+12,cv.clientWidth-tip.offsetWidth-7)+'px';tip.style.top=Math.max(4,e.offsetY-tip.offsetHeight-9)+'px'};
cv.onpointerup=e=>{if(drag&&Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<5){
 let [r]=point(e);if(r){let n=2;while(n<6&&k.startsWith(r.code.slice(0,n)))n+=2;choose(r.level==4?r.code:r.code.slice(0,n))}}
 drag=null};
cv.onpointercancel=()=>drag=null;cv.onpointerleave=()=>tip.hidden=true;
new ResizeObserver(draw).observe($('stage'));
function filters(){
 let parent='KH',list;
 for(let i=1;i<=4;i++){
 let s=$('s'+i);list=parent?children[parent]||[]:[];
 s.innerHTML='<option value="">'+(i==1?levels()[0]:T('All','ទាំងអស់'))+'</option>'+list.map(r=>'<option value="'+r.code+'">'+esc(name(r))+' · '+r.code+'</option>').join('');
 s.disabled=!list.length;
 s.value=i==4?village:k!='KH'&&k.length>=2*i?k.slice(0,i*2):'';
 let prev=parent;s.onchange=()=>choose(s.value||prev);parent=s.value
 }
}
function lookup(q){return q.toLowerCase().replace(/[០-៩]/g,c=>c.charCodeAt(0)-6112).replace(/[\s\u200b'’.-]/g,'')}
$('query').oninput=()=>{
 const q=lookup($('query').value),box=$('matches');box.hidden=!q;if(!q)return;
 const matches=Object.values(U).filter(r=>r.level&&r.key.includes(q)).sort((a,b)=>Number(b.code===q)-Number(a.code===q)||Number(b.code.startsWith(q))-Number(a.code.startsWith(q))||a.level-b.level).slice(0,30);
 box.innerHTML=matches.map(r=>'<button data-go="'+r.code+'">'+esc(name(r))+'<small>'+r.code+' · '+levels()[r.level]+' · '+esc(name(U[r.parent]))+'</small></button>').join('')||T('No matches','រកមិនឃើញ');box.querySelectorAll('button').forEach(e=>e.onclick=()=>choose(e.dataset.go))
};
$('query').onkeydown=e=>{if(e.key=='Escape')$('matches').hidden=true;if(e.key=='Enter'&&!$('matches').hidden)$('matches').querySelector('button')?.click()};
document.addEventListener('click',e=>{if(!$('search').contains(e.target))$('matches').hidden=true});

function summary(){
 let [ar,ob,el,lo,hi]=getS(k),[gain,loss,both,common,delta,strict]=getC(k),net=gain==null?null:gain-loss;
 const flags=[];
 if(A<2016)flags.push(T('Historical estimate · The 2021 paddy mask misses former fields. Changes in irrigation and crop timing may affect detection. All seasons use 2023 boundaries.','ការប៉ាន់ស្មានប្រវត្តិសាស្ត្រ · ផែនទីស្រែឆ្នាំ ២០២១ អាចខកខានដីស្រែចាស់។ ការប្រែប្រួលប្រព័ន្ធធារាសាស្ត្រ និងពេលដាំដុះអាចប៉ះពាល់ដល់លទ្ធផល។ គ្រប់រដូវប្រើព្រំដែនឆ្នាំ ២០២៣។'));
 if(U[k].level===3&&U[k].status!='no_polygon')flags.push(T('Commune estimates use 250 m observations. Individual fields may be smaller than one cell.','ការប៉ាន់ស្មានតាមឃុំប្រើទិន្នន័យកម្រិត ២៥០ ម៉ែត្រ។ ស្រែខ្លះអាចតូចជាងក្រឡាមួយ។'));if(village)flags.push(esc(name(U[village]))+' · '+(U[village].lon?T('Village point.','ទីតាំងភូមិ។'):T('No verified point.','គ្មានទីតាំងដែលបានផ្ទៀងផ្ទាត់។'))+' '+T('Numbers refer to the commune of ','តួលេខខាងក្រោមសម្រាប់ឃុំ ឬសង្កាត់ ')+esc(name(U[k]))+T('. Village boundaries are unavailable.','។ មិនមានព្រំប្រទល់ភូមិទេ។'));
 if(U[k].status=='no_polygon')flags.push(T('No matched polygon. The map shows the parent district for context.','គ្មានព្រំប្រទល់ត្រូវគ្នា។ ផែនទីបង្ហាញស្រុកដែលពាក់ព័ន្ធ។'));
 else if(!el)flags.push(T('No eligible paddy in the 2021 footprint.','គ្មានដីស្រែស្របតាមលក្ខខណ្ឌក្នុងផែនទីឆ្នាំ ២០២១។'));
 else if(!ob||ob/el<.75||common/el<.75)flags.push(T('Limited observations. Less than 75% coverage for this season or pair.','ទិន្នន័យមានកម្រិត។ ភាគរយសង្កេតបានតិចជាង ៧៥% ក្នុងរដូវនេះ ឬរដូវទាំងពីរ។'));
 if(el>0&&el<100)flags.push(T('Small footprint. Interpret percentages carefully.','ផ្ទៃដីតូច។ សូមប្រុងប្រយ័ត្នក្នុងការបកស្រាយភាគរយ។'));
 if(U[k].status=='name_conflict')flags.push(T('Source names disagree. Check code 100506.','ប្រភពមានឈ្មោះខុសគ្នា។ សូមពិនិត្យលេខកូដ 100506។'));
 if(delta!=null&&delta*net<0)flags.push(T('The estimated direction reverses when matching observation dates.','ទិសដៅបម្រែបម្រួលបញ្ច្រាសនៅពេលប្រើតែកាលបរិច្ឆេទដូចគ្នា។'));
 $('flags').hidden=!flags.length;$('flags').innerHTML=flags.join(' ');
 $('summary').innerHTML='<div class="between"><b>'+T('Candidate rice area','ផ្ទៃដីអាចមានស្រូវប្រាំង')+'</b><span class="tag">'+season(B)+'</span></div><div class="huge"><b>'+num(ar)+'</b> <span>'+ha()+'</span></div><small>'+T('Observed share of eligible paddy','ភាគរយដីស្រែដែលអាចសង្កេតបាន')+' · '+pct(ob,el)+'</small><div class="metrics">'+[gain,loss,net].map((n,i)=>'<div><small>'+[labels()[2],labels()[3],labels()[5]][i]+' ('+ha()+')</small><b class="'+['positive','negative',status(n)][i]+'">'+(i==2?signed(n):num(n))+'</b></div>').join('')+'</div><b>'+T('Same land in both seasons','លើដីដូចគ្នាក្នុងរដូវទាំងពីរ')+'</b><div>'+ (common?num(both+loss)+' → '+num(both+gain)+' '+ha()+' ('+pct(net,both+loss)+')':'—')+'</div><small>'+T('Comparable area','ផ្ទៃដីអាចប្រៀបធៀបបាន')+' · '+num(common)+' '+ha()+'</small><details><summary>'+T('Sensitivity checks','ការពិនិត្យភាពប្រែប្រួល')+'</summary><div class="small">'+T('Changing thresholds','ប្ដូរកម្រិតកំណត់')+' · '+num(lo)+' – '+num(hi)+' '+ha()+'<br>'+T('Same dates only','តែកាលបរិច្ឆេទដូចគ្នា')+' · '+signed(delta)+' '+ha()+' / '+num(strict)+' '+ha()+'</div></details>';
}
function charts(){
 let max=Math.max(1,...y.map(z=>getS(k,z)[0]||0));
 $('years').innerHTML=y.map(z=>{let [n]=getS(k,z),col=z==B?'#00725c':z==A?'#b67b27':'#a9c3b6';return '<button data-y="'+z+'" aria-label="'+season(z)+' '+num(n)+' '+ha()+'" class="'+(z==B?'selected':z==A?'ref':'')+'"><span><em style="height:'+(n?Math.max(2,n/max*100):n===null?4:0)+'%;background:'+(n===null?'#b3a6bc':col)+'"></em></span><b>'+((z-y[0])%5===0?String(z):'')+'</b></button>'}).join('');
 let read=z=>{let [n,o,e]=getS(k,z);$('read').textContent=season(z)+' · '+num(n)+' '+ha()+' · '+labels()[1]+' '+pct(o,e)};
 $('years').querySelectorAll('button').forEach(e=>{let z=+e.dataset.y;e.onpointerenter=e.onfocus=()=>read(z);e.onclick=()=>{if(z==y[0])A=z;else{B=z;if(A>=B)A=B-1}update()}});$('years').onpointerleave=()=>read(B);read(B);
 let svg='',lines=[],colors=['#a56a14','#006e5b'],curves=[A,B].map(z=>D.t[z][U[k].i]);
 for(let t of [0,.2,.4,.6,.8]){let y=93-99*t;svg+='<path d="M30 '+y+'h307" stroke="#dde6df"/><text x="1" y="'+(y+4)+'">'+t.toFixed(1)+'</text>'}
 const months=T(['Nov','Dec','Jan','Feb','Mar','Apr'],['វិច្ឆិកា','ធ្នូ','មករា','កុម្ភៈ','មីនា','មេសា']);
 months.forEach((m,i)=>svg+='<text text-anchor="middle" x="'+(40+i*58)+'" y="128">'+m+'</text>');
 curves.forEach((track,j)=>{let x=i=>40+29*i,Y=n=>93-n*99;
 track.forEach((n,i)=>{if(n==null)return;if(i&&track[i-1]!=null)svg+='<line stroke="'+colors[j]+'" stroke-width="2.4" '+(j?'':'stroke-dasharray="4 3"')+' x1="'+x(i-1)+'" x2="'+x(i)+'" y1="'+Y(track[i-1])+'" y2="'+Y(n)+'"/>';svg+='<circle r="3" fill="'+colors[j]+'" cx="'+x(i)+'" cy="'+Y(n)+'"/>'})});
 for(let i=0;i<11;i++)svg+='<rect x="'+(26+i*29)+'" width="29" height="111" fill="transparent" data-i="'+i+'"/>';
 $('ndvi').innerHTML='<g font-family="Kh,Segoe UI,sans-serif" font-size="11" fill="#50665c">'+svg+'</g>';
 const show=i=>$('curves').innerHTML=[A,B].map((z,j)=>dot(colors[j])+D.cal[(z-y[0])*11+i].start+' · '+num(curves[j][i],3)).join(' &nbsp; ');
 $('ndvi').querySelectorAll('rect').forEach(r=>r.onpointerenter=()=>show(+r.dataset.i));show(5)
}
function getRow(r){let [a,o,e]=getS(r.code),[g,l,b,c]=getC(r.code);return [r,a,e?o/e*100:null,g,l,b,c?g-l:null,c&&b+l?(g-l)/(b+l)*100:null]}
const yn=r=>r.lon?T('Verified point','ទីតាំងបានផ្ទៀងផ្ទាត់'):T('List only','មានតែឈ្មោះ');
function table(){
 let depth=U[k].level+1,pts=depth==4;
 let items=children[k]||[],heads=pts?[levels()[4],T('Code','លេខកូដ'),T('Location','ទីតាំង')]:[levels()[depth],...labels()];
 $('rank').textContent=levels()[depth]+' · '+items.length;
 text('hint','Select a name to zoom or a heading to sort','ជ្រើសឈ្មោះដើម្បីពង្រីក ឬចំណងជើងដើម្បីតម្រៀប');
 $('subnote').textContent=pts?T('Village points identify locations. All statistics above refer to the commune.','ចំណុចភូមិបង្ហាញទីតាំង។ ស្ថិតិខាងលើសម្រាប់ឃុំ ឬសង្កាត់។'):T('Area and coverage use the comparison season. Change uses only land observed in both seasons. A dash denotes unavailable data.','ផ្ទៃដី និងភាគរយសង្កេតសម្រាប់រដូវប្រៀបធៀប។ បម្រែបម្រួលគិតតែលើដីសង្កេតបានទាំងពីររដូវ។ សញ្ញា — មានន័យថាគ្មានទិន្នន័យ។');
 $('th').innerHTML='<tr>'+heads.map((n,i)=>'<th tabindex="0" data-i="'+i+'">'+n+(i==sort?(dir>0?' ↑':' ↓'):'')+'</th>').join('')+'</tr>';
 $('th').querySelectorAll('th').forEach(e=>{e.onclick=()=>{let i=+e.dataset.i;dir=sort==i?-dir:i?-1:1;sort=i;table()};e.onkeydown=x=>{if(x.key=='Enter')e.click()}});
 tableRows=items.map(r=>pts?[r,r.code,yn(r)]:getRow(r));
 const val=r=>sort?r[sort]:name(r[0]);
 tableRows.sort((x,y)=>{let a=val(x),b=val(y);return a==null?1:b==null?-1:dir*(typeof a=='string'?a.localeCompare(b,km?'km':'en'):a-b)});
 $('tb').innerHTML=tableRows.map(([r,...ns])=>'<tr><td><button data-id="'+r.code+'">'+(r.code===village?'● ':'')+esc(name(r))+'</button></td>'+ns.map((n,j)=>'<td class="'+(j>=5?status(n):'')+'">'+(pts?n:n==null?'—':j==1||j==6?num(n,1)+'%':j==5?signed(n):num(n))+'</td>').join('')+'</tr>').join('');
 $('tb').querySelectorAll('button').forEach(e=>e.onclick=()=>{choose(e.dataset.id);$('app').scrollIntoView()});
}
function update(){enhance();
 filters();$('a').value=A;$('b').value=B;
 $('unitName').textContent=name(U[k])+(k=='KH'?'':' · '+k);
 $('subtitle').textContent=modeLabels()[mode]+'   /   '+(mode==1?season(A)+' → ':'')+season(B);
 document.querySelectorAll('[data-m]').forEach(e=>{let j=+e.dataset.m;e.textContent=modeLabels()[j];e.classList.toggle('on',mode===j);e.setAttribute('aria-pressed',mode===j)});
 $('legend').innerHTML=palettes().map(([n,c])=>'<span>'+dot(c)+n+'</span>').join('');
 text('warn','Experimental satellite detections within mapped 2021 paddy. In 2025–26 the national screen detected 407,942 ha. USDA estimates 880,000 ha harvested. Use the map for field checks.','នេះជាលទ្ធផលសាកល្បងតាមផ្កាយរណបលើដីស្រែក្នុងផែនទីឆ្នាំ ២០២១។ រដូវ ២០២៥–២៦ រកឃើញ ៤០៧ ៩៤២ ហិកតាទូទាំងប្រទេស។ USDA ប៉ាន់ស្មានផ្ទៃដីប្រមូលផល ៨៨០ ០០០ ហិកតា។ សូមប្រើផែនទីនេះដើម្បីផ្ទៀងផ្ទាត់នៅទីវាល។');
 summary();charts();table();paint();
 $('irrigationShortcut').textContent=T('Irrigation directory for this area →','បញ្ជីធារាសាស្ត្រសម្រាប់តំបន់នេះ →');
 $('irrigationShortcut').onclick=()=>{irrigationProvince=k==='KH'?'KH':k.slice(0,2);location.hash='#irrigation'};
 try{let url=new URL(location.href);for(let [key,value] of Object.entries({lang:km?'km':'en',code:village||k,base:A,year:B,view:mode}))url.searchParams.set(key,value);history.replaceState(null,'',url)}catch{}
}

function methods(){
 $('infoTitle').textContent=$('about').textContent;
 const paragraphs=[
 ['Map navigation','ការប្រើផែនទី','Search by Latin name or code. Select a region to zoom. Use the path above the map to go back.','ស្វែងរកតាមឈ្មោះឡាតាំង ឬលេខកូដ។ ជ្រើសតំបន់ដើម្បីពង្រីក។'],
 ['What counts as rice?','ការកំណត់ផ្ទៃដីស្រូវ','We screen nominal 250 m MODIS cells with at least 10% paddy in Open-SEA-Rice-10 (2021). Only the paddy share contributes hectares. We require a low NDVI of 0.40 or less, a rise of at least 0.23 to a January–March peak of 0.55 or more, an adjacent reading ≥0.44 and a subsequent decline of ≥0.14. Peak month indicates composite start. Other crops can mimic rice. Newer paddies and small fields may be missed. No field accuracy has been established.','ជ្រើសក្រឡា MODIS ប្រហែល ២៥០ ម៉ែត្រ ដែលមានដីស្រែយ៉ាងតិច ១០% ក្នុងផែនទីឆ្នាំ ២០២១។ គិតផ្ទៃដីតែចំណែកដីស្រែ។ សន្ទស្សន៍ NDVI ចាប់ពី ០,៤០ ឬទាបជាងនេះ កើនយ៉ាងតិច ០,២៣ ដល់កំពូលយ៉ាងតិច ០,៥៥ ពីខែមករាដល់មីនា។ តម្លៃជាប់កំពូលយ៉ាងតិច ០,៤៤ ហើយថយក្រោយយ៉ាងតិច ០,១៤។ ខែបង្ហាញតាមថ្ងៃចាប់ផ្ដើមទិន្នន័យសរុប។ ដំណាំផ្សេងអាចមានលក្ខណៈស្រដៀង។ ស្រែថ្មី ឬតូចអាចមិនត្រូវបានរកឃើញ។ មិនទាន់បានវាយតម្លៃភាពត្រឹមត្រូវនៅទីវាលទេ។'],
 ['Coverage and change','ការសង្កេត និងបម្រែបម្រួល','Eleven 16-day observations start in November through April. At least seven must pass quality checks across early, middle and late periods. Two missing Terra slots use Aqua (26 Feb 2023 and 10 Dec 2024). Each bar counts detections for one season. Gain and loss compare only cells observed both years. Dividing net by comparable baseline detections gives net %. Matching dates uses only Terra slots available on both sides. The threshold range varies peak, rise and decline by ±0.04.','ប្រើទិន្នន័យ ១១ ដង រាល់ ១៦ ថ្ងៃ ពីខែវិច្ឆិកាដល់មេសា។ យ៉ាងតិច ៧ ដងត្រូវមានគុណភាពគ្រប់គ្រាន់ រួមទាំងដើម កណ្ដាល និងចុងរដូវ។ ប្រើ Aqua ជំនួស Terra នៅថ្ងៃទី ២៦ កុម្ភៈ ២០២៣ និង ១០ ធ្នូ ២០២៤។ សសរនីមួយៗបង្ហាញផ្ទៃដីរកឃើញក្នុងមួយរដូវ។ ការកើន និងថយគិតតែក្រឡាដែលសង្កេតបានទាំងពីររដូវ។ ភាគរយសុទ្ធធៀបនឹងផ្ទៃដីរកឃើញក្នុងរដូវគោលលើក្រឡាដូចគ្នា។ ការផ្គូផ្គងពេលវេលាប្រើតែ Terra ក្នុងពេលដូចគ្នា។ ការសាកល្បងប្ដូរកម្រិតកំពូល ការកើន និងការថយចំនួន ±០,០៤។'],
 ['Coverage','វិសាលភាព','2023 geography. HDX names and boundaries, 1,646 commune polygons. Six communes lack polygons. Unmatched names display as codes.','ព្រំដែនឆ្នាំ ២០២៣។ ឃុំចំនួន ៦ គ្មានព្រំដែន។ ឈ្មោះដែលមិនត្រូវគ្នាបង្ហាញជាលេខកូដ។'],
 ];
 $('methods').innerHTML=paragraphs.map(([e,h,x,y])=>'<h3>'+T(e,h)+'</h3><p>'+T(x,y)+'</p>').join('')+
 '<h3>'+T('Sources and credits','ប្រភព និងសេចក្តីថ្លែងអំណរគុណ')+'</h3><p>'+
 [['NASA Terra','https://doi.org/10.5067/MODIS/MOD13Q1.061'],['NASA Aqua','https://doi.org/10.5067/MODIS/MYD13Q1.061'],['Microsoft Planetary Computer','https://planetarycomputer.microsoft.com/dataset/modis-13Q1-061'],['Ginting et al. · Open-SEA-Rice-10 · CC BY 4.0','https://zenodo.org/records/14627003'],['MLMUPC / WFP RBB · HDX · CC BY 3.0 IGO','https://data.humdata.org/dataset/cod-ab-khm'],['NCDD / ODC','https://data.opendevelopmentcambodia.net/dataset/cambodia-gazetteer'],['MLMUPC 2023','https://data.opendevelopmentcambodia.net/dataset/list-of-geographical-names-in-cambodia'],['NIS 2021 · 9.1','https://data.opendevelopmentcambodia.net/en/dataset/fc687db9-ec25-4518-ae58-f32d61544bfd/resource/71785f60-208c-4053-a856-a689c5d0eb1f/download/statistical_yearbook__00.12.2021.pdf#page=125'],['USDA FAS 2026','https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Phnom+Penh_Cambodia_CB2026-0003.pdf#page=4'],['Natural Earth','https://naturalearthdata.com'],['© OpenStreetMap contributors / geoBoundaries · ODbL','https://www.openstreetmap.org/copyright']].map(([n,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+n+'</a>').join(' · ')+'</p><details><summary>Noto Sans Khmer · OFL 1.1</summary><div style="white-space:pre-wrap;font-size:12px">'+esc(D.ofl)+'</div></details>';
 $('info').showModal()
}
function download(obj,n){let a=document.createElement('a');a.href=URL.createObjectURL(obj);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('csv').onclick=()=>{
 let head=['code','parent','name_km','name_en','baseline','comparison','detected_ha','observed_pct','gain_ha','loss_ha','both_ha','net_ha','net_pct','common_ha','matched_net_ha','matched_common_ha'];
 let records=[U[k],...(children[k]||[]).filter(i=>i.level<4)].map(r=>[r.code,r.parent,r.code==="KH"?r.kh:"",r.en,A,B,...getRow(r).slice(1),...getC(r.code).slice(3)]);
 if(village){head.push('context_village_code');records[0].push(village)}
 let data=[head,...records].map(row=>row.map(n=>n==null?'':typeof n=='number'?Math.round(n*100)/100:'"'+String(n).replaceAll('"','""')+'"').join(',')).join('\r\n');
 download(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}),'rice_'+k+'_'+A+'_'+B+'.csv')
};
$('png').onclick=()=>{
 let p=document.createElement('canvas');p.width=Math.max(1200,cv.width);p.height=cv.height+195;let g=p.getContext('2d');g.fillStyle='white';g.fillRect(0,0,p.width,p.height);g.drawImage(cv,(p.width-cv.width)/2,73);g.fillStyle='#133d31';g.font='bold 24px Kh,Segoe UI,sans-serif';g.fillText($('unitName').textContent+'   /   '+$('subtitle').textContent,22,44,p.width-44);
 let x=22;g.font='18px Kh,Segoe UI,sans-serif';for(let [n,c] of palettes()){g.fillStyle=c;g.fillRect(x,p.height-97,18,18);g.fillStyle='#113d32';g.fillText(n,x+25,p.height-81);x+=g.measureText(n).width+52}
 g.font='15px Kh,Segoe UI,sans-serif';g.fillText(T('Experimental detections on 2021 paddy','ការរកឃើញសាកល្បងលើដីស្រែឆ្នាំ ២០២១'),22,p.height-48);
 g.fillText('NASA MODIS · Ginting et al. / Open-SEA-Rice-10 · MLMUPC / WFP / HDX · NCDD / ODC · Natural Earth · © OpenStreetMap contributors',22,p.height-18,p.width-44);p.toBlob(o=>download(o,'rice_'+k+'_'+A+'_'+B+'_'+mode+'.png'))
};
$('about').onclick=methods;$('close').onclick=()=>$('info').close();
$('lang').onclick=()=>{km=!km;$('matches').hidden=true;localize();update();archiveRoute();document.fonts.ready.then(draw)};
$('decade').onclick=()=>{A=2016;B=2026;mode=1;update()};
$('a').onchange=()=>{A=+$('a').value;if(A>=B)B=A+1;update()};$('b').onchange=()=>{B=+$('b').value;if(A>=B)A=B-1;update()};
document.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{mode=+e.dataset.m;update()});
async function unpack(s,json=true){
 const bytes=new Uint8Array(await s);
 let r=new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')));
 return json?r.json():r.arrayBuffer()
}
async function init(){
 let buf;
 [D,V,buf]=await Promise.all([unpack(loadLayer(0)),unpack(loadLayer(1)),unpack(loadLayer(2),false)]);
 F=new Uint16Array(buf,0,N);D.f=new Uint8Array(buf,2*N,N);const mask=new Uint8Array(buf,3*N,N);
 eligible=new Int32Array(N);cellCount=0;
 for(let i=0;i<N;i++)eligible[i]=mask[i]?cellCount++:-1;
 raw=new Uint8Array(buf,4*N);
 if(raw.length!==cellCount*D.y.length)throw Error('Wrong grid size');
 units=D.units;y=D.y;U={};ids=[];G={};
 [...units,...V].forEach((r,i)=>{r.i=i;r.level??=4;r.key=lookup(r.code+'|'+r.kh+'|'+r.en);U[r.code]=r;if(r.parent)(children[r.parent]??=[]).push(r);if(r.grid_id)ids[r.grid_id]=r});
 for(let [c,g] of Object.entries(D.shapes))G[c]=shape(g);delete D.shapes;water=D.water.map(([g,s])=>[shape(g),s]);
 const opts=l=>l.map(z=>'<option value="'+z+'">'+season(z)+'</option>').join('');
 $('a').innerHTML=opts(y.slice(0,-1));$('b').innerHTML=opts(y.slice(1));
 if(y.includes(+params.get('year')))B=Math.max(y[1],+params.get('year'));
 A=y.includes(+params.get('base'))?Math.min(B-1,+params.get('base')):B-1;
 if(['0','1','2'].includes(params.get('view')))mode=+params.get('view');
 $('busy').hidden=true;$('app').hidden=false;localize();
 let code=params.get('code');choose(Object.hasOwn(U,code)?code:'KH');document.fonts.ready.then(draw)
}
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
init().then(archiveRoute).catch(e=>{console.error(e);$('busy').textContent='មិនអាចបើកផែនទីបាន។ សូមប្រើកម្មវិធីរុករកថ្មី។ · Unable to load. Try an updated browser.'})



