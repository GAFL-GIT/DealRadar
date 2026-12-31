import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const runs=JSON.parse(readFileSync(new URL('evidence/toronto-v2.json',import.meta.url)))
const routes=['exa:post:/search','firecrawl:post:/scrape']
assert.equal(runs.length,2)
for(const [label,n] of [['Discovery',4],['Route replay',2]]){
 const r=runs.find(x=>x.label===label)
 assert.equal(r.city,'Toronto')
 assert.equal(r.count,3)
 const requests=r.trace.filter(x=>x.endpoint)
 assert.equal(requests.length,n)
 assert(requests.every(x=>x.status===200))
 assert.deepEqual(requests.filter(x=>x.endpoint==='call').map(x=>x.route),routes)
 if(n===2) assert.deepEqual(r.trace.filter(x=>x.cached).map(x=>x.cached),routes)
 console.log(label,r.ms,'ms',n,'requests')
}
