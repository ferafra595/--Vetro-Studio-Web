"use strict";
const featureNav=document.querySelector("#navigation"),featureToggle=document.querySelector(".nav-toggle");
featureToggle.addEventListener("click",()=>{const open=featureToggle.getAttribute("aria-expanded")!=="true";featureToggle.setAttribute("aria-expanded",String(open));featureNav.classList.toggle("open",open)});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&featureNav.classList.contains("open")){featureNav.classList.remove("open");featureToggle.setAttribute("aria-expanded","false");featureToggle.focus()}});
document.querySelectorAll(".app-link").forEach(a=>a.href=window.VETRO_CONFIG.appOrigin.replace(/\/$/,"")+"/");
document.getElementById("year").textContent=new Date().getFullYear();
