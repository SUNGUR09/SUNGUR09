/* Canlı Mekanizma: bir büyüklüğü oynat, uçaktaki etkisini yakınlaşarak ve röntgenle gör. Sayılar ortak hesap motorundan gelir. */
(function(){
const F=window.IHA_F,PI=Math.PI,R=PI/180,$=id=>document.getElementById(id);
const pct=(k,fn)=>({min:70,max:150,def:100,u:'%',set:(P,v)=>fn(P,v/100),k});
const abs=(key,min,max,u)=>({min,max,u,key,set:(P,v)=>{P[key]=v;}});
/* ad, formül, ayar, kamera [dön,eğ,yakınlık,x,y,z], röntgen, vurgu, çıktılar, artınca, azalınca */
const S=[
['Açıklık oranı AR','AR = b²/S (alan sabit)',pct('AR',(P,k)=>{const q=Math.sqrt(k);P.b*=q;P.cr/=q;P.ct/=q;}),[180,90,1,300,0,0],0,'vortex',['AR','b','CDi','Mk','tip'],'Kanat uzar ve incelir. Uç girdapları ve indüklenmiş sürükleme azalır; kök momenti ve uç sehimi artar.','Kanat kısalır ve genişler. Uç girdapları büyür; kök rahatlar.'],
['Kanat alanı S','S = b(cr+ct)/2 (AR sabit)',pct('S',(P,k)=>{const q=Math.sqrt(k);P.b*=q;P.cr*=q;P.ct*=q;}),[145,35,1,400,0,0],0,'wing',['S','vs','Re','Sh','sm'],'Kanat her yönde büyür. Stall hızı düşer; gereken kuyruk alanı büyür.','Kanat küçülür. Uçak uçmak için daha hızlı gitmek zorundadır.'],
['Açıklık b','AR = b²/S',abs('b',1000,2600,'mm'),[180,8,1,300,0,0],0,'wing',['b','AR','S','Mk','tip'],'Uçlar dışarı gider, moment kolu uzar ve seren kökü daha çok zorlanır.','Uçlar gövdeye yaklaşır, kök momenti azalır.'],
['Kök veter cr','λ = ct/cr',abs('cr',160,420,'mm'),[180,90,2.4,300,200,0],1,'root',['cr','l','mac','S','fos'],'Kök genişler: alan ve MAC büyür, sivrilme oranı küçülür.','Kök daralır; bağlantı bölgesi küçülür.'],
['Uç veter ct','Re_uç = ρV·ct/μ',abs('ct',60,300,'mm'),[180,90,2.8,300,750,0],0,'tip',['ct','l','Ret','S','CDi'],'Uç genişler, uç Reynolds sayısı yükselir.','Uç sivrilir; uç Reynolds düşer, erken uç stall’u riski artar.'],
['Ok açısı Λ','x_ac = y·tanΛ + 0.25·MAC',abs('sw',0,35,'°'),[180,90,1.3,330,200,0],1,'np',['L25','xac','xnp','sm'],'Kanat uçları geriye yatar; aerodinamik merkez ve nötr nokta geriye kayar, statik marj büyür.','Kanat düzleşir; nötr nokta öne gelir.'],
['Dihedral Γ','h_uç = (b/2)·tanΓ',abs('dh',0,12,'°'),[180,3,1.2,300,0,40],0,'wing',['hd'],'Uçlar yükselir; yatan uçağın kendini düzeltme eğilimi artar.','Kanat düzleşir; yatış dengesi azalır.'],
['Kanat konumu','SM = (x_np − x_cg)/MAC',abs('xw',120,400,'mm'),[90,0,1.5,350,0,0],1,'np',['xCG','xnp','sm'],'Kanat geriye kayar; nötr nokta kanatla birlikte geriye gider. Yeşil CG, sarı NP’nin önünde kalmalı.','Kanat öne gelir; nötr nokta öne kayar.'],
['Hız V','CL = 2W/(ρV²S)',abs('V',10,45,'m/s'),[90,8,1.1,500,0,0],0,'flow',['cl','Re','D'],'Akış hızlanır; aynı ağırlık için gereken CL düşer, toplam sürükleme değişir.','Gereken CL büyür; stall hızına yaklaşılır.'],
['Yük katsayısı n','M = (nW/2)·y_cp',abs('n',1,8,'G'),[180,12,1.4,300,150,60],1,'load',['Mk','sigmaMax','fos','tip'],'Taşıma okları büyür, kanat yukarı bükülür; seren kökünde gerilme artar, emniyet düşer.','Kanat üzerindeki yük ve gerilme azalır.']];
const OUT={AR:['Açıklık oranı','',v=>v.AR],b:['Açıklık','mm',(v,P)=>+P.b],cr:['Kök veter','mm',(v,P)=>+P.cr],ct:['Uç veter','mm',(v,P)=>+P.ct],S:['Kanat alanı','m²',v=>v.S],l:['Sivrilme λ','',v=>v.l],mac:['MAC','mm',v=>v.mac],
CDi:['İndüklenmiş sürükleme CDi','',(v,P)=>v.cl**2/(PI*P.e*v.AR)],Mk:['Kök momenti','N·m',v=>v.MrootNm],tip:['Uç sehimi','mm',v=>v.tipDeflMm],vs:['Stall hızı','m/s',v=>v.vs],Re:['Reynolds','',v=>v.Re],Sh:['Yatay kuyruk alanı','m²',v=>v.Sh],
sm:['Statik marj','% MAC',v=>v.sm*100],fos:['Emniyet katsayısı','',v=>v.fos],Ret:['Uç Reynolds','',(v,P)=>1.225*P.V*P.ct/1000/1.81e-5],L25:['Çeyrek veter ok açısı','°',(v,P)=>Math.atan(Math.tan(P.sw*R)-(1-v.l)/(v.AR*(1+v.l)))/R],
xac:['Aerodinamik merkez','mm',v=>v.xac],xnp:['Nötr nokta','mm',v=>v.xnp],xCG:['Ağırlık merkezi','mm',v=>v.xCG],hd:['Uç yüksekliği','mm',(v,P)=>P.b/2*Math.tan(P.dh*R)],cl:['Gereken CL','',v=>v.cl],D:['Sürükleme','N',v=>v.D],sigmaMax:['Azami gerilme','MPa',v=>v.sigmaMax]};
const o=document.createElement('div');o.id='canli';o.hidden=true;
o.innerHTML=`<style>#canli{position:fixed;inset:0;z-index:150;background:#08111f;display:flex;flex-direction:column;overflow:auto}#canli[hidden]{display:none}#cn-top{display:flex;gap:5px;flex-wrap:wrap;padding:8px}#cn-top button{font-size:11px;min-height:34px;padding:5px 9px}
#cn-main{flex:1;display:flex;min-height:520px}#cn-cv{flex:1;min-width:0;touch-action:none;cursor:grab}#cn-side{width:320px;padding:10px;overflow:auto;border-left:1px solid #2b3d59;font-size:13px}#cn-side input[type=range]{width:100%}#cn-side td{padding:4px 3px;border-bottom:1px solid #1d2d43}
@media(max-width:760px){#cn-main{flex-direction:column;min-height:0}#cn-cv{flex:0 0 52vh}#cn-side{width:auto;border:0}}</style>
<div id="cn-top"></div><div id="cn-main"><canvas id="cn-cv" aria-label="Uçağın şematik üç boyutlu görünümü"></canvas><div id="cn-side"></div></div>`;
document.body.appendChild(o);
let cur=0,base,B,P,N,val,play=0,xr=0,cam={a:145,e:35,z:1,x:400,y:0,zz:0},goal=cam,raf=0;
const calc=p=>{const r=F.trace(p,window.PAYLAS.C||[],true);return r.ok?r.c:null;};
function apply(){const p=Object.assign({},base);S[cur][2].set(p,val);const c=calc(p);if(c){P=p;N=c;}table();}
function table(){
 const s=S[cur],f=v=>F.fmt(v);
 $('cn-val').textContent=f(val)+' '+s[2].u;
 $('cn-txt').textContent=val>s[2].def+1e-9?'Artırdınız: '+s[7]:val<s[2].def-1e-9?'Azalttınız: '+s[8]:'Kaydırıcıyı oynatın. Kesikli çizgi şu anki tasarımdır.';
 $('cn-tb').innerHTML=s[6].map(k=>{const [n,u,g]=OUT[k],a=g(B,base),b=g(N,P),d=b-a;return `<tr><td>${n}</td><td style="text-align:right">${f(a)} → <b style="color:${Math.abs(d)<1e-9?'#e8eef8':d>0?'#fbbf24':'#38bdf8'}">${f(b)}</b> ${u} ${Math.abs(d)<1e-9?'':d>0?'▲':'▼'}</td></tr>`;}).join('');
}
function pick(i){
 cur=i;const s=S[i],a=s[2];play=0;
 base=Object.assign({dh:F.gv.dh},window.PAYLAS.P);B=calc(base);if(!B){$('cn-side').textContent='Hesap tamamlanamadı. Formülleri sıfırlayıp yeniden deneyin.';return;}
 a.def=a.key?+(a.key==='n'?base.n:base[a.key])||0:100;val=a.def;
 const k=s[3];goal={a:k[0],e:k[1],z:k[2],x:k[3],y:k[4],zz:k[5]};xr=s[4];
 $('cn-side').innerHTML=`<h3 style="margin:0 0 4px">${s[0]}</h3><code>${s[1]}</code><p><b id="cn-val"></b></p><input type="range" id="cn-r" aria-label="${s[0]}" min="${Math.min(a.min,a.def)}" max="${Math.max(a.max,a.def)}" step="${a.key?1:1}" value="${a.def}">
 <p><button type="button" class="tab-button" id="cn-p">Oynat</button> <button type="button" class="tab-button" id="cn-0">Başa dön</button> <label><input type="checkbox" id="cn-x"${xr?' checked':''}> Röntgen</label></p><p id="cn-txt" aria-live="polite"></p><table id="cn-tb" style="width:100%;border-collapse:collapse"></table><p style="color:#9eb0c8;font-size:11px">Şematik modeldir; tasarımınızı değiştirmez. Sehim 4 kat büyütülerek çizilir. Sürükleyerek döndürün, tekerlekle yaklaşın.</p>`;
 $('cn-r').oninput=e=>{play=0;$('cn-p').textContent='Oynat';val=+e.target.value;apply();};
 $('cn-p').onclick=e=>{play=play?0:performance.now();e.target.textContent=play?'Durdur':'Oynat';};
 $('cn-0').onclick=()=>{play=0;val=a.def;$('cn-r').value=val;apply();};
 $('cn-x').onchange=e=>xr=e.target.checked;
 $('cn-top').querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('active',+b.dataset.i===i));
 apply();
}
function draw(t){
 const cv=$('cn-cv'),r=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;
 if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=W*r;cv.height=H*r;}
 const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);
 for(const k in cam)cam[k]+=(goal[k]-cam[k])*.09;
 const a=cam.a*R,e=cam.e*R,k=Math.min(W,H*1.4)/1900*cam.z;
 const pr=q=>{const x=q[0]-cam.x,y=q[1]-cam.y,z=q[2]-cam.zz,X=y*Math.cos(a)+x*Math.sin(a),D=-x*Math.cos(a)+y*Math.sin(a);return[W/2+X*k,H/2-(z*Math.cos(e)-D*Math.sin(e))*k,D*Math.cos(e)+z*Math.sin(e)];};
 const Q=[],poly=(pts,fill,line,al)=>{const s=pts.map(pr);Q.push({s,fill,line,al,d:s.reduce((n,q)=>n+q[2],0)/s.length,c:1});};
 const seg=(p,q,col,w,dash)=>{const s=[pr(p),pr(q)];Q.push({s,line:col,w:w||2,dash,d:(s[0][2]+s[1][2])/2+(xr?1e4:0),al:1});};
 const hi=S[cur][5],skin=xr?.14:.92;
 const wing=(p,c,ghost)=>{const h=p.b/2,tl=Math.tan(p.sw*R),dh=Math.tan(p.dh*R),df=c.signedDeflMm*4;
  const at=(y,f)=>{const n=Math.abs(y)/h;return[p.xw+Math.abs(y)*tl+(+p.cr+(p.ct-p.cr)*n)*f,y,35+Math.abs(y)*dh+df*n*n*(1.5-.5*n)];};
  if(ghost){for(const s of [-1,1]){const q=[at(0,0),at(s*h,0),at(s*h,1),at(0,1)];q.forEach((v,i)=>seg(v,q[(i+1)%4],'#9eb0c8',1,1));}return at;}
  for(const s of [-1,1])for(let i=0;i<8;i++){const y0=s*h*i/8,y1=s*h*(i+1)/8,on=hi==='wing'||(hi==='root'&&i<2)||(hi==='tip'&&i>5);poly([at(y0,0),at(y1,0),at(y1,1),at(y0,1)],on?'#2f86d6':'#3d5575','#8fb4dd',skin);
   seg(at(y0,.3),at(y1,.3),hi==='load'&&i<3?(c.fos<2?'#f87171':c.fos<4?'#fbbf24':'#4ade80'):'#cbd5e1',xr?5:1);if(xr)seg(at(y0,0),at(y0,1),'#64748b',1);}
  return at;};
 wing(base,B,1);const at=wing(P,N,0),h=P.b/2;
 const L=+P.L,ring=x=>{const n=x/L,rr=75*Math.pow(Math.max(.04,n<.25?1-((n-.25)/.25)**2:n>.6?1-((n-.6)/.4)**2*.8:1),.5);return Array.from({length:10},(_,j)=>[x,rr*Math.cos(j*PI/5),rr*Math.sin(j*PI/5)]);};
 for(let i=0;i<12;i++){const u=ring(L*i/12),v=ring(L*(i+1)/12);for(let j=0;j<10;j++)poly([u[j],u[(j+1)%10],v[(j+1)%10],v[j]],'#56657d','#7d8ba3',xr?.07:.95);}
 const kh=Math.sqrt(N.Sh/B.Sh)||1,bh=P.bh*kh/2,ch=P.ch*kh;
 for(const s of [-1,1])poly([[L-ch,0,10],[L-ch,s*bh,10],[L,s*bh,10],[L,0,10]],'#3d5575','#8fb4dd',skin);
 poly([[L-ch,0,40],[L-ch*.6,0,40+ +P.bv],[L,0,40+ +P.bv],[L,0,40]],'#3d5575','#8fb4dd',skin);
 const y=N.ym,x0=P.xw+y*Math.tan(P.sw*R),z=at(y,0)[2]+6;
 for(const s of [-1,1])seg([x0,s*y,z],[x0+N.mac,s*y,z],'#e879f9',3);
 const dot=(x,col,label)=>{const s=pr([x,0,0]);Q.push({s:[s],dot:col,label,d:2e4,al:1});};
 if(xr||hi==='np'){dot(N.xCG,'#4ade80','CG');dot(N.xnp,'#facc15','NP');}
 if(hi==='root'||hi==='load')for(const s of [-1,1])for(const f of [.25,.55])dot0(at(s*70,f));
 function dot0(q){Q.push({s:[pr(q)],dot:'#f87171',d:2e4,al:1});}
 if(hi==='load'){const n0=N.gLoad;for(let i=-7;i<=7;i++){const yy=h*i/8,p=at(yy,.25),len=n0*45*Math.sqrt(1-(i/8)**2),top=[p[0],p[1],p[2]+len];seg(p,top,'#4ade80',2);seg(top,[top[0],top[1]-14,top[2]-22],'#4ade80');seg(top,[top[0],top[1]+14,top[2]-22],'#4ade80');}}
 if(hi==='vortex'){const sz=Math.min(260,N.cl**2/(PI*P.e*N.AR)*40000);for(const s of [-1,1]){let p=null;for(let i=0;i<60;i++){const m=i/60,ph=i*.45-t/160*s,q=at(s*h,1),n=[q[0]+m*500,q[1]+Math.cos(ph)*sz*m,q[2]+Math.sin(ph)*sz*m];if(p)seg(p,n,'#22d3ee',1.5);p=n;}}}
 if(hi==='flow')for(let i=-4;i<=4;i++){const yy=i*180,off=(t*P.V/40)%250;for(let x=-300+off;x<1200;x+=250)seg([x,yy,90],[x+P.V*4,yy,90],'#22d3ee',1.5);}
 Q.sort((m,n)=>m.d-n.d);
 for(const q of Q){g.globalAlpha=q.al;g.beginPath();
  if(q.dot){g.fillStyle=q.dot;g.arc(q.s[0][0],q.s[0][1],6,0,7);g.fill();if(q.label){g.font='700 12px Arial';g.fillText(q.label,q.s[0][0]-8,q.s[0][1]+(q.label==='CG'?22:-12));}continue;}
  q.s.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
  if(q.c){g.closePath();g.fillStyle=q.fill;g.fill();g.globalAlpha=xr?.35:.8;}
  g.setLineDash(q.dash?[5,5]:[]);g.strokeStyle=q.line;g.lineWidth=q.w||.7;g.stroke();}
 g.globalAlpha=1;g.setLineDash([]);
}
function loop(t){if(o.hidden)return;if(play){const a=S[cur][2],r=$('cn-r');val=Math.round(+r.min+(+r.max-r.min)*(.5-.5*Math.cos((t-play)/1400)));r.value=val;apply();}draw(t);raf=requestAnimationFrame(loop);}
$('cn-top').innerHTML='<button type="button" class="tab-button" id="cn-k" style="background:#334155">Kapat</button>'+S.map((s,i)=>`<button type="button" class="tab-button" data-i="${i}">${s[0]}</button>`).join('');
$('cn-top').onclick=e=>{if(e.target.id==='cn-k'){o.hidden=true;cancelAnimationFrame(raf);}else if(e.target.dataset.i)pick(+e.target.dataset.i);};
const cv=$('cn-cv');let drag=null;
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);};cv.onpointerup=cv.onpointercancel=()=>drag=null;
cv.onpointermove=e=>{if(!drag)return;goal.a+=(e.clientX-drag[0])*.4;goal.e=Math.max(-10,Math.min(90,goal.e+(e.clientY-drag[1])*.4));drag=[e.clientX,e.clientY];};
cv.addEventListener('wheel',e=>{e.preventDefault();goal.z=Math.max(.5,Math.min(5,goal.z*(e.deltaY<0?1.12:.89)));},{passive:false});
const btn=document.createElement('button');btn.type='button';btn.className='tab-button';btn.id='btn-cn';btn.textContent='Canlı Mekanizma';
btn.onclick=()=>{if(!window.PAYLAS||!window.PAYLAS.P)return;o.hidden=false;pick(cur);raf=requestAnimationFrame(loop);};$('switchbar').appendChild(btn);
})();
