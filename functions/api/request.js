const DEFAULT_APP="https://vetro-studio-3d.pages.dev";
const PLANS=new Set(["essential","professional-v2","enterprise-v2"]);
const INTENTS=new Set(["trial","paid","demo"]);
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
export async function onRequest({request,env={},fetcher=fetch}){
 if(request.method!=="POST")return response({error:"Metodo non consentito."},405);
 const origin=request.headers.get("origin");
 if(origin!==new URL(request.url).origin)return response({error:"Origine non autorizzata."},403);
 if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return response({error:"Formato non valido."},415);
 let body;try{const raw=await request.text();if(raw.length>6000)return response({error:"Richiesta troppo grande."},413);body=JSON.parse(raw)}catch{return response({error:"Richiesta non valida."},400)}
 if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"Richiesta non valida."},400);
 const str=(name,max)=>typeof body[name]==="string"?body[name].trim().slice(0,max):"";
 if(str("website",100))return response({error:"Richiesta non valida."},400);
 const company=str("company",161), email=str("email",201).toLowerCase(), intent=str("intent",20), plan_id=str("plan_id",40);
 if(!company||company.length>160||email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!INTENTS.has(intent)||!PLANS.has(plan_id)||body.acknowledged!=="on")return response({error:"Controlla i campi obbligatori e il piano scelto."},400);
 const mode=intent==="trial"?"trial":"paid";
 const bill=body.billing==="yearly"?"annuale":"mensile";
 const prefix=intent==="demo"?"DEMO COMMERCIALE (solo contatto, non attivare)":intent==="trial"?"PROVA GRATUITA":"RICHIESTA ABBONAMENTO";
 const payload={company,email,phone:str("phone",80),vat:str("vat",60),mode,plan_id,note:`[SITO WEB] ${prefix} · Periodicità indicativa: ${bill} · ${str("note",240)}`};
 try{
  const app=new URL(env.APP_ORIGIN||DEFAULT_APP);
  if(app.protocol!=="https:"||app.username||app.password||app.pathname!=="/"||app.search||app.hash)throw Error("Invalid configuration");
  const upstream=await fetcher(new URL("/api/signup-request",app),{method:"POST",headers:{"Content-Type":"application/json","Origin":app.origin},body:JSON.stringify(payload),redirect:"error",signal:AbortSignal.timeout(12000)});
  const data=await upstream.json().catch(()=>({}));
  if(upstream.ok&&data.ok===true)return response({ok:true});
  if(upstream.status===400)return response({error:"Il gestionale ha rifiutato i dati. Verifica i campi."},400);
  if(upstream.status===429)return response({error:"Troppe richieste. Riprova tra qualche minuto."},429);
  return response({error:"Il gestionale non è disponibile. Riprova tra poco."},502);
 }catch{return response({error:"Il gestionale non è disponibile. Riprova tra poco."},502)}
}
