'use strict';
window.PAYLAS={P:null,C:[],calc:null};
let currentTab='v2',lastBroadcastSig='';
window.RUZGAR={speed:6,angle:90,gust:2.5,turb:6};
/* Göksel geometrisi: tüm sekmeler aynı kaynaktan çizer. mm; x burundan geriye, y açıklık, z yukarı */
/* H-kuyruk + kanattan çıkan çift bum: hacim katsayısı ile boyutlandırma (mm, N, MPa) */
window.gkBoom=function(P,k){
  const b=P.b,cr=P.cr,ct=P.ct,l=ct/cr,S=(cr+ct)/2*b,mac=2/3*cr*(1+l+l*l)/(1+l),tan=Math.tan(P.sw*Math.PI/180);
  const xac=P.xw+b/6*(1+2*l)/(1+l)*tan+.25*mac,R=(P.propD||330)/2;
  const d=k.bd||18,t=k.bt||1,by=Math.round(Math.max(k.by||260,R+60)),Vh=k.vh||.5,Vv=k.vv||.04;
  let lt=k.lt||700,ch,Sh;
  for(let i=0;i<6;i++){Sh=Vh*S*mac/lt;ch=k.hc||Sh/(2*by);lt=Math.max(k.lt||700,P.L+80+.25*ch-xac);}
  const hs=k.hs||2*by;Sh=hs*ch;
  const fh=k.fh||Vv*S*b/lt/(2*(k.fc||ch)),fc=k.fc||ch,Sv=2*fh*fc,le=xac+lt-.25*ch;
  const c=cr+(ct-cr)*Math.min(1,by/(b/2)),xl=P.xw+by*tan,x0=xl+.15*c,x1=le+.7*ch,len=x1-x0;
  const Vd=1.4*(P.V||15),F=.5*1.225*Vd*Vd*(Sh/1e6)*.9/2,a=xac+lt-(xl+.65*c);
  const I=Math.PI/64*(d**4-(d-2*t)**4),E=100000,sig=F*a*(d/2)/I,defl=F*a**3/(3*E*I),slope=F*a*a/(2*E*I)*180/Math.PI;
  const mass=2*Math.PI/4*(d*d-(d-2*t)**2)*len*1.55/1000;
  return {hs,fc,ec:k.ec||.3*ch,rc:k.rc||.35*fc,by,lt,ch,fh,le,x0,x1,len,d,t,Sh,Sv,F,Vd,sig,fos:600/sig,defl,slope,mass,clear:by-R-d/2,minLt:P.L+80+.25*ch-xac};
};
window.gkDerive=function(P,C,k){
  const a=k.ang*Math.PI/180;
  Object.assign(P,{gk:k,autoStructMass:false,bh:Math.round(2*k.panel*Math.cos(a)),bv:Math.round(k.panel*Math.sin(a)),ch:Math.round((k.root+k.tip)/2),fw:k.w,tail:k.tailType||'vtail'});
  const j=C.findIndex(c=>c.nm==='Kuyruk bumları');if(j>=0)C.splice(j,1);
  if(k.tailType==='hboom'){const h=window.gkBoom(P,k),r=Math.round;
    Object.assign(P,{tail:'htail',bh:r(h.hs),ch:r(h.ch),bv:r(h.fh),boomY:h.by,boomD:h.d,boomT:h.t,boomX0:r(h.x0),boomX1:r(h.x1),shM2:h.Sh/1e6,svM2:h.Sv/1e6});
    C.push({nm:'Kuyruk bumları',g:r(h.mass),x:r((h.x0+h.x1)/2),tm:'Mekanik'});}
  else Object.assign(P,{boomY:0,boomX0:0,boomX1:0,shM2:0,svM2:0});
};
/* sol panellerdeki (Tasarım/Montaj) değişiklikleri Göksel geometrisine işler */
window.gkAbsorb=function(old,P,C){
  if(!old||P.model!=='goksel')return false;
  const k=Object.assign({w:160,panel:500,root:300,tip:200,ang:36.8,tx:20},old.gk),hb=()=>k.tailType==='hboom';
  const ch=key=>Number.isFinite(+P[key])&&old[key]!==undefined&&Math.abs(P[key]-old[key])>.6;
  let hit=false;const set=(key,v)=>{k[key]=v;hit=true;};
  if(P.tail&&old.tail&&P.tail!==old.tail)set('tailType',P.tail);
  if(ch('bh')){if(hb())set('hs',+P.bh);else set('panel',Math.round(P.bh/(2*Math.cos(k.ang*Math.PI/180))));}
  if(ch('ch')){if(hb())set('hc',+P.ch);else{const d=(k.root-k.tip)/2;set('root',Math.round(+P.ch+d));set('tip',Math.round(+P.ch-d));}}
  if(ch('bv')){if(hb())set('fh',+P.bv);else set('panel',Math.round(P.bv/Math.sin(k.ang*Math.PI/180)));}
  for(const [from,to] of [['fw','w'],['boomY','by'],['boomD','bd'],['boomT','bt']])if(ch(from))set(to,+P[from]);
  P.gk=k;
  if(hit||['b','cr','ct','xw','L','sw','propD','V'].some(ch))window.gkDerive(P,C,k);
  else P.gk=old.gk;
  return true;
};
window.GKGEO=function(P){
  const k=Object.assign({w:160,h:160,nose:.18,cone:.34,maxAt:35,dih:.9,wash:0,inc:0,panel:500,root:300,tip:200,ang:36.8,tx:20,wing:'#3a3f46',body:'#24272c',tail:'#14b866'},P.gk);
  const X=window.IHA_F.view,Ft=X.tail(P,window.PAYLAS.C||[]),df=X.defl(P,window.PAYLAS.C||[]),own=X.hasFoil(),af=X.af(P);   // formül panelinden gelen değişiklikler
  if(k.tailType!=='hboom'){k.root*=Ft.kch;k.tip*=Ft.kch;k.ang+=Ft.dG*180/Math.PI;}
  const q=[],loft=(R,col,part)=>{for(let i=0;i<R.length-1;i++)for(let j=0;j<R[i].length-1;j++)q.push({p:[R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]],col,part});};
  const foil=(le,y,z,c,tc,ny,nz,tw)=>{const r=[];for(let j=0;j<=16;j++){const th=j/16*2*Math.PI,x=.5*(1+Math.cos(th)),t=5*tc*c*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1015*x**4)*(th<=Math.PI?1:-1);
    const w=own?X.foil(x,th<=Math.PI,tc,tw===undefined?0:af.m,af.p):[x,t/c],h=w[1]*c;r.push([le+w[0]*c,y+ny*h,z+nz*h-(w[0]-.28)*c*Math.sin(tw||0)]);}return r;};
  const u0=k.maxAt/100,body=[];
  for(let i=0;i<=20;i++){const u=i/20,s=u<=u0?k.nose+(1-k.nose)*Math.sin(u/u0*Math.PI/2):1-(1-k.cone)*Math.pow((u-u0)/(1-u0),1.6),r=[];
    for(let j=0;j<=16;j++){const a=j/16*2*Math.PI;r.push([u*P.L,Math.cos(a)*k.w/2*s,Math.sin(a)*k.h/2*s]);}body.push(r);}
  loft(X.body(P.L,k.w,k.h/k.w)||body,k.body,'body');
  const hb=P.b/2,D=Math.PI/180;
  for(const s of [-1,1]){const R=[];for(let i=0;i<=6;i++){const t=i/6;R.push(foil(P.xw+hb*Math.tan(P.sw*D)*t,s*hb*t,20+hb*Math.tan(k.dih*D)*t+df*t*t*(1.5-.5*t),X.chord(P,t)||P.cr+(P.ct-P.cr)*t,P.tc||.12,0,1,(k.inc-k.wash*t)*D));}loft(R,k.wing,'wing');}
  const type=k.tailType||'vtail',a=k.ang*D,le=P.L-k.tx-k.root,sh=k.root-k.tip;
  const fin=(y0,z0,y1,z1,dx)=>{const dy=y1-y0,dz=z1-z0,n=Math.hypot(dy,dz)||1;loft([0,.5,1].map(t=>foil(le+(dx||0)+sh*t,y0+dy*t,z0+dz*t,k.root-sh*t,.12,-dz/n,dy/n)),k.tail,'tail');};
  const sp=k.panel*Ft.kbh*Math.cos(a),hh=k.panel*Ft.kbv*Math.sin(a);
  if(type==='vtail'||type==='ivtail'){const d=type==='vtail'?1:-1;for(const s of [-1,1])fin(s*20,d*25,s*(20+sp),d*(25+hh));}
  else if(type==='htail'){for(const s of [-1,1]){fin(0,0,s*sp,0);fin(s*sp,-hh*.3,s*sp,hh*.7,sh);}}
  else{const top=type==='ttail'?25+hh:0;fin(0,25,0,25+hh);for(const s of [-1,1])fin(0,top,s*sp,top,type==='ttail'?sh:0);}
  if(type==='hboom'){
    for(let i=q.length-1;i>=0;i--)if(q[i].part==='tail')q.splice(i,1);
    const h=window.gkBoom(P,k);h.ch*=Ft.kbh*Ft.kch;h.fh*=Ft.kbv*Ft.kch;   // açıklık bumlara bağlı: alan farkı vetere gider
    const z=20+h.by*Math.tan(k.dih*D),srf=(y0,z0,y1,z1,ny,nz,c=h.ch)=>loft([0,1].map(t=>foil(h.le,y0+(y1-y0)*t,z0+(z1-z0)*t,c,.09,ny,nz)),k.tail,'tail');
    srf(-h.hs/2,z,h.hs/2,z,0,1);
    for(const s of [-1,1]){srf(s*h.by,z-.3*h.fh,s*h.by,z+.7*h.fh,1,0,h.fc);
      loft([h.x0,h.x1].map(x=>Array.from({length:9},(_,j)=>[x,s*h.by+Math.cos(j*Math.PI/4)*h.d/2,z+Math.sin(j*Math.PI/4)*h.d/2])),'#151515','boom');}
  }
  const r=P.propD/2;q.push({p:[[P.L+40,-14,-r],[P.L+40,14,-r],[P.L+40,14,r],[P.L+40,-14,r]],col:'#111111',part:'prop'});
  return q;
};
const moduleKeys=['v2','gemini','render'];
const loaded={v2:false,gemini:false,render:false};
let latestPayload=null;
let latestSignature='';
const statusEl=()=>document.getElementById('sync-status');
function setSyncStatus(message,ok=true){const el=statusEl();if(el){el.textContent=message;el.style.color=ok?'#9fc9e6':'#fecaca';}}
function applyPayloadTo(which,payload){
  if(!payload)return false;
  const frame=document.getElementById('frame-'+which);
  try{
    const api=frame.contentWindow&&frame.contentWindow.applyIhaDesignPayload;
    if(typeof api!=='function'){setSyncStatus(which==='gemini'?'Birleşik 3B aktarım API’si henüz hazır değil.':'Render aktarım API’si henüz hazır değil.',false);return false;}
    const result=api(payload);
    if(!result||!result.ok){setSyncStatus(which+' aktarımı başarısız: '+(result&&result.reason||'bilinmeyen hata'),false);return false;}
    const time=new Date(payload.timestamp||Date.now()).toLocaleTimeString('tr-TR');
    setSyncStatus('Senkron tamamlandı · '+(payload.activeName||'Aktif Tasarım')+' · '+time+' · '+(result.detail|| (which==='gemini'?'geometri + ana seren + bileşen/kütle/CG':'geometri + MTOW + G yükü')));
    return true;
  }catch(err){setSyncStatus(which+' aktarım hatası: '+String(err),false);return false;}
}
function applyToLoadedTargets(payload){
  let count=0;
  for(const key of ['gemini','render']) if(loaded[key]&&applyPayloadTo(key,payload))count++;
  if(!count)setSyncStatus('Tasarım güncel. Diğer modüller açıldığında son sürüm otomatik aktarılacak.');
}
function acceptPayload(payload){
  if(!payload||payload.schema!=='TEKNOFEST-IHA-DESIGN-V1')return;
  const gk=window.gkAbsorb(window.PAYLAS.P,payload.P,payload.C||[]);
  window.PAYLAS={P:JSON.parse(JSON.stringify(payload.P)),C:JSON.parse(JSON.stringify(payload.C||[])),calc:payload.calc||null};
  IHA_CORE.update(payload.P,payload.C||[]);   // tek merkezi state
  const signature=JSON.stringify({P:payload.P,C:payload.C,W:payload.W,T:payload.T,activeId:payload.activeId,calc:payload.calc});
  latestPayload=payload;
  if(signature===latestSignature)return;
  latestSignature=signature;
  applyToLoadedTargets(payload);
  if(gk)gkRedraw('v2');
}
function gkRedraw(k){setTimeout(()=>{const w=document.getElementById('frame-'+k).contentWindow,f=w&&(k==='v2'?w.render3D:w.rebuildScene3D);if(f)f();},0);}
window.ihaBridgeSend=function(payload){acceptPayload(payload);};
function broadcastFrom(sourceKey, P_new, C_new){
  if(!P_new)return;
  const sig=sourceKey+'|'+JSON.stringify(P_new)+'|'+JSON.stringify(C_new||null);
  if(sig===lastBroadcastSig)return;lastBroadcastSig=sig;   // aynı veriyi tekrar yayınlama
  if(sourceKey==='gemini'||sourceKey==='v2'){C_new=C_new&&JSON.parse(JSON.stringify(C_new));P_new=Object.assign({},P_new);if(window.gkAbsorb(window.PAYLAS.P,P_new,C_new||[]))gkRedraw(sourceKey);}
  window.PAYLAS.P=Object.assign({}, window.PAYLAS.P||{}, JSON.parse(JSON.stringify(P_new)));
  if(Array.isArray(C_new) && C_new.length)window.PAYLAS.C=JSON.parse(JSON.stringify(C_new));
  IHA_CORE.update(window.PAYLAS.P,window.PAYLAS.C);
  if(latestPayload){
    latestPayload=Object.assign({},latestPayload,{
      timestamp:Date.now(),
      P:JSON.parse(JSON.stringify(window.PAYLAS.P)),
      C:JSON.parse(JSON.stringify(window.PAYLAS.C))
    });
    latestSignature=JSON.stringify({P:latestPayload.P,C:latestPayload.C,W:latestPayload.W,T:latestPayload.T,activeId:latestPayload.activeId,calc:latestPayload.calc});
  }
  for(const k of moduleKeys){
    if(k===sourceKey||!loaded[k])continue;
    const f=document.getElementById('frame-'+k);
    try{
      if(f&&f.contentWindow)f.contentWindow.postMessage({tip:'paylas-guncelle',P:window.PAYLAS.P,C:window.PAYLAS.C,source:sourceKey},'*');
    }catch(e){}
  }
  setSyncStatus('Tüm sekmeler senkron · Son düzenleme: '+(sourceKey==='v2'?'1. Tasarım':sourceKey==='gemini'?'2. Montaj':'3. Render')+' ('+new Date().toLocaleTimeString('tr-TR')+')');
}
window.ihaBroadcastFrom=broadcastFrom;
window.syncAllModules=broadcastFrom;
window.addEventListener('message',event=>{
  const v2Frame=document.getElementById('frame-v2');
  if(event.data&&event.data.tip==='paylas-guncelle-yukari'&&event.data.P){
    const srcKey=event.data.source||'render';
    broadcastFrom(srcKey,event.data.P,event.data.C);
    return;
  }
  if(event.source===v2Frame.contentWindow&&event.data&&event.data.type==='IHA_DESIGN_STATE')acceptPayload(event.data.payload);
});
function pullLatestFromV2(){
  try{
    const w=document.getElementById('frame-v2').contentWindow;
    if(w&&typeof w.getIhaDesignPayload==='function')acceptPayload(w.getIhaDesignPayload());
  }catch(err){console.warn('Tasarım kaynağı okunamadı:',err);}
}
function resizeFrame(frame){try{const w=frame.contentWindow;if(w){w.dispatchEvent(new Event('resize'));if(w.document&&w.document.defaultView)w.document.defaultView.dispatchEvent(new Event('resize'));}}catch(e){}}
function showApp(which){
  if(!moduleKeys.includes(which))return;
  if(location.hash!=='#'+which){
    try{history.replaceState(null,'','#'+which);}catch(e){location.hash=which;}
  }
  for(const key of moduleKeys){
    const active=key===which;
    document.getElementById('frame-'+key).classList.toggle('active',active);
    const btn=document.getElementById('btn-'+key);btn.classList.toggle('active',active);btn.setAttribute('aria-selected',active?'true':'false');
  }
  currentTab=which;applyActivity();
  const frame=document.getElementById('frame-'+which);
  if(!loaded[which]){
    const tpl=document.getElementById('tpl-'+which);
    if(!tpl){showDiag('Modül şablonu bulunamadı: '+which);return;}
    frame.addEventListener('load',()=>{
      applyActivity();
      if(which==='v2'){
        setTimeout(pullLatestFromV2,120);
        setSyncStatus('3B Tasarım/KTR hazır. Değişiklikler otomatik izleniyor.');
      }else{
        if(!window.PAYLAS.P)pullLatestFromV2();
        setTimeout(()=>{
          const pay=(window.PAYLAS&&window.PAYLAS.P)
            ?{schema:'TEKNOFEST-IHA-DESIGN-V1',timestamp:Date.now(),P:window.PAYLAS.P,C:window.PAYLAS.C||[],calc:window.PAYLAS.calc||null}
            :latestPayload;
          if(pay)applyPayloadTo(which,pay);
          resizeFrame(frame);
        },100);
      }
    },{once:true});
    frame.srcdoc='<!DOCTYPE html><html lang="tr">'+tpl.innerHTML+'</html>';loaded[which]=true;
  }else{
    if(window.PAYLAS&&window.PAYLAS.P){
      try{frame.contentWindow.postMessage({tip:'paylas-guncelle',P:window.PAYLAS.P,C:window.PAYLAS.C,source:'shell'},'*');}catch(e){}
    }else if(which==='v2'){
      pullLatestFromV2();
    }else if(latestPayload){
      applyPayloadTo(which,latestPayload);
    }
    if(which!=='v2')resizeFrame(frame);
  }
}
function showDiag(msg){let d=document.getElementById('diag');if(!d){d=document.createElement('div');d.id='diag';d.onclick=()=>d.remove();document.body.appendChild(d);}d.textContent+=(d.textContent?'\n':'')+msg+'\n(Kapatmak için dokun)';}
window.addEventListener('error',e=>{if(e.message)showDiag('Birleşik arayüz hatası: '+e.message);});
window.addEventListener('unhandledrejection',e=>showDiag('Modül yükleme hatası: '+String(e.reason||'Bilinmeyen hata')));
window.addEventListener('orientationchange',()=>setTimeout(()=>{const f=document.querySelector('#workspace iframe.active');if(f)resizeFrame(f);},250));
window.addEventListener('hashchange',()=>{const h=location.hash?location.hash.slice(1):'';if(moduleKeys.includes(h))showApp(h);});

