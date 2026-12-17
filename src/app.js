import { collections, translations } from "./content.js";

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const state = { language: localStorage.getItem("manara-language") || "en", filter:"all", saved:safeRead("manara-saved",[]), journal:safeRead("manara-journal",[]), current:null, audio:null, audioOn:false };
const t = key => translations[state.language]?.[key] ?? translations.en[key] ?? key;

function renderCollections(){
 const list = state.filter==="all" ? collections : collections.filter(c=>c.category===state.filter);
 $("#collectionGrid").innerHTML = list.map(c=>`
  <article class="collection-card" tabindex="0" role="button" data-open="${c.id}" aria-label="Open ${c.title}">
   <div class="card-image"><img loading="lazy" src="${c.image}" alt="${c.title} visual atmosphere"><span class="card-number">${c.number} / 06</span><span class="card-arrow">↗</span></div>
   <div class="card-meta"><span>${c.eyebrow}</span><span>↗</span></div><h3>${c.title}</h3><p>${c.description}</p>
  </article>`).join("");
}

function renderSaved(){
 const saved = state.saved;
 $("#savedCount").textContent = `${saved.length} SAVED`;
 $("#libraryEmpty").hidden = saved.length>0;
 $("#savedGrid").innerHTML = saved.map(id=>{
  const c = collections.find(x=>x.id===id);
  if(id==="field-note") return `<article class="saved-item"><div><span class="tag">MANARA FIELD NOTE</span><h3>The things that stay are rarely in a hurry.</h3><p>Original Manara reflection</p></div><button class="remove-save" data-remove="${id}" aria-label="Remove saved item">×</button></article>`;
  if(!c) return "";
  return `<article class="saved-item"><div><span class="tag">${c.eyebrow}</span><h3>${c.title}</h3><p>${c.description}</p></div><button class="remove-save" data-remove="${id}" aria-label="Remove saved item">×</button></article>`;
 }).join("");
 $$("[data-save]").forEach(b=>b.classList.toggle("saved",state.saved.includes(b.dataset.save)));
}

function saveItem(id){
 state.saved = state.saved.includes(id) ? state.saved.filter(x=>x!==id) : [...state.saved,id];
 localStorage.setItem("manara-saved",JSON.stringify(state.saved)); renderSaved();
 toast(state.saved.includes(id) ? "Added to your library" : "Removed from your library");
}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200);}

function openCollection(id){
 const c=collections.find(x=>x.id===id); if(!c)return; state.current=id;
 $("#modalCover").style.backgroundImage=`url("${c.image}")`; $("#modalTag").textContent=c.eyebrow;
 $("#modalTitle").textContent=c.title; $("#modalDescription").textContent=c.description;
 $("#modalReading").innerHTML=`<p>${c.reading}</p><p><strong>A question to carry:</strong> ${c.prompt}</p>`;
 $("#modalSave").textContent=state.saved.includes(id)?"✓ Saved to my library":"♡ Save to my library";
 $("#collectionModal").classList.add("open"); $("#collectionModal").setAttribute("aria-hidden","false"); document.body.style.overflow="hidden";
}
function closeModal(){ $("#collectionModal").classList.remove("open");$("#collectionModal").setAttribute("aria-hidden","true");document.body.style.overflow=""; }

function applyLanguage(){
 const lang=state.language; document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 $$("[data-i18n]").forEach(el=>{const value=t(el.dataset.i18n); if(value.includes("<br>")||value.includes("<em>"))el.innerHTML=value;else el.textContent=value;});
 $("#languageToggle").innerHTML=`${lang.toUpperCase()} <span>⌄</span>`;
 localStorage.setItem("manara-language",lang);
}
function nextLanguage(){state.language=({en:"fr",fr:"ar",ar:"en"})[state.language];applyLanguage();}

function renderJournal(){
 $("#journalEntries").innerHTML=state.journal.map((entry,i)=>`<article class="journal-entry"><div>${escapeHTML(entry.text)}<small>${new Date(entry.date).toLocaleString(state.language==="ar"?"ar-DZ":state.language==="fr"?"fr-FR":"en-US",{dateStyle:"medium",timeStyle:"short"})}</small></div><button class="remove-save" data-journal-remove="${i}" aria-label="Delete note">×</button></article>`).join("");
}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function saveJournal(){
 const field=$("#journalInput"), value=field.value.trim(); if(!value){field.focus();toast("Write a thought before saving");return;}
 state.journal.unshift({text:value,date:new Date().toISOString()});state.journal=state.journal.slice(0,40);
 localStorage.setItem("manara-journal",JSON.stringify(state.journal));field.value="";renderJournal();toast("Your thought is kept on this device");
}

function toggleAmbient(){
 if(state.audioOn){state.audio?.close();state.audio=null;state.audioOn=false;$("#soundToggle").classList.remove("is-on");toast("Ambient sound off");return;}
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw new Error("Audio unavailable");
  const ctx=new Ctx(), master=ctx.createGain(), low=ctx.createOscillator(), high=ctx.createOscillator(), filter=ctx.createBiquadFilter();
  low.type="sine";low.frequency.value=110;high.type="sine";high.frequency.value=164.81;filter.type="lowpass";filter.frequency.value=420;
  const mix=ctx.createGain();mix.gain.value=.025;low.connect(mix);high.connect(mix);mix.connect(filter);filter.connect(master);master.gain.value=.35;master.connect(ctx.destination);low.start();high.start();
  state.audio={close:()=>{low.stop();high.stop();ctx.close();}};state.audioOn=true;$("#soundToggle").classList.add("is-on");toast("Soft ambient tone on");
 }catch{toast("Ambient audio is not available in this browser");}
}

$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;state.filter=b.dataset.filter;$$(".filter-chip").forEach(x=>x.classList.toggle("selected",x===b));renderCollections();});
$("#collectionGrid").addEventListener("click",e=>{const c=e.target.closest("[data-open]");if(c)openCollection(c.dataset.open);});
$("#collectionGrid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-open]")){e.preventDefault();openCollection(e.target.dataset.open);}});
document.addEventListener("click",e=>{
 const save=e.target.closest("[data-save]");if(save)saveItem(save.dataset.save);
 const remove=e.target.closest("[data-remove]");if(remove)saveItem(remove.dataset.remove);
 const jr=e.target.closest("[data-journal-remove]");if(jr){state.journal.splice(Number(jr.dataset.journalRemove),1);localStorage.setItem("manara-journal",JSON.stringify(state.journal));renderJournal();}
 if(e.target.closest("[data-close-modal]"))closeModal();
});
$("#modalSave").addEventListener("click",()=>{if(state.current)saveItem(state.current);$("#modalSave").textContent=state.saved.includes(state.current)?"✓ Saved to my library":"♡ Save to my library";});
$("#languageToggle").addEventListener("click",nextLanguage);
$("#soundToggle").addEventListener("click",toggleAmbient);
$("#saveJournal").addEventListener("click",saveJournal);
$("#journalInput").addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter")saveJournal();});
$("#menuToggle").addEventListener("click",()=>{const open=$(".main-nav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open));});
$("#collectionModal").addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("#todayDate").textContent=new Date().toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"}).toUpperCase();
$("#year").textContent=new Date().getFullYear();
applyLanguage();renderCollections();renderSaved();renderJournal();

const navLinks=$$(".nav-link");
const sections=["home","discover","library","journal"].map(id=>$("#"+id));
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});
 sections.forEach(s=>s&&observer.observe(s));
}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
