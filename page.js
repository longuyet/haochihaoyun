// Dùng chung cho faq.html và about.html
const $=s=>document.querySelector(s);
const frame=$("#frame");
const fit=()=>{const k=Math.min(innerWidth/1728,innerHeight/1117);frame.style.setProperty("--k",k);document.documentElement.style.setProperty("--k",k)};
addEventListener("resize",fit);fit();
addEventListener("contextmenu",e=>e.preventDefault());
document.querySelectorAll("[data-t]").forEach(e=>{e.textContent=LANTERN[e.dataset.t];e.parentElement.setAttribute("aria-label",LANTERN[e.dataset.t])});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const faq=$("#faq");
if(faq)faq.innerHTML=FAQ.map((f,i)=>`<div class="q row" style="--n:${i*2}">${i+1}. ${esc(f.q)}</div><div class="ans row" style="--n:${i*2+1}">${esc(f.a)}</div>`).join("");
const about=$("#about");
if(about)about.innerHTML=ABOUT.map((t,i)=>`<p class="row" style="--n:${i}">${esc(t)}</p>`).join("");

// Chuyển trang: fade out rồi mới đi (đèn lồng của chính trang này thì bỏ qua)
const here=location.pathname.split("/").pop()||"index.html";
function go(u){if(u===here)return;frame.classList.remove("ready");setTimeout(()=>{location.href=u},500)}
document.querySelectorAll(".lantern").forEach(el=>el.addEventListener("click",()=>go(el.dataset.go)));
document.querySelectorAll("a[data-nav]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.getAttribute("href"))}));
// Fade in
requestAnimationFrame(()=>requestAnimationFrame(()=>frame.classList.add("ready")));
