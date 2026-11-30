const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
document.querySelectorAll("[data-btn]").forEach(b=>b.textContent=BTN[b.dataset.btn]);
document.querySelectorAll("[data-t]").forEach(e=>{e.textContent=LANTERN[e.dataset.t];if(e.parentElement)e.parentElement.setAttribute("aria-label",LANTERN[e.dataset.t])});
// ===== Âm thanh: bgm chạy suốt, click khi bấm nút, dot_den khi bấm đèn lồng, fire khi hóa sớ =====
const AU={bgm:new Audio("media/bgm.mp3"),fire:new Audio("media/fire.mp3"),click:new Audio("media/click.mp3"),dot:new Audio("media/dot_den.mp3")};
AU.bgm.loop=true;AU.bgm.volume=.35;AU.fire.volume=.8;
let muted=false;
const sfx=n=>{if(muted)return;const a=AU[n];try{a.currentTime=0}catch(e){}a.play().catch(()=>{})};
addEventListener("pointerdown",()=>{if(!muted&&AU.bgm.paused)AU.bgm.play().catch(()=>{})});   // trình duyệt chỉ cho phát nhạc sau khi người dùng chạm lần đầu
document.getElementById("mute").addEventListener("click",e=>{
  muted=!muted;e.currentTarget.textContent=muted?"🔇":"🔊";
  if(muted)Object.values(AU).forEach(a=>a.pause());else AU.bgm.play().catch(()=>{});
});
const pk=l=>l[Math.floor(Math.random()*l.length)];
const W=1728,H=1117,S=.5;
const frame=$("#frame"),cv=$("#dark"),ctx=cv.getContext("2d"),inc=$("#incense"),hint=$("#hint");
cv.width=W*S;cv.height=H*S;
let k=1;
const fit=()=>{k=Math.min(innerWidth/W,innerHeight/H);frame.style.setProperty("--k",k);document.documentElement.style.setProperty("--k",k)};
addEventListener("resize",fit);fit();

// ===== Ánh sáng từ đầu que hương (màn đầu) =====
const light={x:846,y:945,tx:846,ty:945};
const toFrame=(cx,cy)=>{const r=frame.getBoundingClientRect();return[(cx-r.left)/k,(cy-r.top)/k]};
let started=false,touchMode=false;

// Dải khói bám theo đầu hương
const sc=$("#smoke"),sx=sc.getContext("2d"),tip={x:0,y:0,on:false};
function sfit(){const d=Math.min(devicePixelRatio||1,2);sc.width=innerWidth*d;sc.height=innerHeight*d;sx.setTransform(d,0,0,d,0,0)}
addEventListener("resize",sfit);sfit();
class Wisp{
  constructor(n,ph,sway,wid,al){Object.assign(this,{n,ph,sway,wid,al});this.p=[]}
  reset(x,y){this.p=Array.from({length:this.n},(_,i)=>({x,y:y-i*4}))}
  step(t){const p=this.p,n=this.n;p[0].x=tip.x;p[0].y=tip.y;
    for(let i=1;i<n;i++){const q=p[i-1],c=p[i],u=i/n;
      c.x+=(q.x-c.x)*(.2+.12*u);c.y+=(q.y-c.y)*(.2+.12*u);c.y-=1.5;
      c.x+=Math.sin(t/430+this.ph+i*.4)*this.sway*u}}
  draw(){const p=this.p,n=this.n,L=[],R=[];
    for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,w=(1+Math.pow(i/n,.8)*this.wid)/2;
      L.push([p[i].x-dy/l*w,p[i].y+dx/l*w]);R.push([p[i].x+dy/l*w,p[i].y-dx/l*w])}
    for(let i=0;i<n-1;i++){sx.fillStyle=`rgba(228,218,208,${this.al*Math.pow(1-i/n,1.5)})`;
      sx.beginPath();sx.moveTo(...L[i]);sx.lineTo(...L[i+1]);sx.lineTo(...R[i+1]);sx.lineTo(...R[i]);sx.closePath();sx.fill()}}
}
const wisps=[new Wisp(36,0,.95,18,.36),new Wisp(30,2.2,1.15,11,.24)];
(function smokeLoop(t){requestAnimationFrame(smokeLoop);sx.clearRect(0,0,innerWidth,innerHeight);
  if(inc.hidden||!tip.on)return;wisps.forEach(w=>{w.step(t);w.draw()})})(0);

