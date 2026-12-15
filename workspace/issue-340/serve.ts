import { createMcpEndpoint } from "/home/runner/work/hisho/hisho/engine/lib/mcp/endpoint.ts";
const ep = createMcpEndpoint((s)=>console.log("LOG",s));
const h = ep.open({ agent: "a", tools: [{name:"ping",description:"d",input:{},handle:async()=>({text:"pong"})} as any] });
await Bun.write("/tmp/atomaton-workspace/mcp.json", JSON.stringify({mcpServers:{workspace:{type:"http",url:h.url,headers:{Authorization:h.server.headers[0].value}}}}));
console.log("ready", h.url);
setTimeout(()=>process.exit(0), 60000);
setInterval(()=>{},1000);
