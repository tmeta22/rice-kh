import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const file=name=>readFileSync(new URL(name,import.meta.url))
const unpack=i=>gunzipSync(file('layer'+i+'.bin'))
const data=JSON.parse(unpack(0))
assert.deepEqual(JSON.parse(unpack(1)),[])
assert.deepEqual(data.y,Array.from({length:26},(_,i)=>2001+i))
assert.equal(data.units.length,1886)
assert.equal(data.units[0].code,'KH')
assert.equal(data.cal.length,286)
assert.equal(Object.keys(data.c).length,325)
const grid=unpack(2),N=2574*2352
const cells=grid.subarray(3*N,4*N).reduce((a,b)=>a+b,0)
assert.equal(grid.length,4*N+26*cells)
const observations=file('observations.csv').toString().trim().split(/\r?\n/).slice(1)
assert.equal(observations.length,572)
for(const [index,year] of data.y.entries()){
 const annual=data.s[year]
 assert.equal(annual.length,data.units.length)
 assert.equal(data.t[year].length,annual.length)
 for(const day of data.cal.slice(index*11,index*11+11)){
  assert.equal(day.year,year)
  const date=new Date(day.start)
  const doy=(date-Date.UTC(date.getUTCFullYear(),0,1))/86400000+1
  const prefix=(day.platform==='Terra'?'MOD':'MYD')+'13Q1.A'+date.getUTCFullYear()+String(doy).padStart(3,'0')
  for(const tile of ['h27v07','h28v07'])assert.equal(observations.filter(row=>row.startsWith(prefix+'.'+tile+'.')).length,1)
 }
 for(const [area,obs,eligible] of annual)if(area!==null)assert(area>=0&&area<=obs&&obs<=eligible)
 for(const earlier of data.y.slice(0,index)){
  const pairs=data.c[earlier+'-'+year]
  assert.equal(pairs.length,annual.length)
  for(const [gain,loss,both,common] of pairs)if(common!==null)assert(gain+loss+both<=common+.021)
 }
}
assert.equal(data.s[2026][0][0],407941.74)
console.log('Passed 26 seasons, 325 comparisons, 572 source tiles and '+cells+' display cells')
