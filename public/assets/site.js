"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const config=window.VETRO_CONFIG;
$$(".app-link").forEach(a=>a.href=config.appOrigin.replace(/\/$/,"")+"/");
$("#year").textContent=new Date().getFullYear();
const menu=$(".nav-toggle"),nav=$("#navigation");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)});
$$("nav a").forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}));
let billing="monthly";
$$("[data-billing]").forEach(b=>b.addEventListener("click",()=>{
 billing=b.dataset.billing;$$("[data-billing]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
 $$(".price").forEach(p=>{p.replaceChildren(document.createTextNode("€"+p.dataset[billing]));const small=document.createElement("small");small.textContent=billing==="monthly"?"/mese":"/anno";p.append(small)});
}));
const tabs=$$('[role=tab]');
function selectTab(tab,focus=false){tabs.forEach(t=>{const selected=t===tab;t.setAttribute("aria-selected",String(selected));t.tabIndex=selected?0:-1;document.getElementById(t.getAttribute("aria-controls")).hidden=!selected});if(focus)tab.focus()}
tabs.forEach((t,index)=>{t.addEventListener("click",()=>selectTab(t));t.addEventListener("keydown",e=>{let i;if(e.key==="ArrowRight")i=(index+1)%tabs.length;else if(e.key==="ArrowLeft")i=(index+tabs.length-1)%tabs.length;else if(e.key==="Home")i=0;else if(e.key==="End")i=tabs.length-1;else return;e.preventDefault();selectTab(tabs[i],true)})});
$$("[data-preview]").forEach(link=>link.addEventListener("click",()=>selectTab(document.getElementById(link.dataset.preview))));
const dialog=$("#request-dialog"),form=$("#request-form"),status=$("#form-status"),privacy=$("#privacy-dialog");
let intent="trial",busy=false;
const descriptions={
 trial:["Richiedi la prova gratuita","Accesso Enterprise per 14 giorni dall'attivazione, senza carta e senza rinnovo automatico. Il gestore ti contatterà dopo aver valutato la richiesta."],
 paid:["Richiedi un abbonamento","Il gestore valuterà la richiesta di attivazione. Non verrà effettuato alcun addebito su questo sito."],
 demo:["Richiedi una demo","Richiedi una presentazione delle funzionalità di Vetro Studio. Il gestore ti contatterà per organizzarla."]
};
$$("[data-request]").forEach(b=>b.addEventListener("click",()=>{
 if(busy)return;intent=b.dataset.request;form.reset();form.elements.intent.value=intent;form.elements.plan_id.value=b.dataset.plan||(intent==="trial"?"enterprise-v2":"essential");form.elements.billing.value=billing;$("#request-billing").hidden=intent!=="paid";$("#request-title").textContent=descriptions[intent][0];$("#request-desc").textContent=descriptions[intent][1];status.textContent="";status.className="";form.querySelector(".submit").disabled=false;dialog.showModal();
}));
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>{if(b.closest("dialog")===dialog&&busy)return;b.closest("dialog").close()}));
dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
$("#privacy-open").addEventListener("click",()=>privacy.showModal());
$("#privacy-inline").addEventListener("click",()=>privacy.showModal());
form.addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!form.reportValidity())return;busy=true;const submit=form.querySelector(".submit");submit.disabled=true;submit.textContent="Invio in corso…";status.className="";status.textContent="";
 const data=Object.fromEntries(new FormData(form));
 try{
  const res=await fetch("/api/request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const json=await res.json().catch(()=>({}));if(!res.ok||json.ok!==true)throw new Error(json.error||"Invio non riuscito. Riprova più tardi.");
  status.textContent="Richiesta inviata correttamente. Attendi il contatto del gestore.";form.reset();
 }catch(err){status.className="error";status.textContent=err.message;submit.disabled=false}
 finally{busy=false;submit.textContent="Invia richiesta"}
});
// Original technical illustrations, not screenshots of the live application.
function glass(canvas,angle=0,finish="clear"){
 const c=canvas.getContext("2d"),W=canvas.width,H=canvas.height;c.clearRect(0,0,W,H);
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#eef5f2");bg.addColorStop(1,"#dbe9e6");c.fillStyle=bg;c.fillRect(0,0,W,H);
 const yaw=(45+angle)*Math.PI/180,cs=Math.cos(yaw),sn=Math.sin(yaw),scale=Math.min(W/1000,H/650)*1.12;
 const center=[250,215,100],ox=W*.52,oy=H*.49;
 const P=([x,y,z])=>{x-=center[0];y-=center[1];z-=center[2];return [ox+(x*cs-z*sn)*scale,oy+((x*sn+z*cs)*.38-y*.94)*scale]};
 const depth=([x,y,z])=>x*sn+z*cs+y*.23;
 function line(a,b,color,width=1){c.beginPath();c.moveTo(...P(a));c.lineTo(...P(b));c.strokeStyle=color;c.lineWidth=width*scale;c.stroke()}
 function poly(points,fill,stroke="#7f9b98",width=1.1){c.beginPath();points.map(P).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width*scale;c.stroke()}}
 // ground grid, behind the object
 for(let i=-400;i<=900;i+=55){line([i,-25,-400],[i,-25,650],"#a4bfba30");line([-400,-25,i],[850,-25,i],"#a4bfba30")}
 const n=7,L=75,R=48,Z=245,T=26,faces=[];
 function face(points,fill,stroke,width){faces.push({points,fill,stroke,width,d:points.reduce((a,p)=>a+depth(p),0)/points.length})}
 // concrete cantilever treads: separate solid slabs, not an opaque wedge.
 for(let i=0;i<n;i++){const a=i*L,b=a+L+4,y=i*R+R,z=Z;
  face([[a,y,0],[b,y,0],[b,y,z],[a,y,z]],"#f2f4ee","#a8b7b2",1);
  face([[a,y,z],[b,y,z],[b,y-T,z],[a,y-T,z]],"#b8c5c2","#95a7a3",1);
  face([[b,y,0],[b,y,z],[b,y-T,z],[b,y-T,0]],"#aab9b6","#95a7a3",1);
 }
 faces.sort((a,b)=>a.d-b.d);for(const f of faces)poly(f.points,f.fill,f.stroke,f.width);
 // glass panel sides and fittings. Colour control changes material appearance.
 const fills={clear:["#d2fff482","#48cabc44","#38a79e84"],smoke:["#627e859c","#3854598c","#35575b"],satin:["#f0faf4dc","#d4e5e0dc","#8bb3ac"]};
 const [light,dark,edge]=fills[finish]||fills.clear;
 const glassFaces=[];
 for(let j=0;j<3;j++){const a=j*175,b=Math.min((j+1)*175-7,n*L),y1=a/L*R+42,y2=b/L*R+42,h=188,z=Z+5;
 const pts=[[a,y1,z],[b,y2,z],[b,y2+h,z],[a,y1+h,z]];
 glassFaces.push({a,b,y1,y2,h,z,pts,d:depth([(a+b)/2,(y1+y2+h)/2,z])})}
 glassFaces.sort((a,b)=>a.d-b.d).forEach(({a,b,y1,y2,h,z,pts})=>{
  const fill=c.createLinearGradient(W*.24,H*.20,W*.8,H*.85);fill.addColorStop(0,light);fill.addColorStop(1,dark);
  poly(pts,fill,edge,2);line([a+5,y1+h-6,z],[b-5,y2+h-6,z],"#ffffffaa",2);
  for(const x of [a+22,b-20]){const pt=P([x,x/L*R+67,z+2]);const r=5*scale;c.beginPath();c.arc(...pt,r,0,Math.PI*2);c.fillStyle="#577279";c.fill();c.strokeStyle="#f1faf8";c.lineWidth=1.2*scale;c.stroke()}
 });
 // reference axes and subdued technical measurement.
 c.fillStyle="#517b74";c.font=`${13*scale}px Arial`;c.fillText("X",W*.87,H*.91);c.fillText("Y",W*.08,H*.16);
 c.strokeStyle="#718d8a";c.lineWidth=1;c.beginPath();c.moveTo(W*.10,H*.86);c.lineTo(W*.10,H*.78);c.moveTo(W*.10,H*.86);c.lineTo(W*.18,H*.86);c.stroke();
}
function cad(canvas){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;c.fillStyle="#eaf3f2";c.fillRect(0,0,w,h);c.lineWidth=1;
 for(let i=0;i<w;i+=25){c.strokeStyle="#cddedc";c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
 for(let i=0;i<h;i+=25){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
 c.fillStyle="#b9e8e080";c.strokeStyle="#168b7e";c.lineWidth=3;c.beginPath();c.moveTo(195,425);c.lineTo(705,425);c.lineTo(705,130);c.lineTo(195,225);c.closePath();c.fill();c.stroke();
 for(const x of [245,655]){c.beginPath();c.arc(x,375,13,0,Math.PI*2);c.stroke();c.beginPath();c.arc(x,375,2,0,Math.PI*2);c.fillStyle="#168b7e";c.fill()}
 c.strokeStyle="#527d7c";c.lineWidth=1.5;c.beginPath();c.moveTo(195,440);c.lineTo(195,485);c.lineTo(705,485);c.lineTo(705,440);c.moveTo(185,485);c.lineTo(205,485);c.moveTo(695,485);c.lineTo(715,485);c.stroke();
 c.fillStyle="#375d5e";c.font="20px Arial";c.textAlign="center";c.fillText("1200 mm",450,512);c.fillText("Ø 20",245,410);c.fillText("Ø 20",655,410);c.font="15px Arial";c.textAlign="left";c.fillText("P1",165,437);c.fillText("P2",712,437);c.fillText("P3",712,125);c.fillText("P4",162,216);
}
glass($("#glass-model"));glass($("#product-model"));cad($("#cad-model"));
const rotation=$("#model-rotation"),material=$("#model-glass");
const redraw=()=>glass($("#product-model"),Number(rotation.value),material.value);
rotation.addEventListener("input",redraw);material.addEventListener("change",redraw);
$("#model-reset").addEventListener("click",()=>{rotation.value="0";material.value="clear";redraw()});
const onMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
if("IntersectionObserver" in window&&!onMotion.matches){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.animate([{opacity:.48,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{duration:420,easing:"ease-out"});observer.unobserve(entry.target)}}},{threshold:.2});
 $$(".workflow-grid article,.features article,.plan").forEach(el=>observer.observe(el));
}
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&nav.classList.contains("open")){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.focus()}});
