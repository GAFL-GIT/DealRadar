import {router,toolArgs} from './mcp.mjs'
const key=process.env.PRODUCK_API_KEY
if(!key)throw Error('Set PRODUCK_API_KEY in this terminal first.')
try{
 const pair=await router(key).list()
 for(const t of pair){
  console.log(JSON.stringify({name:t.name,description:t.description,inputSchema:t.inputSchema},null,2).replaceAll(key,'[hidden]'))
  try{toolArgs(t,t.name==='search'?{provider:'exa',query:'/search'}:{route_id:'example',body:{}});console.log('Recognized input format')}catch{console.log('Unrecognized input format. Stop before scanning.');process.exitCode=1}
 }
}catch(e){console.error(e.message.startsWith('MCP ')?e.message:'Connection failed');process.exitCode=1}