// Chuột: đầu hương = con trỏ. Cảm ứng: nằm cao hơn ngón tay 70px.
function aim(e){
  if(started)return;
  const t=e.pointerType==="touch";touchMode=t;
  const px=e.clientX,py=e.clientY-(t?70:0),fresh=inc.hidden||!tip.on;
  inc.hidden=false;inc.style.transform=`translate(${px}px,${py}px)`;
  [light.tx,light.ty]=toFrame(px,py);hint.classList.add("off");
  tip.x=px;tip.y=py;if(fresh){tip.on=true;wisps.forEach(w=>w.reset(px,py))}
}
addEventListener("pointermove",aim);addEventListener("pointerdown",aim);
addEventListener("contextmenu",e=>e.preventDefault());
document.documentElement.addEventListener("pointerleave",()=>{if(!touchMode)inc.hidden=true});

// ===== Đèn lồng: hover sáng, bấm bừng cháy rồi sang FAQ / Về tôi =====
let burning=false;
const lanterns=[...document.querySelectorAll(".lantern")].map((el,i)=>({el,x:i?1435:293,y:192,r:0,tr:0,burn:false}));
lanterns.forEach(o=>{
  const on=()=>{if(!o.burn)o.tr=270},off=()=>{if(!o.burn)o.tr=0};
  o.el.addEventListener("pointerenter",on);o.el.addEventListener("pointerleave",off);
  o.el.addEventListener("focus",on);o.el.addEventListener("blur",off);
  o.el.addEventListener("click",()=>{if(burning)return;burning=true;o.burn=true;o.tr=1500;o.el.classList.add("burn");setTimeout(()=>{location.href=o.el.dataset.go},900)});
});

// ===== Vẽ bóng tối + bóng đổ theo que hương =====
const casters=[[$("#fx"),864,560],[$("#start"),846,944],...lanterns.map(o=>[o.el,o.x,300])];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function shadow(el,cx,cy){const dx=cx-light.x,dy=cy-light.y,d=Math.hypot(dx,dy)||1,m=clamp(3200/(d+90),3,36);
  el.style.setProperty("--sh",`drop-shadow(${(dx/d*m).toFixed(0)}px ${(dy/d*m).toFixed(0)}px ${(5+m*.6).toFixed(0)}px rgba(0,0,0,.75))`)}
