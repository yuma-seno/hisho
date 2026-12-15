import { createMcpEndpoint } from "/home/runner/work/hisho/hisho/engine/lib/mcp/endpoint.ts";
const ep = createMcpEndpoint((s)=>console.log("LOG",s));
const h = ep.open({ agent: "a", tools: [] });
const hdr = { "content-type":"application/json", accept:"application/json, text/event-stream", authorization: h.server.headers[0].value };
for (const body of [
 {jsonrpc:"2.0",id:1,method:"server/discover",params:{}},
 {jsonrpc:"2.0",id:2,method:"initialize",params:{protocolVersion:"2025-06-18",capabilities:{},clientInfo:{name:"x",version:"1"}}},
]) {
  const r = await fetch(h.url,{method:"POST",headers:hdr,body:JSON.stringify(body)});
  console.log(body.method, r.status, r.headers.get("mcp-session-id"), (await r.text()).slice(0,300));
}
process.exit(0);
