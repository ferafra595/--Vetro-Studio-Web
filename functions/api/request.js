const DEFAULT_APP="https://app.vetrostudio3d.com";
const PLANS=new Set(["essential","professional-v2","enterprise-v2"]);
const INTENTS=new Set(["trial","paid","demo"]);
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
// Bound bytes while streaming even when Content-Length is missing or false.
async function readJSON(request,max=6000){
 if(Number(request.headers.get("content-length")||0)>max)return {status:413};
 if(!request.body)return {status:400};
 const reader=request.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});let size=0,raw="";
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return {status:413}}raw+=decoder.decode(value,{stream:true})}
  return {value:JSON.parse(raw+decoder.decode())};
 }catch{return {status:400}}finally{reader.releaseLock()}
}
export async function onRequest({request,env={},fetcher=fetch}){
 if(request.method!=="POST")return response({error:"Metodo non consentito."},405);
 const origin=request.headers.get("origin");
 if(origin!==new URL(request.url).origin)return response({error:"Origine non autorizzata."},403);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")||""))return response({error:"Formato non valido."},415);
 const input=await readJSON(request);if(input.status)return response({error:input.status===413?"Richiesta troppo grande.":"Richiesta non valida."},input.status);const body=input.value;
 if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"Richiesta non valida."},400);
 const str=(name,max)=>typeof body[name]==="string"?body[name].trim().slice(0,max):"";
 if(str("website",100))return response({error:"Richiesta non valida."},400);
 const company=str("company",161), email=str("email",201).toLowerCase(), intent=str("intent",20), plan_id=str("plan_id",40);
 if(!company||company.length>160||email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!INTENTS.has(intent)||!PLANS.has(plan_id)||body.acknowledged!=="on")return response({error:"Controlla i campi obbligatori e il piano scelto."},400);
 const mode=intent;
 const bill=body.billing==="yearly"?"annuale":"mensile";
 const prefix=intent==="demo"?"DEMO COMMERCIALE (solo contatto, non attivare)":intent==="trial"?"PROVA GRATUITA":"RICHIESTA ABBONAMENTO";
 const payload={company,email,phone:str("phone",80),vat:str("vat",60),mode,plan_id,source:"web",billing_interval:body.billing==="yearly"?"year":"month",note:`[SITO WEB] ${prefix} · Periodicità indicativa: ${bill} · ${str("note",240)}`};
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
