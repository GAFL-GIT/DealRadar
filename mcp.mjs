const url='https://agentic.tryproduck.com/mcp'
const fail=message=>{throw Error('MCP '+message)}
async function read(res,id){
 const events=res.headers.get('content-type')?.includes('text/event-stream')
 let buf='',size=0
 for await(const chunk of res.body.pipeThrough(new TextDecoderStream())){
  size+=chunk.length
  if(size>4_000_000)fail('response too large')
  buf+=chunk
  if(events){
   const frames=buf.split(/\r?\n\r?\n/)
   buf=frames.pop()
   for(const frame of frames){
    const data=frame.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n')
    if(!data)continue
    const packet=JSON.parse(data)
    if(packet.id===id)return packet
   }
  }
 }
 if(events)fail('stream ended without a matching reply')
 return JSON.parse(buf)
}
export function toolArgs(tool,payload){
 const props=tool.inputSchema?.properties??{}
 const valid=args=>Object.keys(args).every(k=>Object.hasOwn(props,k))&&(tool.inputSchema.required??[]).every(k=>Object.hasOwn(args,k))
 if(valid(payload))return payload
 if(payload.route_id&&valid({routeId:payload.route_id,body:payload.body}))return {routeId:payload.route_id,body:payload.body}
 if(valid({code:payload})){
  if(props.code.type==='object')return {code:payload}
  const spec=[tool.description,props.code.description].join(' ')
  const helper=tool.name==='search'?'search':'call'
  if(props.code.type==='string' && spec.includes('produck.'+helper) && /async\s+arrow\s+function|async\s*\(\s*\)\s*=>/i.test(spec)){
   const code='async () => { return await produck.'+helper+'('+JSON.stringify(payload)+'); }'
   if(code.length>(props.code.maxLength??32000))fail('input exceeds code limit')
   return {code}
  }
  if(/JSON.stringify\(|JSON[- ]encoded (object|string)|serialized JSON/i.test(spec))return {code:JSON.stringify(payload)}
  // Only synthesize known helper calls. Never evaluate server descriptions locally.
  for(const prefix of ['produck.','api.','']){
   const fn=prefix+helper
   if(spec.includes('await '+fn+'({')){
    const call='await '+fn+'('+JSON.stringify(payload)+')'
    if(spec.includes('async () =>'))return {code:'async () => '+call}
    if(spec.includes('return await '+fn+'('))return {code:'return '+call}
   }
  }
 }
 fail('unsupported '+tool.name+' schema. Run node inspect-mcp.mjs before scanning.')
}
export function router(key){
 let session,version,seq=0,tools
 async function rpc(method,params,trace,meta={}){
  const start=performance.now(),id=method==='notifications/initialized'?undefined:++seq
  const event={transport:'MCP',endpoint:method,...meta}
  trace.push(event)
  try{
   const headers={Authorization:'Bearer '+key,Accept:'application/json, text/event-stream','Content-Type':'application/json'}
   if(session)headers['Mcp-Session-Id']=session
   if(version)headers['MCP-Protocol-Version']=version
   const res=await fetch(url,{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(30000),body:JSON.stringify({jsonrpc:'2.0',id,method,params})})
   event.status=res.status
   if(!res.ok)fail('HTTP '+res.status+'. No automatic retry.')
   if(method==='initialize')session=res.headers.get('mcp-session-id')
   if(!id){await res.body?.cancel();return}
   const msg=await read(res,id)
   if(msg.jsonrpc!=='2.0'||msg.id!==id||msg.error||!msg.result||msg.result.isError)fail(method+' rejected or malformed')
   return msg.result
  }catch(e){event.failed=true;tools=undefined;throw e}
  finally{event.ms=Math.round(performance.now()-start)}
 }
 async function list(trace=[]){
  if(tools)return tools
  session=version=undefined
  const init=await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'DealRadar',version:'2.1.1'}},trace)
  version=init.protocolVersion
  if(!['2025-03-26','2025-06-18','2025-11-25'].includes(version))fail('unsupported protocol version')
  await rpc('notifications/initialized',{},trace)
  const result=await rpc('tools/list',{},trace)
  const pair=['search','execute'].map(name=>result.tools?.find(t=>t.name===name)??fail('missing '+name))
  // Some search descriptions omit the syntax documented by the paired execute tool.
  const execute=pair[1].description??''
  if(/async arrow function/i.test(execute)&&execute.includes('produck.search')&&execute.includes('produck.call')&&pair[0].inputSchema?.properties?.code?.type==='string'&&!/JSON[- ]encoded|serialized JSON/i.test(pair[0].description??'')){
   pair[0]={...pair[0],description:(pair[0].description??'')+' [From execute description: async arrow function, produck.search]'}
  }
  tools=pair
  return tools
 }
 return {list,async post(endpoint,payload,trace){
  const pair=await list(trace)
  const tool=pair[endpoint==='search'?0:1]
  const args=toolArgs(tool,payload)
  const result=await rpc('tools/call',{name:tool.name,arguments:args},trace,{tool:tool.name,provider:payload.provider,route:payload.route_id})
  let data=result.structuredContent??result.content?.find(x=>x.type==='text')?.text
  if(typeof data==='string'){try{data=JSON.parse(data)}catch{fail('expected a JSON tool result')}}
  if(!data||data.error||data.ok===false||data.success===false||data.status>=400||data.statusCode>=400)fail('provider result unavailable')
  data=data.result??data
  if(endpoint==='search'){
   const rows=Array.isArray(data)?data:data.candidates??data.routes??data.data?.candidates
   if(!Array.isArray(rows))fail('unknown search response')
   return {candidates:rows.filter(x=>x&&(!x.provider||x.provider===payload.provider)).map(x=>({...x,routeId:x.routeId??x.route_id}))}
  }
  return data
 }}
}
