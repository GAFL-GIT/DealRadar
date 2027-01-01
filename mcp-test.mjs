import assert from 'node:assert/strict'
import {router,toolArgs} from './mcp.mjs'
const local=fetch, methods=[]
Object.assign(process.env,{PORT:'4198',DEALRADAR_TRANSPORT:'MCP',DEALRADAR_LIVE:'YES',PRODUCK_API_KEY:'dummy'})
const tools=['search','execute'].map(name=>({name,inputSchema:{properties:{code:{type:'string',description:'JSON-encoded object'}}}}))
assert.throws(()=>toolArgs({...tools[0],inputSchema:{properties:{code:{type:'string'}}}},{query:'x'}))
assert.deepEqual(toolArgs({inputSchema:{properties:{query:{}}}},{query:'x'}),{query:'x'})
global.fetch=async(url,opts)=>{
 assert.equal(url,'https://agentic.tryproduck.com/mcp')
 const {method,id,params}=JSON.parse(opts.body)
 methods.push(params.name||method)
 const reply=result=>({jsonrpc:'2.0',id,result})
 if(method==='initialize')return Response.json(reply({protocolVersion:'2025-06-18'}),{headers:{'mcp-session-id':'test'}})
 assert.equal(opts.headers['Mcp-Session-Id'],'test')
 if(!id)return new Response(null,{status:202})
 if(method==='tools/list')return Response.json(reply({tools}))
 const x=JSON.parse(params.arguments.code)
 if(params.name==='search'){
  const candidates=[{provider:x.provider,method:'POST',path:x.provider==='exa'?'/search':'/scrape',route_id:x.provider}]
  return Response.json(reply({structuredContent:{candidates}}))
 }
 const data=x.route_id==='exa'?{results:[{title:'Example',url:'https://example.org'}]}:{markdown:'Book by phone'}
 return new Response('data: '+JSON.stringify(reply({content:[{type:'text',text:JSON.stringify(data)}]}))+'\r\n\r\n',{headers:{'content-type':'text/event-stream'}})
}
await import('./server.mjs')
const origin='http://127.0.0.1:4198'
const scan=async()=>await (await local(origin+'/scan',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({city:'Toronto',approved:true})})).json()
try{
 const first=await scan(),second=await scan()
 assert.equal(first.rows[0].source,'Exa + Firecrawl')
 assert.equal(second.trace.filter(t=>t.cached).length,2)
 assert.deepEqual(methods,['initialize','notifications/initialized','tools/list','search','execute','search','execute','execute','execute'])
 assert(!JSON.stringify(second).includes('dummy'))
 global.fetch=async()=>new Response(null,{status:401})
 assert.match((await scan()).error,/HTTP 401/)
 console.log('PASS mock MCP JSON, SSE, session, discovery, replay, schema guard and auth failure')
}catch(e){console.error(e);process.exit(1)}
process.exit(0)
