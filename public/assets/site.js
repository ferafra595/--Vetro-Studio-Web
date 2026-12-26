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
const dialog=$("#request-dialog"),form=$("#request-form"),status=$("#form-status"),privacy=$("#privacy-dialog");
let intent="trial",busy=false;
const descriptions={
 trial:["Richiedi la prova gratuita","Accesso Enterprise per 14 giorni dall'attivazione, senza carta e senza rinnovo automatico. Il gestore ti contatterà dopo aver valutato la richiesta."],
 paid:["Richiedi un abbonamento","Il gestore valuterà la richiesta di attivazione. Non verrà effettuato alcun addebito su questo sito."],
 demo:["Richiedi una demo","Richiedi una presentazione delle funzionalità di Vetro Studio. Il gestore ti contatterà per organizzarla."]
};
$$("[data-request]").forEach(b=>b.addEventListener("click",()=>{
 if(busy)return;intent=b.dataset.request;form.reset();form.elements.intent.value=intent;form.elements.plan_id.value=b.dataset.plan||(intent==="trial"?"enterprise-v2":"essential");$("#request-title").textContent=descriptions[intent][0];$("#request-desc").textContent=descriptions[intent][1];status.textContent="";status.className="";form.querySelector(".submit").disabled=false;dialog.showModal();
}));
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>{if(b.closest("dialog")===dialog&&busy)return;b.closest("dialog").close()}));
dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault()});
$("#privacy-open").addEventListener("click",()=>privacy.showModal());
$("#privacy-inline").addEventListener("click",()=>privacy.showModal());
form.addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!form.reportValidity())return;busy=true;const submit=form.querySelector(".submit");submit.disabled=true;submit.textContent="Invio in corso…";status.className="";status.textContent="";
 const data=Object.fromEntries(new FormData(form));data.billing=billing;
 try{
  const res=await fetch("/api/request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const json=await res.json().catch(()=>({}));if(!res.ok||json.ok!==true)throw new Error(json.error||"Invio non riuscito. Riprova più tardi.");
  status.textContent="Richiesta inviata correttamente. Attendi il contatto del gestore.";form.reset();
 }catch(err){status.className="error";status.textContent=err.message;submit.disabled=false}
 finally{busy=false;submit.textContent="Invia richiesta"}
});
// Original technical illustrations, not screenshots of the live application.
function glass(canvas){
 const c=canvas.getContext("2d"),W=canvas.width,H=canvas.height;c.clearRect(0,0,W,H);
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#ecf3f2");bg.addColorStop(1,"#d4e4e3");c.fillStyle=bg;c.fillRect(0,0,W,H);
 const scale=Math.min(W/1000,H/650)*.85,ox=W*.43,oy=H*.65;
 const P=([x,y,z])=>[ox+(x*.83-z*.72)*scale,oy+(-y+x*.34+z*.31)*scale];
 function poly(points,fill,stroke="#6e918f",width=1.5){c.beginPath();points.map(P).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width*scale;c.stroke()}}
 function line(a,b,color,width=1){c.beginPath();c.moveTo(...P(a));c.lineTo(...P(b));c.strokeStyle=color;c.lineWidth=width*scale;c.stroke()}
 for(let i=-500;i<=850;i+=50){line([i,-20,-300],[i,-20,700],"#9dbbb932");line([-500,-20,i],[850,-20,i],"#9dbbb932")}
 // stepped platform from right rear toward left front
 const n=7,L=73,R=47,Z=230;
 for(let i=n-1;i>=0;i--){const a=i*L,b=a+L,y=i*R+R;
  poly([[a,0,Z],[b,0,Z],[b,y,Z],[a,y,Z]],"#b5c5c7","#8da4a5");
  poly([[a,y,0],[b,y,0],[b,y,Z],[a,y,Z]],"#edf1ee","#9fb1ae");
  poly([[a,y,0],[a,y,Z],[a,y-R,Z],[a,y-R,0]],"#d2dddb","#a0b0af")
 }
 // outer side glass railing, transparent layers
 for(let j=0;j<3;j++){const a=j*170,b=Math.min((j+1)*170-5,n*L),y1=a/L*R+45,y2=b/L*R+45,h=190,z=Z+5;
 const fill=c.createLinearGradient(W*.3,0,W*.8,H);fill.addColorStop(0,"#d4faf279");fill.addColorStop(.55,"#8edbd368");fill.addColorStop(1,"#29a99c42");
 poly([[a,y1,z],[b,y2,z],[b,y2+h,z],[a,y1+h,z]],fill,"#4cafa5",2.4);
 line([a+7,y1+h-8,z],[b-7,y2+h-8,z],"#f3ffffbb",2);
 for(const x of [a+22,b-20]){const pt=P([x,x/L*R+71,z+2]);c.beginPath();c.arc(...pt,5*scale,0,Math.PI*2);c.fillStyle="#416a70";c.fill();c.strokeStyle="#f1faf8";c.lineWidth=1.5;c.stroke()}
 }
 line([0,235,Z+5],[n*L-5,(n*L-5)/L*R+235,Z+5],"#43696c",4);
 // scale & ground reference
 c.fillStyle="#638482";c.font=`${13*scale}px Arial`;c.fillText("X",W*.87,H*.91);c.fillText("Y",W*.08,H*.16);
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
