const cacheName='rice-kh-2026-v11'
const assets=['gis/irr_irrigation_scheme.geojson','gis/irr_canal.geojson','gis/irr_structure.geojson','gis/CISIS_polygon.geojson','gis/CISIS_canal.geojson','gis/CISIS_structure.geojson','irrigation.js','irrigation.json','early-coverage.csv','reports.js','national.json','economy.json','census-2023.csv','rice-data.csv','landsat-scenes.csv','landsat.csv',...Array.from({length:13},(_,i)=>'landsat/'+(1988+i)+'.png'),'./','index.html','atlas.css','archive.js','archive.json','takeo.png','atlas.js','controls.js','layer0.bin','layer1.bin','layer2.bin','192.png','512.png','app.webmanifest']
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('rice-kh-2026-v')&&key!==cacheName)await caches.delete(key)
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(!url.href.startsWith(self.registration.scope)||e.request.method!=='GET')return
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}

