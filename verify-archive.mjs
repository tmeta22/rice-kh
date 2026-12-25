import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {sample,baseline,rice,scenes}=JSON.parse(readFileSync(new URL('archive.json',import.meta.url)))
assert.equal(new Set(scenes.map(([id])=>id)).size,1179)
assert.equal(scenes.length,1179)
for(const [id,cloud,codes] of scenes){
 assert.match(id,/^L[MT]0[1-5]_L1[A-Z]{2}_\d{6}_\d{8}_/)
 assert(+id.slice(17,21)>=1972&&+id.slice(17,21)<=1989)
 assert(cloud===null||(cloud>=0&&cloud<=100))
 assert(codes.length&&codes.every(code=>+code>=1&&+code<=25))
}
for(let year=1961;year<=1989;year++)assert(rice[year]>0)
assert.equal(rice[1961],2383000)
assert.equal(sample.obs.length,13)
assert.equal(baseline.obs.length,11)
assert.deepEqual(sample.obs.slice(0,11),baseline.obs)
assert.equal(sample.eligible,baseline.eligible)
assert(sample.observed>baseline.observed)
for(const s of [sample,baseline]){
 assert(s.strict<=s.detected&&s.detected<=s.loose&&s.loose<=s.observed&&s.observed<=s.eligible)
 for(const [,q,v] of s.obs)assert(q>=0&&q<=100&&(v==null?q===0:Math.abs(v)<=1))
}
assert.equal(sample.detected,138.45)
console.log('Archive checks passed')