/* ===== Sekme etkinliği: WebGL/animasyon döngüleri yalnızca aktif + görünür sekmede çalışır ===== */
function applyActivity(){
  const visible=!document.hidden;
  for(const k of moduleKeys){
    if(!loaded[k])continue;
    try{const w=document.getElementById('frame-'+k).contentWindow;if(w&&typeof w.__setTabActive==='function')w.__setTabActive(visible&&k===currentTab);}catch(e){}
  }
}
document.addEventListener('visibilitychange',applyActivity);
window.IHA_CORE.publishFromV2=acceptPayload;

/* ===== Şablon bütünlüğü (kesik/eksik sekme koruması) ===== */
(function(){
  const need={v2:'getIhaDesignPayload',gemini:'applyIhaDesignPayload',render:'applyIhaDesignPayload'};
  for(const k of moduleKeys){const t=document.getElementById('tpl-'+k);
    if(!t||!t.innerHTML.includes(need[k]))showDiag('tpl-'+k+' eksik/kesik: '+need[k]+' bulunamadı');}
})();

/* ===== KTR yazdırılabilir tek sayfa rapor ===== */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms){const t0=Date.now();while(Date.now()-t0<ms){try{if(fn())return true;}catch(e){}await sleep(100);}return false;}
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=(v,d=1)=>Number.isFinite(+v)?(+v).toFixed(d):'–';
async function captureRender(){
  const fw=()=>document.getElementById('frame-render').contentWindow;
  const prev=currentTab;
  try{
    if(!loaded.render){
      showApp('render');
      await waitFor(()=>typeof fw().__ihaCapture==='function'&&window.PAYLAS&&window.PAYLAS.P,8000);
      await sleep(1200);
      const shot=fw().__ihaCapture();
      showApp(prev);return shot;
    }
    return fw().__ihaCapture();
  }catch(e){console.warn('Render görüntüsü alınamadı:',e);if(currentTab!==prev)showApp(prev);return null;}
}
const PRINT_VARS={'--ln':'#94a3b8','--mu':'#475569','--ac':'#1f5fd6','--ok':'#12805c','--wn':'#c2410c','--bd':'#b91c1c','--ink':'#0f172a','--sf':'#f8fafc','--sf2':'#ffffff'};
async function openReport(){
  const ov=document.getElementById('report-overlay'),pg=document.getElementById('rpt-page');
  ov.hidden=false;pg.innerHTML='<div style="grid-column:1/3;padding:20px">Rapor hazırlanıyor…</div>';
  pullLatestFromV2();
  const st=IHA_CORE.state;
  if(!st.P||!st.ext){pg.innerHTML='<div style="grid-column:1/3;padding:20px">Tasarım verisi henüz hazır değil.</div>';return;}
  const shot=await captureRender();
  let svg='';
  try{const cv=document.getElementById('frame-v2').contentDocument.getElementById('cv');
    svg=cv.innerHTML.replace(/var\((--[a-z0-9]+)(?:,[^)]*)?\)/g,(m,v)=>PRINT_VARS[v]||'#0f172a');}catch(e){}
  const P=st.P,C=st.C,c=st.ext.c,pr=st.ext.prop,sv=st.ext.servo,rf=st.ext.rf;
  const totalG=c.m*1000;
  let rows=C.map((x,i)=>`<tr><td>${i+1}</td><td>${escH(x.nm)}</td><td>${escH(x.tm||'')}</td><td class="n">${fmt(x.g,0)}</td><td class="n">${fmt(x.x,0)}</td><td class="n">${fmt((+x.g||0)/totalG*100,1)}</td></tr>`).join('');
  if(P.autoStructMass&&C.length){
    rows=rows.replace(/(<tr><td>1<\/td>.*?<\/tr>)/,`$1<tr class="rpt-sub"><td></td><td>└ Kanat kabuğu (${escH(c.wingMat.n.split(' (')[0])})</td><td></td><td class="n">${fmt(c.wingMassG,0)}</td><td></td><td></td></tr><tr class="rpt-sub"><td></td><td>└ Gövde+kuyruk kabuğu (${escH(c.fusMat.n.split(' (')[0])})</td><td></td><td class="n">${fmt(c.fusMassG,0)}</td><td></td><td></td></tr><tr class="rpt-sub"><td></td><td>└ Ana seren Ø${fmt(c.dOut,0)}×${fmt(P.st,2)} (${escH(c.mat.n.split(' (')[0])})</td><td></td><td class="n">${fmt(c.sparMassG,0)}</td><td></td><td></td></tr>`);
  }
  const fxs=Object.keys(IHA_F.EX).map(i=>IHA_F.DEFS[i].sym);
  const kvr=(a,b)=>`<tr><th>${a}</th><td>${b}</td></tr>`;
  const sum=[kvr('MTOW',`${fmt(c.m,2)} kg`),kvr('Kanat alanı / AR',`${fmt(c.S*1e4,0)} cm² / ${fmt(c.AR,1)}`),kvr('MAC / CG / NP',`${fmt(c.mac,0)} / ${fmt(c.xCG,0)} / ${fmt(c.xnp,0)} mm`),
    kvr('Statik marj',`%${fmt(c.sm*100,1)} MAC`),kvr('Stall hızı / Seyir',`${fmt(c.vs,1)} / ${fmt(P.V,0)} m/s`),kvr('Seren FoS / σ',`${fmt(c.fos,2)} / ${fmt(c.sigmaMax,0)} MPa`),
    kvr('Statik itki / T/W',`${fmt(pr.Tstatic_g,0)} g / ${fmt(pr.tw,2)}`),kvr('Seyir akımı / süre',pr.cruise.ok?`${fmt(pr.cruise.I,1)} A / ${fmt(pr.cruise.t,1)} dk`:'–'),
    kvr('Maks. hız',pr.Vmax?`${fmt(pr.Vmax,1)} m/s (${fmt(pr.Vmax*3.6,0)} km/h)`:'–'),
    ...sv.rows.map(r=>kvr(escH(r.name)+' servo',`≥ ${fmt(r.rec_kgcm,1)} kg·cm (M=${fmt(r.H_Ncm,1)} N·cm)`))].join('');
  pg.innerHTML=`
    <div class="rpt-head"><div><h1>TEKNOFEST 2026 Savaşan İHA — KTR Tek Sayfa Özeti</h1><div>${escH(P.af)} · b=${fmt(P.b,0)} mm · cr/ct=${fmt(P.cr,0)}/${fmt(P.ct,0)} mm · ${escH(P.fus)}/${escH(P.tail)}</div>${fxs.length?`<div class="rpt-warn" style="margin:0">Formülü değiştirilen değerler: ${escH(fxs.slice(0,14).join(', '))}${fxs.length>14?' ve '+(fxs.length-14)+' tane daha':''}</div>`:''}</div><div>${new Date().toLocaleString('tr-TR')}</div></div>
    <div class="rpt-box"><h2>2B Teknik Çizim (üst &amp; yan görünüş)</h2>${svg?`<svg viewBox="0 0 780 510" preserveAspectRatio="xMidYMid meet">${svg}</svg>`:'<div>Çizim alınamadı</div>'}</div>
    <div class="rpt-box"><h2>3B Render</h2>${shot?`<img alt="3B render" src="${shot}">`:'<div>3B görüntü alınamadı</div>'}</div>
    <div class="rpt-box"><h2>BOM — Bileşen &amp; Kütle Tablosu</h2><table><thead><tr><th>#</th><th>Bileşen</th><th>Takım</th><th class="n">g</th><th class="n">x (mm)</th><th class="n">%</th></tr></thead><tbody>${rows}<tr><th colspan="3">TOPLAM</th><th class="n">${fmt(totalG,0)}</th><th></th><th class="n">100</th></tr></tbody></table></div>
    <div class="rpt-box"><h2>Hesap Özeti (ortak motor)</h2><table>${sum}</table>${rf?`<div class="rpt-warn">⚠ ${escH(rf.msg)}</div>`:''}</div>`;
}
function closeReport(){document.getElementById('report-overlay').hidden=true;}
window.IHA_CORE.openReport=openReport;window.IHA_CORE.closeReport=closeReport;
const initHash=location.hash?location.hash.slice(1):'';
showApp(moduleKeys.includes(initHash)?initHash:'v2');

