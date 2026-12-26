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
 $$(".price").forEach(p=>{
  const monthly=Number(p.dataset.monthly),yearly=Number(p.dataset.yearly),original=monthly*12,saving=original-yearly;
  const euros=n=>"€"+new Intl.NumberFormat("it-IT",{maximumFractionDigits:0,useGrouping:"always"}).format(n);
  p.replaceChildren(document.createTextNode(euros(billing==="monthly"?monthly:yearly)));const small=document.createElement("small");small.textContent=billing==="monthly"?"/mese":"/anno";p.append(small);
  const info=p.nextElementSibling;info.hidden=billing!=="yearly";info.replaceChildren();
  if(billing==="yearly"){const old=document.createElement("del");old.textContent=euros(original)+"/anno";const badge=document.createElement("span");badge.className="discount-tag";badge.textContent="−"+new Intl.NumberFormat("it-IT",{maximumFractionDigits:1}).format(saving/original*100)+"%";const row=document.createElement("div");row.className="saving-row";row.append(old,badge);const text=document.createElement("strong");text.textContent="Risparmi "+euros(saving)+" all’anno";info.append(row,text)}
 });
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
function cad(canvas){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;c.fillStyle="#eaf3f2";c.fillRect(0,0,w,h);c.lineWidth=1;
 for(let i=0;i<w;i+=25){c.strokeStyle="#cddedc";c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
 for(let i=0;i<h;i+=25){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
 c.fillStyle="#b9e8e080";c.strokeStyle="#168b7e";c.lineWidth=3;c.beginPath();c.moveTo(195,425);c.lineTo(705,425);c.lineTo(705,130);c.lineTo(195,225);c.closePath();c.fill();c.stroke();
 for(const x of [245,655]){c.beginPath();c.arc(x,375,13,0,Math.PI*2);c.stroke();c.beginPath();c.arc(x,375,2,0,Math.PI*2);c.fillStyle="#168b7e";c.fill()}
 c.strokeStyle="#527d7c";c.lineWidth=1.5;c.beginPath();c.moveTo(195,440);c.lineTo(195,485);c.lineTo(705,485);c.lineTo(705,440);c.moveTo(185,485);c.lineTo(205,485);c.moveTo(695,485);c.lineTo(715,485);c.stroke();
 c.fillStyle="#375d5e";c.font="20px Arial";c.textAlign="center";c.fillText("1200 mm",450,512);c.fillText("Ø 20",245,410);c.fillText("Ø 20",655,410);c.font="15px Arial";c.textAlign="left";c.fillText("P1",165,437);c.fillText("P2",712,437);c.fillText("P3",712,125);c.fillText("P4",162,216);
}

const demoStair=window.VetroStair.create($("#product-model"),{yaw:24,pitch:29,zoom:1});
if ($("#cad-model")) cad($("#cad-model"));
const rotation=$("#model-rotation"),material=$("#model-glass");
const viewButtons=$$("[data-view]");
function syncView(name){viewButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===name)))}
function setView(yaw,pitch,name){demoStair.set({yaw,pitch});rotation.value=String(Math.round(yaw));syncView(name)}
rotation.addEventListener("input",()=>{demoStair.set({yaw:Number(rotation.value)});syncView("")});
material.addEventListener("change",()=>demoStair.set({finish:material.value}));
viewButtons.forEach(b=>b.addEventListener("click",()=>{const v={iso:[24,29],side:[0,0],front:[90,8]}[b.dataset.view];setView(v[0],v[1],b.dataset.view)}));
$("#model-zoom-in").addEventListener("click",()=>demoStair.set({zoom:Math.min(1.7,demoStair.state.zoom+.12)}));
$("#model-zoom-out").addEventListener("click",()=>demoStair.set({zoom:Math.max(.65,demoStair.state.zoom-.12)}));
$("#model-reset").addEventListener("click",()=>{material.value="clear";demoStair.set({finish:"clear",zoom:1});setView(24,29,"iso")});
const stage=$("#product-model");let drag=null;
stage.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,yaw:demoStair.state.yaw,pitch:demoStair.state.pitch};stage.setPointerCapture(e.pointerId);stage.classList.add("dragging")});
stage.addEventListener("pointermove",e=>{if(!drag)return;const yaw=((drag.yaw+(e.clientX-drag.x)*.5+540)%360)-180,pitch=Math.max(-8,Math.min(72,drag.pitch+(e.clientY-drag.y)*.3));demoStair.set({yaw,pitch});rotation.value=String(Math.round(yaw));syncView("")});
function stopDrag(){drag=null;stage.classList.remove("dragging")}
stage.addEventListener("pointerup",stopDrag);stage.addEventListener("pointercancel",stopDrag);stage.addEventListener("lostpointercapture",stopDrag);
stage.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.altKey)return;e.preventDefault();demoStair.set({zoom:Math.max(.65,Math.min(1.7,demoStair.state.zoom-e.deltaY*.001))})},{passive:false});
const onMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
if("IntersectionObserver" in window&&!onMotion.matches){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.animate([{opacity:.48,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{duration:420,easing:"ease-out"});observer.unobserve(entry.target)}}},{threshold:.2});
 $$(".features article,.plan").forEach(el=>observer.observe(el));
}
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&nav.classList.contains("open")){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.focus()}});

// Richieste raggiungibili anche dalle pagine delle funzionalità.
const linkIntent=new URLSearchParams(location.search);
if(["trial","demo"].includes(linkIntent.get("request"))){const target=document.querySelector('[data-request="'+linkIntent.get("request")+'"]');if(target)target.click()}
else if(linkIntent.get("info")==="privacy")privacy.showModal();

// Optional plan comparison filter, retaining group headers only where relevant.
const diffToggle = $("#compare-differences");
if (diffToggle) {
 diffToggle.addEventListener("change", () => {
  const differencesOnly = diffToggle.checked;
  $$(".compare-group").forEach(group => {
   let visible = 0;
   group.querySelectorAll(".compare-row").forEach(row => {
    row.hidden = differencesOnly && row.dataset.common === "true";
    if (!row.hidden) visible++;
   });
   group.hidden = visible === 0;
  });
 });
}
