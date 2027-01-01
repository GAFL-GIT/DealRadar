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

const [mcp]=JSON.parse(readFileSync(new URL('evidence/toronto-mcp.json',import.meta.url)))
assert.equal(mcp.transport,'MCP')
assert.equal(mcp.city,'Toronto')
assert.equal(mcp.label,'Discovery')
assert.equal(mcp.count,3)
assert(!mcp.trace.some(t=>t.failed))
assert.deepEqual(mcp.trace.filter(t=>t.endpoint).map(t=>[t.endpoint,t.status]),[
 ['initialize',200],['notifications/initialized',202],['tools/list',200],
 ...Array.from({length:4},()=>['tools/call',200])
])
assert.deepEqual(mcp.trace.filter(t=>t.tool).map(t=>[t.tool,t.provider??t.route]),[
 ['search','exa'],['execute',routes[0]],['search','firecrawl'],['execute',routes[1]]
])
console.log('MCP discovery',mcp.ms,'ms',mcp.count,'candidates')

const pair=JSON.parse(readFileSync(new URL('evidence/toronto-mcp-pair.json',import.meta.url)))
assert.equal(pair.length,2)
const [replay,original]=pair
assert.deepEqual(original,mcp)
assert.equal(replay.label,'Route replay')
assert.equal(replay.transport,'MCP')
assert.equal(replay.city,mcp.city)
assert.equal(replay.count,mcp.count)
assert(!replay.trace.some(t=>t.failed))
assert.deepEqual(replay.trace.map(t=>t.cached??[t.transport,t.endpoint,t.tool,t.route,t.status]),
 routes.flatMap(route=>[route,['MCP','tools/call','execute',route,200]]))
assert.equal(replay.ms,5190)
assert.equal(mcp.ms,9763)
console.log('Toronto MCP replay',replay.ms,'ms, reduction',mcp.ms-replay.ms,'ms',((1-replay.ms/mcp.ms)*100).toFixed(2)+'%')