/* ---------- Göksel düzenleyici: tüm sekmelerde ortak ---------- */
(function(){
const DEF={w:160,h:160,nose:.18,cone:.34,maxAt:35,dih:.9,wash:0,inc:0,panel:500,root:300,tip:200,ang:36.8,tx:20,wing:'#3a3f46',body:'#24272c',tail:'#14b866'};
const G=[['Kanat',[['P','b','Açıklık (mm)',1200,2600,10],['P','cr','Kök veter (mm)',200,600,5],['P','ct','Uç veter (mm)',100,450,5],['P','sw','Ok açısı (°)',0,35,.1],['P','xw','Burundan konum (mm)',80,900,5],['gk','dih','Dihedral (°)',-3,8,.1],['gk','inc','Oturma açısı (°)',-2,6,.1],['gk','wash','Uç burulması, washout (°)',0,6,.1],['gk','wing','Renk']]],
['Kuyruk',[['gk','panel','Panel boyu (mm)',250,700,10],['gk','root','Kök veter (mm)',120,380,5],['gk','tip','Uç veter (mm)',80,300,5],['gk','ang','V açısı, yataydan (°)',20,55,.1],['gk','tx','Gövde sonundan öne (mm)',0,250,5],['gk','tail','Renk']]],
['Gövde',[['P','L','Boy (mm)',700,1400,10],['gk','w','Genişlik (mm)',100,260,5],['gk','h','Yükseklik (mm)',100,260,5],['gk','nose','Burun dolgunluğu',.05,.6,.01],['gk','cone','Arka uç kalınlığı',.2,.7,.01],['gk','maxAt','En kalın kesit (% boy)',25,50,1],['gk','body','Renk']]]];
const AF={naca4412:[1.45,.12,.04,.034],naca2412:[1.32,.12,.02,.032],clarky:[1.30,.117,.034,.031],sd7037:[1.34,.092,.03,.026],mh32:[1.25,.087,.023,.024],eppler423:[1.60,.125,.095,.04],naca0012:[1.05,.12,0,.025]};
const get=()=>Object.assign({},DEF,window.PAYLAS.P&&window.PAYLAS.P.gk);
const HB=[['by','Bum yarı aralığı (mm)',180,600,5,260],['lt','Kuyruk kolu, kanat AC → kuyruk AC (mm)',500,1200,10,700],['bd','Bum dış çapı (mm)',10,30,1,18],['bt','Bum et kalınlığı (mm)',.5,2,.25,1],['vh','Yatay hacim katsayısı Vh',.35,.8,.01,.5],['vv','Dikey hacim katsayısı Vv',.02,.07,.002,.04],['tail','Renk']];
const TYPES={vtail:'V-kuyruk',ivtail:'Ters V',std:'Konvansiyonel',ttail:'T-kuyruk',htail:'H-kuyruk (gövdeden)',hboom:'H-kuyruk + kanattan çift bum'};
function boomRows(P,k){const h=window.gkBoom(P,k),f=Math.round,row=(n,v,ok=true)=>`<div style="color:${ok?'#e2e8f0':'#fca5a5'}">${ok?'':'⚠ '}${n}: <b>${v}</b></div>`;
  return '<hr><b>Hesaplanan imalat ölçüleri</b>'+row('Yatay stabilize (açıklık × veter)',`${f(h.hs)} × ${f(h.ch)} mm`)+row('Dikey stabilize, 2 adet (yükseklik × veter)',`${f(h.fh)} × ${f(h.fc)} mm`)+row('Elevatör / rudder veteri',`${f(h.ec)} / ${f(h.rc)} mm`)+row('Bum boyu, 2 adet',`${f(h.len)} mm (Ø${h.d}×${h.t})`)+row('Bum başlangıcı / sonu, burundan',`${f(h.x0)} / ${f(h.x1)} mm`)+row('Kuyruk hücum kenarı, burundan',f(h.le)+' mm')+row('Kullanılan kuyruk kolu',f(h.lt)+' mm')+row('Pervane ucu – bum boşluğu',f(h.clear)+' mm',h.clear>=25)+row('Bum başına yük (dalış '+f(h.Vd)+' m/s)',h.F.toFixed(1)+' N')+row('Bum emniyet katsayısı',h.fos.toFixed(1),h.fos>=2)+row('Uç sehimi / eğim',`${h.defl.toFixed(1)} mm / ${h.slope.toFixed(2)}°`,h.slope<=1)+row('İki bum kütlesi',f(h.mass)+' g');}
const wet=(P,k)=>{const S=(P.cr+P.ct)/2*P.b,St=(k.root+k.tip)*k.panel;return 2*(S+St)+Math.PI*(k.w+k.h)/2*P.L*.8;};
function metrics(P,C,k){
  const b=P.b/1000,cr=P.cr/1000,ct=P.ct/1000,S=(cr+ct)/2*b,l=ct/cr,mac=2/3*cr*(1+l+l*l)/(1+l);
  const m=C.reduce((s,c)=>s+(+c.g||0),0)/1000,cg=C.reduce((s,c)=>s+c.g*c.x,0)/(m*1000||1)/1000;
  const xac=P.xw/1000+b/6*(1+2*l)/(1+l)*Math.tan(P.sw*Math.PI/180)+.25*mac;
  const tr=k.root/1000,tt=k.tip/1000,St=(tr+tt)*k.panel/1000,g=k.ang*Math.PI/180;
  const h=k.tailType==='hboom'?window.gkBoom(P,k):null;
  const lt=h?(h.le+.25*h.ch)/1000-cg:(P.L-k.tx)/1000-.75*(tr+tt)/2-cg;
  const Vh=(h?h.Sh/1e6:St*Math.cos(g)**2)*lt/(S*mac),Vv=(h?h.Sv/1e6:St*Math.sin(g)**2)*lt/(S*b);
  /* nötr nokta: yatay kuyruk katkısı (basit yaklaşım, downwash dahil) */
  const sm=((xac-cg)/mac+.5*Vh)*100;
  const Vs=Math.sqrt(2*m*9.81/(1.225*S*(P.clm||1.45)*.9));
  return [['Kütle',m.toFixed(2)+' kg',m>0],['Açıklık oranı',(b*b/S).toFixed(1),b*b/S>=4&&b*b/S<=12,'4–12'],
  ['Kanat yükü',(m/S).toFixed(1)+' kg/m²',m/S<=18,'18 altı'],['Stall hızı',Vs.toFixed(1)+' m/s',(P.V||15)>=1.2*Vs,'seyir hızı ≥ 1,2 × stall'],
  ['Statik marj',sm.toFixed(1)+' %',sm>=5&&sm<=25,'5–25; düşükse kanadı geri, pili öne alın'],['Yatay kuyruk hacmi',Vh.toFixed(2),Vh>=.35&&Vh<=.9,'0,35–0,90'],
  ['Dikey kuyruk hacmi',Vv.toFixed(3),Vv>=.02&&Vv<=.08,'0,02–0,08'],['Reynolds (seyir)',Math.round((P.V||15)*mac/1.46e-5).toLocaleString('tr-TR'),(P.V||15)*mac/1.46e-5>1e5,'100.000 üstü']];
}
function apply(src,key,val){
  const P=Object.assign({},window.PAYLAS.P),C=JSON.parse(JSON.stringify(window.PAYLAS.C||[])),old=get(),k=Object.assign({},old),w0=wet(P,old);
  if(src==='P')P[key]=+val;else if(val==='')delete k[key];else k[key]=key==='tailType'||String(val)[0]==='#'?val:+val;
  if(key==='af'){const a=AF[val];Object.assign(P,{af:val,clm:a[0],tc:a[1],camber:a[2],cd0:a[3]});delete k.af;}
  /* geometrik tutarlılık */
  P.ct=Math.min(P.ct,P.cr);k.tip=Math.min(k.tip,k.root);P.xw=Math.min(P.xw,P.L-P.cr);k.tx=Math.min(k.tx,P.L-k.root);
  const s=C.find(c=>/^Yapı/i.test(c.nm));if(s)s.g=Math.round(s.g*wet(P,k)/w0);
  window.gkDerive(P,C,k);
  broadcastFrom('shell',P,C);
}
const box=document.createElement('div');box.id='gk-box';
box.style.cssText='position:fixed;right:8px;bottom:56px;z-index:9999;width:min(320px,calc(100vw - 16px));max-height:65vh;overflow:auto;display:none;background:#0f1b2d;color:#e2e8f0;border:1px solid #33506e;border-radius:10px;padding:12px;font:13px system-ui';
const btn=document.createElement('button');btn.id='gk-btn';btn.textContent='Göksel düzenle';
btn.style.cssText='position:fixed;right:8px;bottom:8px;z-index:9999;padding:10px 14px;border:0;border-radius:8px;background:#0e7490;color:#fff;font:600 13px system-ui';
document.body.append(box,btn);
function report(){const P=window.PAYLAS.P,el=box.querySelector('#gkm');if(!el)return;
  el.innerHTML=metrics(P,window.PAYLAS.C,get()).map(([n,v,ok,h])=>`<div style="color:${ok?'#86efac':'#fca5a5'}">${ok?'✓':'⚠'} ${n}: <b>${v}</b>${ok?'':' <small>(uygun: '+h+')</small>'}</div>`).join('');}
function draw(){
  const P=window.PAYLAS.P;
  if(!P||P.model!=='goksel'){box.innerHTML='Göksel modeli şu an etkin değil.<br><button id="gkl" style="margin-top:8px;padding:6px 10px">Göksel’i yükle</button>';
    box.querySelector('#gkl').onclick=()=>{const prev=currentTab;showApp('render');const f=document.getElementById('frame-render');const t=setInterval(()=>{const x=f.contentWindow;if(x&&x.gkLoad&&x.document.readyState==='complete'){clearInterval(t);setTimeout(()=>{x.gkLoad();showApp(prev);draw();},300);}},200);};return;}
  const k=get();
  const hb=k.tailType==='hboom';
  const hh=hb&&window.gkBoom(P,k),dims=hb?'<fieldset><legend>Kuyruk ölçüleri (mm), elle yaz</legend>'+[['hs','Yatay stabilize açıklığı'],['hc','Yatay stabilize veteri'],['ec','Elevatör veteri'],['fh','Dikey yüksekliği'],['fc','Dikey veteri'],['rc','Rudder veteri']].map(([key,l])=>`<label style="display:flex;justify-content:space-between">${l}<input type="number" step="1" min="10" style="width:80px" data-s="gk" data-k="${key}" value="${Math.round(hh[{hs:'hs',hc:'ch',ec:'ec',fh:'fh',fc:'fc',rc:'rc'}[key]])}"></label>`).join('')+'<button id="gkauto">Otomatik hesaba dön</button></fieldset>':'';
  box.innerHTML='<label>Kuyruk tipi <select data-s="gk" data-k="tailType">'+Object.entries(TYPES).map(([v,n])=>`<option value="${v}" ${v===(k.tailType||'vtail')?'selected':''}>${n}</option>`).join('')+'</select></label>'+dims+'<div id="gkm"></div>'+G.map(([title,f],i)=>[title,hb&&title==='Kuyruk'?HB:f]).map(([title,f],i)=>`<details ${i?'':'open'}><summary style="margin:8px 0;font-weight:600">${title}</summary>`+f.map(([src,key,l,min,max,st])=>{const v=src==='P'?P[key]:k[key];
    const d=HB.find(r=>r[0]===key);const val=v!==undefined?v:d&&d[5];return min===undefined?`<label>${l} <input type="color" data-s="${src}" data-k="${key}" value="${v}"></label>`:`<label style="display:block">${l}: <b>${val}</b><input type="range" style="width:100%" data-s="${src}" data-k="${key}" min="${min}" max="${max}" step="${st}" value="${val}"></label>`;}).join('')+
    (i?'':`<label style="display:block">Kanat profili <select data-s="P" data-k="af">${Object.keys(AF).map(a=>`<option ${a===P.af?'selected':''}>${a}</option>`).join('')}</select></label>`)+'</details>').join('')+(hb?boomRows(P,k):'');
  box.querySelectorAll('[data-k]').forEach(e=>e[e.type==='range'?'oninput':'onchange']=()=>{apply(e.dataset.s,e.dataset.k,e.value);
    const t=e.parentNode.querySelector('b'),n=window.PAYLAS.P;if(t)t.textContent=e.dataset.s==='P'?n[e.dataset.k]:n.gk[e.dataset.k];if(e.type!=='range'||hb)e.type==='range'?e.onchange=draw:draw();report();});
  box.querySelectorAll('input[type=range]').forEach(r=>{const n=document.createElement('input');n.type='number';n.step=r.step;n.value=r.value;n.style.width='80px';r.before(n);
    n.onchange=()=>{if(n.value==='')return;apply(r.dataset.s,r.dataset.k,n.value);draw();};});
  const au=box.querySelector('#gkauto');if(au)au.onclick=()=>{for(const key of ['hs','hc','ec','fh','fc','rc'])apply('gk',key,'');draw();};
  report();
}
window.gkOpen=()=>{box.style.display='block';draw();};
btn.onclick=()=>box.style.display==='none'?window.gkOpen():box.style.display='none';
window.__gkTest={metrics,DEF};
})();
