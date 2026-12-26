/* Vetro Studio front-end presentation only. No external dependencies. */
(() => {
  "use strict";
  const qs = (s, root=document) => root.querySelector(s);
  const all = (s, root=document) => [...root.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ticker = qs(".motion-strip"), tickerButton = qs(".ticker-pause");
  if (ticker && tickerButton) {
    tickerButton.addEventListener("click", () => {
      const paused = ticker.classList.toggle("is-paused");
      tickerButton.setAttribute("aria-pressed", String(paused));
      tickerButton.setAttribute("aria-label", paused ? "Riprendi lo scorrimento delle funzionalità" : "Ferma lo scorrimento delle funzionalità");
      tickerButton.title = paused ? "Riprendi" : "Pausa";
      tickerButton.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
    });
  }

  const formatter = new Intl.NumberFormat("it-IT", {maximumFractionDigits:0});
  const counters = all("[data-count]");
  const playCounter = element => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target) || reduced.matches) return;
    const start = performance.now(), duration = 950;
    const frame = now => {
      if (reduced.matches) { element.textContent = formatter.format(target); return; }
      const t = Math.min(1, (now-start)/duration);
      const n = Math.round(target * (1-(1-t)**3));
      element.textContent = formatter.format(n);
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) playCounter(entry.target);
      }
    }, {threshold:.45});
    counters.forEach(el => observer.observe(el));
    const flow = qs(".flow-timeline");
    if (flow) {
      const flowObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        flowObserver.disconnect();
        if (!reduced.matches) flow.classList.add("is-animating");
      }, {threshold:.18});
      flowObserver.observe(flow);
    }
    const entrances = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entrances.unobserve(entry.target);
        if (!reduced.matches && typeof entry.target.animate === "function") {
          entry.target.animate(
            [{opacity:.58,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],
            {duration:560,easing:"cubic-bezier(.2,.75,.3,1)"}
          );
        }
      }
    }, {threshold:.12});
    all(".tour-heading,.tour-shell,.applications article,.trial-inner").forEach(el => entrances.observe(el));
  }

  const tour = qs(".tour-shell");
  if (!tour) return;
  const options = all("[data-tour-slug]", tour);
  const image = qs("#tour-image"), imageLink = qs("#tour-image-link");
  const title = qs("#tour-window-title"), description = qs("#tour-description");
  const featureLink = qs("#tour-feature-link"), position = qs("#tour-position");
  const pause = qs("#tour-pause"), previous = qs("#tour-prev"), next = qs("#tour-next");
  if (!options.length || !image || !title || !description || !featureLink || !imageLink || !position || !pause || !previous || !next) return;
  let active = 0, timer = null, visible = false, hovered = false, focused = false, manualPause = false;
  const interval = 7000;
  let loaded = 0;
  function select(index, animate=true) {
    active = (index + options.length) % options.length;
    const choice = options[active], data = choice.dataset;
    const src = "/assets/screenshots/" + data.tourSlug + ".webp";
    options.forEach((element, i) => element.setAttribute("aria-pressed", String(i===active)));
    title.textContent = data.tourName;
    description.textContent = data.tourDescription;
    featureLink.href = "/funzionalita/" + data.tourSlug + ".html";
    imageLink.href = src;
    imageLink.setAttribute("aria-label","Ingrandisci la schermata di " + data.tourName);
    image.alt = data.tourAlt;
    if (image.getAttribute("src") !== src) {
      image.src = src;
      if (animate && !reduced.matches && typeof image.animate === "function") {
        image.animate([{opacity:.55,transform:"scale(.995)"},{opacity:1,transform:"scale(1)"}],{duration:320,easing:"ease-out"});
      }
    }
    position.textContent = (active+1) + " / " + options.length;
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    tour.classList.remove("is-playing");
  }
  function updatePlayback() {
    stop();
    if (reduced.matches || manualPause || !visible || document.hidden || hovered || focused) return;
    // Reset progress whenever the selected panel changes or playback resumes.
    tour.classList.add("is-playing");
    timer = setTimeout(() => { select(active+1); updatePlayback(); }, interval);
  }
  function manualSelect(index) {
    select(index);
    // Keep the selected module visible until the user explicitly resumes autoplay.
    manualPause = true;
    updatePause();
    updatePlayback();
  }
  function updatePause() {
    pause.setAttribute("aria-pressed", String(manualPause));
    pause.setAttribute("aria-label", manualPause ? "Riprendi la presentazione automatica" : "Metti in pausa la presentazione automatica");
    pause.title = manualPause ? "Riprendi" : "Pausa";
    pause.firstElementChild.textContent = manualPause ? "▶" : "Ⅱ";
  }
  options.forEach((option,i) => {
    option.addEventListener("click",()=>manualSelect(i));
    option.addEventListener("keydown",event=>{
      let target;
      if (event.key==="ArrowRight" || event.key==="ArrowDown") target=(i+1)%options.length;
      else if (event.key==="ArrowLeft" || event.key==="ArrowUp") target=(i+options.length-1)%options.length;
      else if (event.key==="Home") target=0;
      else if (event.key==="End") target=options.length-1;
      else return;
      event.preventDefault();manualSelect(target);options[target].focus();
    });
  });
  previous.addEventListener("click",()=>manualSelect(active-1));
  next.addEventListener("click",()=>manualSelect(active+1));
  pause.addEventListener("click",()=>{manualPause=!manualPause;updatePause();updatePlayback()});
  tour.addEventListener("pointerenter",()=>{hovered=true;updatePlayback()});
  tour.addEventListener("pointerleave",()=>{hovered=false;updatePlayback()});
  tour.addEventListener("focusin",()=>{focused=true;updatePlayback()});
  tour.addEventListener("focusout",event=>{if(!tour.contains(event.relatedTarget)){focused=false;updatePlayback()}});
  document.addEventListener("visibilitychange",updatePlayback);
  reduced.addEventListener?.("change",updatePlayback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries=>{
      visible=entries.some(entry=>entry.isIntersecting);
      if (visible && !loaded) {
        loaded=1;
        options.slice(1).forEach(item=>{const preload=new Image();preload.src="/assets/screenshots/"+item.dataset.tourSlug+".webp"});
      }
      updatePlayback();
    },{threshold:.22}).observe(tour);
  }
  select(0,false);
})();
