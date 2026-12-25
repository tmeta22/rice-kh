import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL(file,import.meta.url))
const data=JSON.parse(read('national.json'))
const {prod,trade,census,un,wits}=JSON.parse(read('economy.json'))
assert.equal(data.length,13)
assert.equal(data.reduce((a,d)=>a+d.scenes,0),1985)
assert.equal(Object.keys(data[0].early).length,15)
for(const [i,d] of data.entries()){
 assert.equal(d.year,i+1988)
 assert.equal(d.values.length,26)
 assert(read('landsat/'+d.year+'.png').length>1000)
 for(const [el,any,obs,hit,lo,hi] of d.values)assert(el>=any&&any>=obs&&obs>=hi&&hi>=hit&&hit>=lo&&lo>=0)
 d.values[0].forEach((n,j)=>assert(Math.abs(n-d.values.slice(1).reduce((a,r)=>a+r[j],0))<.14))
}
assert.equal(Object.keys(prod).length,64)
assert.equal(Object.keys(trade).length,64)
assert.equal(Object.keys(un).length,26)
assert.equal(Object.keys(wits).length,50)
for(const v of Object.values(prod))assert(Math.abs(v['Area harvested'][0]*v.Yield[0]/1000/v.Production[0]-1)<.001)
for(const [year,v] of Object.entries(un)){
 for(const flow of ['M','X']){
  const tonnes=v['1006'][flow][0]
  const parts=Object.keys(v).filter(c=>c!=='1006').reduce((s,c)=>s+(v[c][flow]?.[0]??0),0)
  assert(Math.abs(parts-tonnes)<.1)
  if(year<2025)assert(Math.abs(wits[year+(flow==='M'?'I':'E')][1]/1000-tonnes)<5)
 }
}
assert.equal(Object.keys(census).length,26)
for(const col of [3,4,8,9,13,14])assert(Math.abs(Object.entries(census).reduce((a,[k,v])=>a+(k==='KH'?-1:1)*(v[col]||0),0))<=3)
console.log('National screening, census, harvest, trade and source checks passed')
