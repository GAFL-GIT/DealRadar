import assert from 'node:assert/strict'
process.env.PORT='4188'
process.env.DEALRADAR_LIVE='YES'
process.env.PRODUCK_API_KEY='dummy'
let count=0
const local=global.fetch
global.fetch=async(url,opts)=>{
 assert(url.startsWith('https://agentic.tryproduck.com/api/v1/'))
 const x=JSON.parse(opts.body)
 if(url.endsWith('/search')&&x.provider==='firecrawl'){
 if(count===1)return Response.json({candidates:[]})
 return Response.json({candidates:[{method:'POST',path:'/v2/scrape',routeId:'firecrawl'}]})
 }
 if(url.endsWith('/search'))return Response.json({candidates:[{method:'POST',path:x.query,routeId:x.provider}]})
 count++
 if(x.route_id==='exa')return Response.json({body:{results:[{url:'https://example.org',title:'Example',text:'Phone orders only.'},{url:'http://localhost/'}]}})
 return count===5?new Response('',{status:503}):Response.json({data:{markdown:'Call to reserve.'}})
}
await import('./server.mjs')
const origin='http://127.0.0.1:4188'
const scan=async(o=origin)=>(await local(origin+'/scan',{method:'POST',headers:{origin:o,'Content-Type':'application/json'},body:JSON.stringify({city:'Toronto',approved:true})})).json()
try{
 assert((await scan('https://example.net')).error)
 let missing=await scan()
 assert.equal(missing.rows[0].source,'Exa')
 assert.equal(missing.remaining,5)
 assert.equal(count,1)
 assert(missing.trace.at(-1).warning)
 let a=await scan();assert.equal(a.rows.length,1);assert.equal(a.rows[0].text,['Phone orders only.','Call to reserve.'].join(String.fromCharCode(10)));assert(a.trace.some(x=>x.warning?.includes("/v2/scrape")))
 let b=await scan();assert.equal(b.rows[0].source,'Exa');assert(b.trace[0].cached);assert(b.trace.at(-1).warning)
 assert((await scan()).error);assert.equal(count,5)
 console.log('PASS: missing Firecrawl, v2 discovery, execution, replay, fallback, origin guard and call cap');process.exit(0)
}catch(e){console.error(e);process.exit(1)}