function hole(c,x,y,r){const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.35,"rgba(0,0,0,.9)");g.addColorStop(.7,"rgba(0,0,0,.4)");g.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function warm(c,x,y,r,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,150,60,${a})`);g.addColorStop(1,"rgba(255,150,60,0)");
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
// Vẽ lớp tối lên canvas c. (ox,oy) = tọa độ khung của góc trái-trên canvas (âm nếu canvas lấn ra ngoài khung), fw×fh = kích thước canvas theo đơn vị khung
function paint(c,ox,oy,fw,fh,fl,t){
  c.setTransform(S,0,0,S,ox*S,oy*S);c.globalCompositeOperation="source-over";c.clearRect(-ox,-oy,fw,fh);
  c.fillStyle="rgba(6,3,2,.94)";c.fillRect(-ox,-oy,fw,fh);
  c.globalCompositeOperation="destination-out";hole(c,light.x,light.y,230*fl);
  lanterns.forEach((o,i)=>{if(o.r>2)hole(c,o.x,o.y,o.r*(1+.04*Math.sin(t/80+i*2)))});
  c.globalCompositeOperation="source-over";warm(c,light.x,light.y,210*fl,.16);
  lanterns.forEach(o=>{if(o.r>2)warm(c,o.x,o.y,o.r,Math.min(.4,.1+o.r/3500))})}
// Canvas tối thứ hai phủ tường gạch hai bên (nằm ngoài khung, cùng tọa độ khung) để tường cũng tối/sáng theo que hương
const cv2=$("#dark2"),ctx2=cv2.getContext("2d"),WO=1212,WT=60,WW=W+WO*2,WH=H+WT+60;
cv2.width=WW*S;cv2.height=WH*S;
let raf=0;
function loop(t){
  if(touchMode)lanterns.forEach(o=>{if(!o.burn)o.tr=Math.hypot(o.x-light.x,o.y-light.y)<240?270:0});
  light.x+=(light.tx-light.x)*.5;light.y+=(light.ty-light.y)*.5;
  const fl=1+.05*Math.sin(t/90)+.04*Math.sin(t/37+1);
  lanterns.forEach(o=>{o.r+=(o.tr-o.r)*.12});
  paint(ctx,0,0,W,H,fl,t);paint(ctx2,WO,WT,WW,WH,fl,t);
  casters.forEach(([el,cx,cy])=>shadow(el,cx,cy));
  raf=requestAnimationFrame(loop);
}
raf=requestAnimationFrame(loop);

// ===== Các màn: start → chọn sớ → lắc quẻ → kết quả / quẻ nghịch =====
frame.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;sfx(b.classList.contains("lantern")?"dot":"click")});
const SC=["sc-pick","sc-shake","sc-result","sc-bonk","sc-write","sc-burn"];
const scene=s=>{SC.forEach(c=>frame.classList.remove(c));frame.classList.add("sc-"+s)};

// 1) Bấm Start: hết tối, cửa mở, sớ trồi lên
$("#start").addEventListener("click",async()=>{
  if(started)return;started=true;
  document.documentElement.classList.add("lit");frame.classList.add("lit");inc.hidden=true;
  frame.classList.add("clicked","opened");
  setTimeout(()=>{cancelAnimationFrame(raf);casters.forEach(([el])=>el.style.removeProperty("--sh"))},1000);
  await wait(450);frame.classList.add("pick");scene("pick");
  await wait(350);frame.classList.add("gone");
});

// 2) Chọn sớ → sớ bay lên, chuyển sang lắc quẻ
$("#books").addEventListener("click",async e=>{
  const b=e.target.closest(".book");if(!b)return;
  $("#books").classList.add("sel");b.classList.add("chosen");
  await wait(750);toWrite(parseInt(b.style.getPropertyValue("--i"),10)||0);
});

// 3) Lắc quẻ
const num=$("#num"),ongin=$("#ongin"),stks=[...document.querySelectorAll(".stk")];
let busy=false,nghichCount=0;
function toShake(level){   // level: 0 = bình thường, 1 = ketqua_nghich2, 2 = ketqua_nghich3
  stks.forEach(s=>{s.getAnimations().forEach(a=>a.cancel());s.style.transform=""});
  busy=false;level=level||0;frame.dataset.lv=level;scene("shake");
  $("#hint2").innerHTML=level?TXT.hint1:TXT.hint0;num.placeholder=TXT.num;num.value="";
  const b1=$("#bw1"),b2=$("#bw2");[b1,b2].forEach(b=>b.classList.remove("go"));
  if(level===1)b1.style.cssText="left:140px;top:581px;width:530px";
  if(level===2){b1.style.cssText="left:68px;top:459px;width:654px";b2.style.cssText="left:1014px;top:636px;width:671px"}
  if(level){void b1.offsetWidth;b1.classList.add("go");if(level===2)b2.classList.add("go")}
}
async function shakeN(n,ms){
  ongin.style.animation=`sw ${ms}ms linear ${n}`;
  const ji=setInterval(()=>stks.forEach(x=>x.style.transform=`translate(${(Math.random()-.5)*60}px,${-(Math.random()*18+4)}px) rotate(calc(var(--r) + ${(Math.random()-.5)*20}deg))`),Math.max(ms/2,25));
  await wait(n*ms);clearInterval(ji);ongin.style.animation="";stks.forEach(x=>x.style.transform="");
}
function spill(){stks.forEach(x=>{const dx=(Math.random()-.5)*900,rot=(Math.random()-.5)*1000;
  x.animate([{transform:`translate(${dx*.5}px,-200px) rotate(${rot/2}deg)`,offset:.4},{transform:`translate(${dx}px,${420+Math.random()*160}px) rotate(${rot}deg)`}],{duration:1000+Math.random()*500,easing:"ease-in",fill:"forwards"})})}
const doShake=async()=>{
  if(busy)return;
  const n=parseInt(num.value,10);
  if(!(n>=1)){num.classList.remove("bad");void num.offsetWidth;num.classList.add("bad");num.focus({preventScroll:true});return}   // chưa nhập số
  busy=true;
  if(n>10){                      // > 10 lần: quẻ nghịch (lần 3 thì chạy video)
    nghichCount++;await shakeN(8,50);spill();await wait(1500);
    if(nghichCount>=3){playVideo();return}
    frame.dataset.lv=0;scene("bonk");busy=false;return}
  await shakeN(n,n<=5?200:100);await wait(350);
  const s=stks[5];
  s.animate([{transform:"translate(0,-320px) rotate(20deg)",offset:.5},{transform:"translate(260px,260px) rotate(85deg)",opacity:0}],{duration:1100,easing:"ease-out",fill:"forwards"});
  await wait(1200);showResult();busy=false;
};
$("#ongbtn").addEventListener("click",doShake);
$("#ok").addEventListener("click",doShake);   // nút 確認
num.addEventListener("keydown",e=>{if(e.key==="Enter")doShake()});

// 4) Kết quả: up / mid / down
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Tờ kết quả: mọi số đo tính theo "đơn vị viewBox" của SVG rồi nhân sc (= 945 / w) ra px.
// w,h = viewBox; fr = góc trên-trái khung kem; by = tâm dọc của thân vé (để 3 vé luôn nằm cùng một độ cao);
// rec = file pill; pc = tâm "viên thuốc" trong file pill (đo từ SVG); ph = chiều cao viewBox của pill.
const SHEET={
  up:  {f:"que_up",  w:468.91,h:271.47,fr:[157.8,47.3], by:127.1,r:"rec_up",  pc:[121,34],    ph:72.13},
  mid: {f:"que_mid", w:468.91,h:334.05,fr:[157.8,83.8], by:163.6,r:"rec_mid", pc:[123.5,30.4],ph:67.4},
  down:{f:"que_down",w:464.32,h:271.66,fr:[157.2,45],   by:124.9,r:"rec_down",pc:[127.75,31.5],ph:63.32}};
const PW=247.15, TY=640;   // rộng file pill; tâm dọc thân vé trong khung 1117px
async function showResult(){
  const q=pk(QUE),ms=MON.filter(d=>!d.que||d.que.includes(q.id)),m=pk(ms.length?ms:MON),S=SHEET[q.id];
  const sc=945/S.w,Hh=S.h*sc,top=TY-S.by*sc;
  const u=v=>(v*sc).toFixed(2)+"px";                         // đơn vị SVG -> px
  const at=(x,y)=>`left:${u(S.fr[0]+x)};top:${u(S.fr[1]+y)}`; // toạ độ tương đối góc khung kem
  const ctr=(cx,cy,w,h)=>`left:${u(S.fr[0]+cx-w/2)};top:${u(S.fr[1]+cy-h/2)};width:${u(w)};height:${u(h)}`;
  const nm=m.ten, pfs=Math.min(13.4,176/Math.max(nm.length+6,1));    // cỡ chữ pill (đơn vị SVG), tên dài thì thu nhỏ
  $("#result").innerHTML=`<div class="tkt t-${q.id}" style="top:${top}px;height:${Hh}px">
   <img class="sheet" src="images/${S.f}.svg" alt="">
   <i class="brk tl" style="${at(21.2,22)};width:${u(10.9)};height:${u(8.9)};border-width:${u(2)} 0 0 ${u(2)}"></i>
   <i class="brk br" style="${at(236.5,44.4)};width:${u(10.9)};height:${u(8.9)};border-width:0 ${u(2)} ${u(2)} 0"></i>
   <p class="q1" style="${ctr(134.6,38.4,217.8,28.8)};font-size:${u(11.9)};letter-spacing:${u(.95)}">${esc(pk(q.cau))}</p>
   <img class="pill" src="images/${S.r}.svg" alt="" style="left:${u(S.fr[0]+137-S.pc[0])};top:${u(S.fr[1]+77.3-S.pc[1])};width:${u(PW)};height:${u(S.ph)}">
   <p class="pt" style="${ctr(137,77.3,190,24)};font-size:${u(pfs)};letter-spacing:${u(pfs*.08)}">${BTN.rec}${esc(nm)}</p>
   <p class="q2" style="${ctr(134.8,116.3,199.5,28.8)};font-size:${u(9.9)}">${esc(m.y)}</p>
   <a class="pl" href="${esc(m.map)}" target="_blank" rel="noopener" style="${at(100,143.2-9.2)};height:${u(18.4)};gap:${u(7.4)};font-size:${u(13.4)}"><svg style="width:${u(12.4)};height:${u(18.4)}" viewBox="0 0 25 37" aria-hidden="true"><path d="M12.5 0C5.6 0 0 5.5 0 12.3 0 21.5 12.5 37 12.5 37S25 21.5 25 12.3C25 5.5 19.4 0 12.5 0z" fill="currentColor"/><circle cx="12.5" cy="12.5" r="5" fill="#fff"/></svg>${BTN.map}</a></div>`;
  // cửa đóng lại -> đổi màn -> cửa mở ra để lộ tờ kết quả (không còn gập giấy)
  const res=$("#result");
  frame.classList.add("shut");frame.classList.remove("gone","opened");
  await wait(450);                                   // cửa đóng (0.3s)
  scene("result");res.classList.remove("hid");
  await wait(700);                                   // chờ lớp kết quả hiện hẳn sau cửa
  frame.classList.add("opened");
  await wait(450);                                   // cửa mở (0.3s)
  frame.classList.add("gone");frame.classList.remove("shut");
}
// Lần thứ 3 nhập > 10: chạy video rồi quay về trang khởi đầu
function playVideo(){
  const v=$("#vidEl"),box=$("#vid");box.classList.add("on");AU.bgm.pause();
  const home=()=>location.reload();
  v.onended=home;v.onerror=()=>setTimeout(home,800);
  v.currentTime=0;v.muted=false;
  v.play().catch(()=>{v.muted=true;v.play().catch(home)});
}
$("#again").onclick=()=>location.reload();   // 抽新卦: về trang đầu (Start)
// 5) Quẻ nghịch: lắc lại → quay về chỗ nhập số + cảnh báo "thần linh đang nhìn"
$("#retry").onclick=()=>toShake(nghichCount);   // 會乖乖: nghich → nghich2 (lần 1) / nghich3 (lần 2)

// ===== Viết sớ: sớ gấp 5 ô mở ra (mặt trong = toso.svg), nhập tâm nguyện, bấm 燒紙錢 để hóa sớ =====
const COVER=["toso_do","toso_xanh","toso_cam","toso_tim"];   // bìa sớ theo thứ tự --i của 4 tờ: đỏ, xanh, vàng(cam), tím
const WP=[243.75,230,243.75,227.5,246.25];     // chiều rộng 5 ô (từ các đường kẻ trong toso.svg, thang 1.25)
function buildFold(i){
  const root=$("#wfold");root.innerHTML="";root.classList.remove("open");
  let x=0;const mk=k=>{
    const p=document.createElement("div"),f=document.createElement("div"),b=document.createElement("div");
    p.className="wp wp"+(k+1);p.style.width=WP[k]+"px";
    f.className=k?"wf in":"wf cv";if(k)f.style.setProperty("--bx",-x+"px");else f.style.backgroundImage=`url(images/${COVER[i]}.png)`;
    x+=WP[k];b.className="wf wb2";p.append(f,b);return p};
  const bk=document.createElement("div");bk.className="wb";let par=mk(0);bk.appendChild(par);
  for(let k=1;k<5;k++){const p=mk(k);par.appendChild(p);par=p}
  root.appendChild(bk);
}
let sorted=-1;
async function toWrite(i){
  sorted=i;frame.classList.remove("wr-ready");scene("write");buildFold(i);$("#wish").value="";
  await wait(450);$("#wfold").classList.add("open");
  await wait(1900);frame.classList.add("wr-ready");$("#wish").focus({preventScroll:true});
}
// nhiễu giá trị cho vết cháy
const hs=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hs(xi,yi),b=hs(xi+1,yi),c=hs(xi,yi+1),d=hs(xi+1,yi+1),t=a+(b-a)*u;return t+((c+(d-c)*u)-t)*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=a*(vn(x*f,y*f)-.5)*2;f*=2;a*=.5}return s}
const IMG=n=>{const i=new Image();i.src=n;return i};
const imgToso=IMG("images/toso.svg"),imgSo=IMG("images/to_so_1.svg"),imgCover=COVER.map(n=>IMG(`images/${n}.png`));
let burningSo=false;
async function doBurn(){
  if(burningSo)return;burningSo=true;sfx("fire");
  try{await Promise.all([imgToso.decode(),imgSo.decode(),...imgCover.map(m=>m.decode())])}catch(e){}
  const M=20,W=1191,H=545,SC2=1.25,S=3,gw=Math.ceil(W/S),gh=Math.ceil(H/S),DUR=3000;
  const cvb=$("#burncv");cvb.width=W+2*M;cvb.height=H+2*M;const cx=cvb.getContext("2d");
  const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
  const pp=mk(cvb.width,cvb.height),p=pp.getContext("2d"),i=Math.max(0,sorted);
  p.drawImage(imgCover[i],M,M,WP[0],H);                    // bìa trước (file toso_* riêng)
  p.drawImage(imgToso,195,0,758,436,M+WP[0],M,758*SC2,436*SC2);          // mặt trong (toso.svg)
  // tâm nguyện viết trên sớ
  const txt=$("#wish").value.trim();
  if(txt){p.font='500 28px "Noto Serif TC",serif';p.fillStyle="#3a1a0c";p.textBaseline="top";
    const bx=M+297.5+28,by=M+173.75+24,bw=825-56;let line="",y=by;
    for(const ch of txt){if(ch==="\n"||p.measureText(line+ch).width>bw){p.fillText(line,bx,y);y+=48;line=ch==="\n"?"":ch}else line+=ch}
    p.fillText(line,bx,y)}
  scene("burn");
  const N=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)N[y*gw+x]=fbm(x*S*.012+7,y*S*.012)*45;
  const mc=mk(gw,gh),ec=mk(gw,gh),mx=mc.getContext("2d"),ex=ec.getContext("2d"),mi=mx.createImageData(gw,gh),ei=ex.createImageData(gw,gh),md=mi.data,ed=ei.data;
  const ox=W/2,oy=H,maxR=Math.hypot(W/2,H)+60;let sp=[];const t0=performance.now();
  await new Promise(done=>{(function f(now){
    const t=Math.min((now-t0)/DUR,1),r=maxR*t;
    for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const q=y*gw+x,k=q*4,d=Math.hypot(x*S-ox,y*S-oy)-r+N[q];
      md[k+3]=d<=0?255:0;let R=0,G=0,B=0,A=0;
      if(d>0&&d<40){if(d<8){R=255;G=234;B=120;A=255}else if(d<18){R=255;G=85;B=0;A=255}else{R=24;G=12;B=6;A=255*(1-(d-18)/22)}
        if(d<10&&sp.length<70&&Math.random()<.0016)sp.push({x:x*S+M,y:y*S+M,vx:(Math.random()-.5)*1.6,vy:-(Math.random()*2.2+1),l:1})}
      ed[k]=R;ed[k+1]=G;ed[k+2]=B;ed[k+3]=A}
    mx.putImageData(mi,0,0);ex.putImageData(ei,0,0);
    cx.clearRect(0,0,cvb.width,cvb.height);cx.drawImage(pp,0,0);
    cx.globalCompositeOperation="destination-out";cx.drawImage(mc,M,M,W,H);
    cx.globalCompositeOperation="source-over";cx.drawImage(ec,M,M,W,H);
    sp=sp.filter(s=>(s.l-=.03)>0);sp.forEach(s=>{s.x+=s.vx;s.y+=s.vy;cx.globalAlpha=s.l;cx.shadowColor="#ff5500";cx.shadowBlur=8;cx.fillStyle=s.l>.5?"#fff3a1":"#ff4500";cx.beginPath();cx.arc(s.x,s.y,2.4,0,7);cx.fill()});
    cx.globalAlpha=1;cx.shadowBlur=0;
    if(now-t0<DUR+400)requestAnimationFrame(f);else{cx.clearRect(0,0,cvb.width,cvb.height);done()}
  })(t0)});
  const fx=$("#flash");fx.classList.remove("go");void fx.offsetWidth;fx.classList.add("go");
  await wait(450);frame.classList.remove("wr-ready");toShake(0);burningSo=false;
}
$("#burnbtn").addEventListener("click",doBurn);