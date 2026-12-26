/* Gövde Atölyesi: damla formunu sırayla hesaplar; üst, alt, sağ ve ön görünümü aynı anda çizer. Formüller ortak motordan (kullanıcı değişiklikleri dahil). */
(function(){
const F=window.IHA_F,PI=Math.PI,$=id=>document.getElementById(id);
const IN=[['L','Gövde boyu L (mm)',1300],['W','Genişlik (mm)',193],['Hu','Eksenden üst yükseklik (mm)',96],['Ha','Eksenden alt yükseklik (mm)',96],['p','En kalın yer (boyun %’si)',30],['n','Burun üssü n (büyük = dolgun burun)',2],['th','Kuyruk açısı θ (°)',14],['V','Hız V (m/s)',18.7]];
const KEY='iha_govde_v1';let v=Object.fromEntries(IN.map(i=>[i[0],i[2]]));try{Object.assign(v,JSON.parse(localStorage.getItem(KEY)));}catch(e){}
const o=document.createElement('div');o.id='govde';o.hidden=true;
o.innerHTML=`<style>#govde{position:fixed;inset:0;z-index:150;background:#08111f;overflow:auto;padding:10px;font-size:13px}#govde[hidden]{display:none}#gv-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;align-items:start}#gv-fig{position:sticky;top:0;background:#08111f}
#gv-fig svg{width:100%;background:#0c1728;border-radius:8px;margin-bottom:6px;display:block}#govde label{display:inline-block;margin:0 10px 8px 0}#govde input{width:90px;font-size:16px;display:block}#govde li{margin-bottom:9px;cursor:pointer}#govde li.on{outline:2px solid #fbbf24;outline-offset:3px}#govde code{display:block;color:#cfe3f7}#govde table{border-collapse:collapse;width:100%}#govde td,#govde th{border:1px solid #2b3d59;padding:3px 6px;text-align:right}
@media(max-width:860px){#gv-grid{display:block}#gv-fig{max-height:48vh;overflow:auto;z-index:2}}</style>
<p><button type="button" class="tab-button" id="gv-x">Kapat</button> <button type="button" class="tab-button" id="gv-dl">1:1 kalıp çizimi indir (SVG)</button></p>
<div id="gv-grid"><div id="gv-fig"></div><div><h3>Ölçüler</h3>${IN.map(i=>`<label>${i[1]}<input type="number" step="any" data-k="${i[0]}" value="${v[i[0]]}"></label>`).join('')}<div id="gv-out"></div></div></div>`;
document.body.appendChild(o);
let M,hot=0;
function model(){
 const {L,W,Hu,Ha,p,n,th,V}=v,A=PI*W*(Hu+Ha)/4,D=Math.sqrt(4*A/PI),a=L*p/100,c=L-a,t=th*PI/180;
 const r=x=>Math.max(0,x<=a?F.V('rb',{D,x,a,n,L}):F.V('rk',{D,s:x-a,c,'θ':t,L}));
 const at=x=>{const k=2*r(x)/D;return[W/2*k,Hu*k,Ha*k];};
 let S=0,Vol=0,max=0;const N=200,dx=L/N,per=(y,z)=>PI*(3*(y+z)-Math.sqrt((3*y+z)*(y+3*z)))||0;
 for(let i=0;i<N;i++){const [y,u,d]=at((i+.5)*dx),[y0,u0,d0]=at(i*dx),[y1,u1,d1]=at((i+1)*dx),sl=Math.hypot(dx,(y1-y0+(u1-u0+d1-d0)/2)/2);S+=(per(y,u)+per(y,d))/2*sl;Vol+=PI*y*(u+d)/2*dx;max=Math.max(max,y/(W/2));}
 const f=F.V('fr',{L,D}),Re=F.V('ReL',{V,L:L/1000,'ν':F.gv.nu}),Cf=F.V('Cf',{Re}),FF=F.V('FF',{f}),Sn=F.V('Swet',{D:D/1000,L:L/1000,f}),drag=F.V('Dg',{'ρ':1.225,V,Cf,FF,Swet:S/1e6});
 return{A,D,a,c,t,r,at,S:S/1e6,Sn,Vol:Vol/1e6,f,Re,Cf,FF,drag,max};
}
/* görünümler: side=true yandan (sağ), aksi halde plan; flip: burun sağda */
function view(title,side,flip,mark){
 const L=v.L,P=[],Q=[];for(let i=0;i<=80;i++){const x=L*(1-Math.cos(PI*i/80))/2,[y,u,d]=M.at(x),X=30+(flip?L-x:x)*740/L,k=740/L;P.push(X+','+(-(side?u:y)*k));Q.unshift(X+','+((side?d:y)*k));}
 const k=740/L,hi=(side?Math.max(v.Hu,v.Ha):v.W/2)*k+30,X=x=>30+(flip?L-x:x)*k;
 const st=Array.from({length:11},(_,i)=>{const x=L*i/10,[y,u,d]=M.at(x);return `<line x1="${X(x)}" x2="${X(x)}" y1="${-(side?u:y)*k}" y2="${(side?d:y)*k}" stroke="#3a506f"/><text x="${X(x)}" y="${hi-6}" fill="#9eb0c8" font-size="11" text-anchor="middle">${i}</text>`;}).join('');
 const [y,u,d]=M.at(M.a),am=`<line x1="${X(M.a)}" x2="${X(M.a)}" y1="${-(side?u:y)*k}" y2="${(side?d:y)*k}" stroke="#fbbf24" stroke-width="${mark?4:2}"/>`;
 return `<svg viewBox="0 ${-hi-22} 800 ${2*hi+22}"><text x="10" y="${-hi-6}" fill="#e8eef8" font-size="14">${title}: burun ${flip?'sağda':'solda'}</text>${st}<polygon points="${P.concat(Q).join(' ')}" fill="#1769aa40" stroke="#38bdf8" stroke-width="2"/><line x1="30" x2="770" y1="0" y2="0" stroke="#9eb0c8" stroke-dasharray="6 4"/>${am}</svg>`;
}
function front(){const m=Math.max(v.W/2,v.Hu,v.Ha),k=80/m,y=v.W/2*k,u=v.Hu*k,d=v.Ha*k;
 return `<svg viewBox="-200 -100 400 200" style="max-height:170px"><path d="M${-y},0 A${y},${u} 0 0 1 ${y},0 A${y},${d} 0 0 1 ${-y},0Z" fill="#1769aa40" stroke="#38bdf8" stroke-width="2"/><text x="-190" y="-80" fill="#e8eef8" font-size="13">Önden: en geniş kesit</text><text x="0" y="4" fill="#e8eef8" font-size="12" text-anchor="middle">${v.W} × ${v.Hu+v.Ha} mm</text></svg>`;}
const n2=x=>F.fmt(x);
function steps(){const m=M;return[
['En büyük kesit alanı','A = π·genişlik·(üst+alt)/4',`π·${v.W}·${v.Hu+v.Ha}/4 = ${n2(m.A)} mm²`],
['Eş değer çap','D = √(4A/π)',`√(4·${n2(m.A)}/π) = ${n2(m.D)} mm`],
['Narinlik (damlanın ince-uzunluğu)','f = L/D',`${v.L}/${n2(m.D)} = ${n2(m.f)} ${m.f<3?'· çok tombul':m.f>8?'· çok uzun':''}`],
['En kalın yer','a = L·p, c = L − a',`a = ${n2(m.a)} mm (sarı çizgi), c = ${n2(m.c)} mm`],
['Burun eğrisi (0 ≤ x ≤ a)','r = D/2·[1−((x−a)/a)²]^(1/n)',`x = a/2 için r = ${n2(m.r(m.a/2))} mm`],
['Kuyruk eğrisi (s = x − a)','r = D/2 − (3D/2c² − tanθ/c)·s² + (D/c³ − tanθ/c²)·s³',`s = c/2 için r = ${n2(m.r(m.a+m.c/2))} mm`],
['İstasyon ölçüleri','yarı genişlik = r·genişlik/D, üst = r·2üst/D, alt = r·2alt/D','Sonuçlar aşağıdaki tabloda'],
['Islak alan','Eğri üzerinden sayısal toplam',`${n2(m.S)} m² (not formülünüzle: ${n2(m.Sn)} m²)`],
['Hacim','V = Σ π·y·(üst+alt)/2·Δx',`${n2(m.Vol)} litre`],
['Reynolds','Re = V·L/ν',`${v.V}·${v.L/1000}/${F.gv.nu} = ${n2(m.Re)}`],
['Sürtünme katsayısı','Cf = 0.455/(log₁₀Re)^2.58',n2(m.Cf)],
['Form faktörü','FF = 1 + 60/f³ + f/400',n2(m.FF)],
['Gövde sürüklemesi','½ρV²·Cf·FF·S_ıslak',`${n2(m.drag)} N`]];}
function draw(){
 M=model();const m=M,y=hot>=3&&hot<=5;
 $('gv-fig').innerHTML=view('Üstten',false,false,y)+view('Alttan',false,false,y)+view('Sağdan',true,true,y)+front();
 const bad=Math.tan(m.t)>1.5*m.D/m.c||m.max>1.01||v.th<0;
 $('gv-out').innerHTML=(bad?'<p style="color:#fca5a5"><b>Bu kuyruk açısı ya da formülle damla şekli bozuluyor.</b> θ açısını küçültün.</p>':'')+'<h3>Sırayla hesap</h3><ol>'+steps().map((s,i)=>`<li data-i="${i}" class="${i===hot?'on':''}"><b>${s[0]}</b><code>${s[1]}</code>${s[2]}</li>`).join('')+'</ol><h3>İstasyon tablosu (mm)</h3><table><tr><th>No</th><th>x (burundan)</th><th>Yarı genişlik</th><th>Üst</th><th>Alt</th></tr>'+Array.from({length:11},(_,i)=>{const x=v.L*i/10;return `<tr><td>${i}</td><td>${n2(x)}</td>${m.at(x).map(q=>`<td>${q.toFixed(1)}</td>`).join('')}</tr>`;}).join('')+'</table>';
}
o.addEventListener('input',e=>{const k=e.target.dataset.k,x=+e.target.value;const min={L:100,W:20,Hu:10,Ha:10,p:10,n:1,th:0,V:1}[k];if(!k||e.target.value===''||!(x>=min)||(k==='p'&&x>70))return;v[k]=x;try{localStorage.setItem(KEY,JSON.stringify(v));}catch(q){}draw();});
o.addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li){hot=+li.dataset.i;draw();}});
$('gv-x').onclick=()=>o.hidden=true;
$('gv-dl').onclick=()=>{const L=v.L,line=(side,off)=>{const a=[],b=[];for(let i=0;i<=200;i++){const x=L*(1-Math.cos(PI*i/200))/2,[y,u,d]=M.at(x);a.push((10+x)+','+(off-(side?u:y)));b.unshift((10+x)+','+(off+(side?d:y)));}return `<polygon points="${a.concat(b).join(' ')}" fill="none" stroke="#000" stroke-width="0.4"/><line x1="10" x2="${10+L}" y1="${off}" y2="${off}" stroke="#000" stroke-width="0.2" stroke-dasharray="8 4"/>`;};
 const o1=v.W/2+10,o2=o1+v.W/2+v.Hu+30,H=o2+v.Ha+20,a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${L+20}mm" height="${H}mm" viewBox="0 0 ${L+20} ${H}">${line(false,o1)}${line(true,o2)}<line x1="10" x2="110" y1="${H-5}" y2="${H-5}" stroke="#000"/><text x="115" y="${H-3}" font-size="8">100 mm kontrol çizgisi. Üstte: üstten görünüş, altta: yandan. Burun solda.</text></svg>`],{type:'image/svg+xml'}));a.download='govde_kalip_1e1.svg';a.click();};
const btn=document.createElement('button');btn.type='button';btn.className='tab-button';btn.id='btn-gv';btn.textContent='Gövde Atölyesi';
btn.onclick=()=>{o.hidden=false;draw();};$('switchbar').appendChild(btn);
})();
