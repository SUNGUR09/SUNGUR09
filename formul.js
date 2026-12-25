/* ============================================================
   IHA_F — DÜZENLENEBİLİR FORMÜLLER
   · DEFS : her formülün motor içindeki varsayılan ifadesi, değişkenleri, uçaktaki yeri
   · V()  : hesap motorunun formül noktası; kullanıcı formülü varsa onu, yoksa varsayılanı hesaplar
   · trace(): formüllerin değişken değerlerini ve sonuçlarını toplar (panel + uçak etiketleri)
   · görünüm: kanat, profil, gövde, kuyruk, sehim ve etiketleri üç sekmenin 3B modeline verir
   ============================================================ */
(function(){
'use strict';
/* kimlik | sembol | birim | varsayılan ifade | değişkenler (ad birim) | uçaktaki yer | uçakta görünen etki */
const DEFS=Object.create(null);
`S|S|m²|b*(cr+ct)/2|b m,cr m,ct m,Sc m²|kanat|kuyruk alanını da ölçekler
AR|AR||b^2/S|b m,S m²|kanat|
lam|λ||ct/cr|ct mm,cr mm|uc|
MAC|MAC|mm|(2/3)*cr*(1+λ+λ^2)/(1+λ)|cr mm,λ|mac|MAC çizgisi ve kuyruk boyutu
ym|y|mm|b*(1+2*λ)/(6*(1+λ))|b mm,λ|mac|MAC çizgisinin yeri
cy|c(y)|mm|cr-(cr-ct)*2*y/b|cr mm,ct mm,y mm,b mm|veter|kanadın üstten görünüşü değişir
Re|Re||ρ*V*MAC/μ|ρ kg/m³,V m/s,MAC m,μ Pa·s|profil|
a|a|1/rad|2*π*AR/(2+√(4+AR^2*(1+tan(Λ)^2)/0.95^2))|AR,Λ rad|kanat|
CL|CL||2*W/(ρ*V^2*S)|W N,ρ kg/m³,V m/s,S m²|kanat|
Vs|Vs|m/s|√(2*W/(ρ*S*CLmax))|W N,ρ kg/m³,S m²,CLmax|burun|
CD|CD||CD0+CL^2/(π*e*AR)|CD0,CL,e,AR|kanat|
yt|yt||5*t*(0.2969*√(x)-0.1260*x-0.3516*x^2+0.2843*x^3-0.1036*x^4)|t,x|profil|kanat kesiti değişir
yc1|yc||m/p^2*(2*p*x-x^2)|m,p,x|profil|kanat kesiti değişir
yc2|yc||m/(1-p)^2*(1-2*p+2*p*x-x^2)|m,p,x|profil|kanat kesiti değişir
xu|x_üst||x-yt*sin(θ)|x,yt,yc,θ rad|profil|kanat kesiti değişir
yu|y_üst||yc+yt*cos(θ)|x,yt,yc,θ rad|profil|kanat kesiti değişir
xl|x_alt||x+yt*sin(θ)|x,yt,yc,θ rad|profil|kanat kesiti değişir
yl|y_alt||yc-yt*cos(θ)|x,yt,yc,θ rad|profil|kanat kesiti değişir
th|θ|rad|atan(dyc)|dyc,x|profil|kanat kesiti değişir
rLE|r||1.1019*t^2|t|profil|
phi|φ|°|acos(1/n)*180/π|n G|kanat|
VA|VA|m/s|Vs*√(abs(n))|Vs m/s,n G|burun|
ng|n_hamle|G|1+Kg*ρ*V*U*a*S/(2*W)|Kg,ρ kg/m³,V m/s,U m/s,a 1/rad,S m²,W N|kanat|
Kg|Kg||0.88*μ/(5.3+μ)|μ|kanat|
mu|μ||2*(W/S)/(ρ*MAC*a*g)|W N,S m²,ρ kg/m³,MAC m,a 1/rad,g m/s²|kanat|
Fw|Fw|N|abs(n)*W/2|n G,W N|seren|kanat sehimi değişir
ycp|ycp|mm|4/(3*π)*(b/2)|b mm|seren|kanat sehimi değişmez; yük noktası etiketi
Mk|M|N·m|Fw*ycp/1000|Fw N,ycp mm|kok|seren rengi
sig|σ|MPa|M*1000*(D/2)/I|M N·m,D mm,I mm⁴|kok|seren rengi
I|I|mm⁴|π*(D^4-d^4)/64|D mm,d mm|seren|kanat sehimi ve seren rengi
la|a|mm|0.25*L|L mm|burun|gövde biçimi değişir
lc|c|mm|0.40*L|L mm|govde|gövde biçimi değişir
rb|r_burun|mm|D/2*(1-((x-a)/a)^2)^(1/n)|D mm,x mm,a mm,n,L mm|burun|gövde biçimi değişir
ro|r_orta|mm|D/2|D mm,x mm,L mm|govde|gövde biçimi değişir
rk|r_kuyruk|mm|D/2-(3*D/(2*c^2)-tan(θ)/c)*s^2+(D/c^3-tan(θ)/c^2)*s^3|D mm,s mm,c mm,θ rad,L mm|govde|gövde biçimi değişir
ks|r(ψ)|mm|(abs(cos(ψ)/A)^k+abs(sin(ψ)/B)^k)^(-1/k)|ψ rad,A mm,B mm,k|govde|gövde kesiti değişir
fr|f||L/D|L mm,D mm|govde|
Cf|Cf||0.455/log10(Re)^2.58|Re|govde|
FF|FF||1+60/f^3+f/400|f|govde|
CDb|CD_gövde||Cf*FF*Q*Swet/S|Cf,FF,Q,Swet m²,S m²|govde|
Sh|Sh|m²|Vh*MAC*S/lh|Vh,MAC m,S m²,lh m|kuyruk|kuyruk boyutu değişir
Sv|Sv|m²|Vv*b*S/lv|Vv,b m,S m²,lv m|dikey|kuyruk boyutu değişir
btH|bt|m|√(AR*S)|AR,S m²|kuyruk|kuyruk açıklığı değişir
crH|cr|m|2*S/(bt*(1+λ))|S m²,bt m,λ|kuyruk|kuyruk veteri değişir
btV|bv|m|√(AR*S)|AR,S m²|dikey|dikey kuyruk boyu değişir
crV|crv|m|2*S/(bt*(1+λ))|S m²,bt m,λ|dikey|dikey kuyruk boyu değişir
SVt|S_V|m²|Sh+Sv|Sh m²,Sv m²|kuyruk|V kuyrukta panel boyutu değişir
Gam|Γ|°|atan(√(Sv/Sh))*180/π|Sv m²,Sh m²|kuyruk|V kuyrukta panel açısı değişir
de|dε/dα||min(0.6; 2*a/(π*AR))|a 1/rad,AR|kuyruk|
xnp|xnp|mm|(a*xac+at*η*(Sh/S)*(1-dε)*(xac+lh))/(a+at*η*(Sh/S)*(1-dε))|a 1/rad,at 1/rad,η,Sh m²,S m²,dε,xac mm,lh mm,MAC mm|np|NN işareti kayar
SM|SM||(xnp-xcg)/MAC|xnp mm,xcg mm,MAC mm|cg|CG rengi
mW|m_kanat|g|ρA*2.15*S|ρA g/m²,S m²|kanat|
mF|m_gövde|g|ρAg*(1.8*(Sh+Sv)+0.135*L)*kg|ρAg g/m²,Sh m²,Sv m²,L m,kg|govde|
mS|m_seren|g|π/4*(D^2-d^2)*1.05*b*ρ/1000|D mm,d mm,b mm,ρ g/cm³|seren|
xcg|xcg|mm|Σmx/Σm|Σmx g·mm,Σm g|cg|CG işareti kayar
WS|W/S|kg/m²|m/S|m kg,S m²|kanat|
TW|T/W||T/m|T kg,m kg|motor|
LD|L/D||CL/CD|CL,CD|kanat|
Drg|D|N|0.5*ρ*V^2*S*CD|ρ kg/m³,V m/s,S m²,CD|govde|
R|R|m|V^2/(g*√(n^2-1))|V m/s,g m/s²,n G|burun|
om|ω|rad/s|g*√(n^2-1)/V|g m/s²,n G,V m/s|burun|
nmax|nmax|G|0.5*ρ*V^2*S*CLmax/W|ρ kg/m³,V m/s,S m²,CLmax,W N|kanat|
CLmax|CLmax||CL0+0.5*δf/40+0.3*δs/25-0.35*δsp/60|CL0,δf °,δs °,δsp °|kanat|
CD0|CD0||CD0t+0.028*(δf/40)^1.3+0.008*δs/25+0.055*δsp/60|CD0t,δf °,δs °,δsp °|kanat|
Tb|T|N·mm|Fw*0.25*MAC|Fw N,MAC mm|kok|seren rengi
tau|τ|MPa|T*(D/2)/J|T N·mm,D mm,J mm⁴|kok|seren rengi
J|J|mm⁴|2*I|I mm⁴|seren|seren rengi
svm|σvm|MPa|√(σ^2+3*τ^2)|σ MPa,τ MPa|kok|seren rengi
FoS|n_emn||σizin/σvm|σizin MPa,σvm MPa|kok|seren rengi
nlim|nlim|G|abs(n)*n_emn|n G,n_emn|seren|
del|δ|mm|k*F*(b/2)^3/(E*I)|k,F N,b mm,E MPa,I mm⁴|uc|kanat bükülmesi değişir
nr|nmax_motor|dev/s|0.85*Kv*V/60|Kv,V V|motor|
Tp|T|N|CT*ρ*n^2*D^4|CT,ρ kg/m³,n dev/s,D m|motor|
Pp|P|W|CP*ρ*n^3*D^5|CP,ρ kg/m³,n dev/s,D m|motor|
CT|CT||0.1*(0.6+0.8*p/D)*max(0; 1-J/J0)|p m,D m,J,J0|motor|
CP|CP||(0.018+0.05*p/D)*(1-0.45*min(1; J/J0))|p m,D m,J,J0|motor|
J0|J0||1.15*p/D|p m,D m|motor|
Jp|J||V/(n*D)|V m/s,n dev/s,D m|motor|
Ia|I|A|(P/η+Pav)/V|P W,η,Pav W,V V|motor|
tf|t|dk|0.8*mAh/1000/I*60|mAh,I A|govde|
Hm|H|N·m|Ch*q*Sf*cf|Ch,q Pa,Sf m²,cf m|aileron|
Ch|Ch||(0.0035*α+0.0075*δ)*(cf/c)/0.30|α °,δ °,cf m,c m|aileron|
ts|τ_servo|kgf·cm|2*H*10.197|H N·m|aileron|
tauf|τf||1.129*x^0.7567-0.0563*x^2|x|aileron|
Clda|Clδa|1/rad|0.9*(2*a*τf/(S*b))*Icy|a 1/rad,τf,S m²,b m,Icy m³|aileron|
Cmde|Cmδe|1/rad|-Vh*η*at*τf*so|Vh,η,at 1/rad,τf,so|kuyruk|
Cndr|Cnδr|1/rad|-0.95*av*τf*Vv*so|av 1/rad,τf,Vv,so|dikey|
CLa|CLα|1/rad|aw+at*0.9*(Sh/S)*(1-dε)|aw 1/rad,at 1/rad,Sh m²,S m²,dε|kanat|
Cm|Cm||Cmt-SM*CLα*(α-α0)+Cmδe*δe+Cmq*q*c/(2*V)|Cmt,SM,CLα 1/rad,α rad,α0 rad,Cmδe 1/rad,δe rad,Cmq,q rad/s,c m,V m/s|cg|
Cmq|Cmq||-(2*at*0.9*Vh*lh/c+0.5)|at 1/rad,Vh,lh m,c m|kuyruk|
Clp|Clp||-(aw/12)*(1+3*λ)/(1+λ)|aw 1/rad,λ|aileron|
CYb|CYβ||-(0.95*av*Sv/S+0.06)|av 1/rad,Sv m²,S m²|dikey|
Cnb|Cnβ||0.95*av*Vv+0.012|av 1/rad,Vv|dikey|
Cnr|Cnr||-(1.9*av*Vv*lv/b+0.012)|av 1/rad,Vv,lv m,b m|dikey|
Clb|Clβ||-(0.03+0.25*CL*tan(Λ))|CL,Λ rad|uc|
al0|α0|°|-100*m-0.12*δf|m,δf °|profil|
Cm0|Cm0||-2.35*m|m|profil|
CLs|CL||(1-σ)*CLα*(α-α0)+σ*1.15*sin(α)*cos(α)|σ,CLα 1/rad,α rad,α0 rad|kanat|
CDs|CD||(1-σ)*(CD0+CL^2/(π*e*AR))+σ*(CD0+1.15*sin(α)^2)|σ,CD0,CL,e,AR,α rad|kanat|
acc|dV/dt|m/s²|F/m+gz|F N,m kg,gz m/s²|cg|
pd|ṗ|rad/s²|(L+(Iy-Iz)*q*r)/Ix|L N·m,Ix kg·m²,Iy kg·m²,Iz kg·m²,q rad/s,r rad/s|cg|
qd|q̇|rad/s²|(M+(Iz-Ix)*r*p)/Iy|M N·m,Ix kg·m²,Iy kg·m²,Iz kg·m²,p rad/s,r rad/s|cg|
rd|ṙ|rad/s²|(N+(Ix-Iy)*p*q)/Iz|N N·m,Ix kg·m²,Iy kg·m²,Iz kg·m²,p rad/s,q rad/s|cg|
fd|φ̇|rad/s|p+(q*sin(φ)+r*cos(φ))*tan(θ)|p rad/s,q rad/s,r rad/s,φ rad,θ rad|cg|
thd|θ̇|rad/s|q*cos(φ)-r*sin(φ)|q rad/s,r rad/s,φ rad|cg|
psd|ψ̇|rad/s|(q*sin(φ)+r*cos(φ))/cos(θ)|q rad/s,r rad/s,φ rad,θ rad|cg|
alp|α|rad|atan2(w; u)|w m/s,u m/s|burun|
bet|β|rad|asin(v/V)|v m/s,V m/s|burun|
rhoh|ρ|kg/m³|1.225*(1-2.2558e-5*h)^4.2559|h m|burun|
hz|adım|Hz|240||cg|
Vef|Veff|m/s|√(V^2+(W*sin(ψ))^2)|V m/s,W m/s,ψ rad|burun|
dal|Δα|rad|atan2(abs(W*sin(ψ)); V)|W m/s,ψ rad,V m/s|burun|rüzgâr açıkken uçağın dönüşü
Fy|Fy|N|0.5*ρ*Veff^2*Syan*0.3|ρ kg/m³,Veff m/s,Syan m²|govde|
Syan|Syan|m²|0.11*L+Sv|L m,Sv m²|govde|
nh|n_hamle|G|1+ρ*Veff*U*S*CLα/(2*W)|ρ kg/m³,Veff m/s,U m/s,S m²,CLα 1/rad,W N|kanat|
CLw|CLα|1/rad|2*π*AR/(AR+2)|AR|kanat|
pay|pay||1-CL/CLmax|CL,CLmax|kanat|
kr|k||(Veff/V)^2*kp*(1+0.5*tr)*max(1; nh/max(1.01; abs(n)))|Veff m/s,V m/s,kp,tr,nh G,n G|kok|
Mr|M|N·m|k*Mk|k,Mk N·m|kok|
sr|σ|MPa|k*σmax|k,σmax MPa|kok|
Fk|F|N|0.22*abs(n)*m*g|n G,m kg,g m/s²|kuyruk|
Mb|M|N·mm|F/N*0.72*L|F N,N,L mm|kuyruk|
sb|σ|MPa|M*(D/2)/I|M N·mm,D mm,I mm⁴|kuyruk|
Pkr|Pkr|N|π^2*E*I/L^2|E MPa,I mm⁴,L mm|kuyruk|
Fc|Fk|N|4*π*(0.82*d)^2/4*τizin|d mm,τizin MPa|kok|
em|emniyet||Fk/(0.85*abs(n)*m*g)|Fk N,n G,m kg,g m/s²|kok|
Fb|F|N|M/(2*sb)|M N·mm,sb mm|kok|
sez|σez|MPa|F/(d*t)|F N,d mm,t mm|kok|`.split('\n').forEach(l=>{
  const [id,sym,unit,ex,vars,yer,etki]=l.split('|');
  const vv=vars?vars.split(',').map(v=>{const i=v.indexOf(' ');return i<0?[v,'']:[v.slice(0,i),v.slice(i+1)];}):[];
  DEFS[id]={id,sym,unit,ex,vars:vv,yer,etki};
});
const POS=new Set('S AR lam MAC cy Re a CL Vs CD I J FoS svm Tb CLmax CD0 crH btH crV btV SVt J0 nr hz rhoh ks la lc fr Vef CLw Syan'.split(' '));

/* ---------- 1) Güvenli ifade ayrıştırıcı (eval kullanılmaz) ---------- */
const FN={__proto__:null,sin:[Math.sin,1],cos:[Math.cos,1],tan:[Math.tan,1],asin:[Math.asin,1],acos:[Math.acos,1],atan:[Math.atan,1],atan2:[Math.atan2,2],
  sqrt:[Math.sqrt,1],abs:[Math.abs,1],exp:[Math.exp,1],ln:[Math.log,1],log10:[Math.log10,1],log:[Math.log10,1],min:[Math.min,0],max:[Math.max,0]};
const SUP={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9};
function tokens(src){
  const s=src.replace(/[−–—]/g,'-').replace(/[·×∙]/g,'*').replace(/÷/g,'/').replace(/\[/g,'(').replace(/\]/g,')').replace(/⅔/g,'(2/3)').replace(/\*\*/g,'^');
  const t=[],stack=[];let i=0;
  while(i<s.length){
    const c=s[i],r=s.slice(i);
    if(/\s/.test(c)){i++;continue;}
    let m=r.match(/^(\d+(?:\.\d+)?|\.\d+)/);
    if(m){
      let x=m[0],n=x.length;
      const inFn=stack.length&&stack[stack.length-1];          // çok değişkenli fonksiyonda virgül ayırıcıdır
      const dc=!inFn&&!x.includes('.')&&r.slice(n).match(/^,(\d+)/);  // ondalık virgül: 0,85
      if(dc){x+='.'+dc[1];n+=dc[0].length;}
      const e=r.slice(n).match(/^[eE][+-]?\d+/);if(e){x+=e[0];n+=e[0].length;}
      t.push({k:'n',v:+x});i+=n;continue;
    }
    if(SUP[c]!==undefined){let q='';while(SUP[s[i]]!==undefined)q+=SUP[s[i++]];t.push({k:'^'},{k:'n',v:+q});continue;}
    if(c==='π'){t.push({k:'n',v:Math.PI});i++;continue;}
    if(c==='√'){t.push({k:'√'});i++;continue;}
    m=r.match(/^(?!π)[\p{L}_](?:(?!π)[\p{L}\p{M}\p{Nd}_₀-₉])*/u);
    if(m){const w=m[0].normalize('NFC');t.push(w==='pi'?{k:'n',v:Math.PI}:{k:'w',v:w});i+=m[0].length;continue;}
    if('+-*/^(),;'.includes(c)){
      if(c==='('){const p=t[t.length-1];let d=0,j=i,sc=false;for(;j<s.length;j++){if(s[j]==='(')d++;else if(s[j]===')'){if(--d===0)break;}else if(s[j]===';'&&d===1)sc=true;}
        stack.push(!!(p&&p.k==='w'&&FN[p.v]&&FN[p.v][1]!==1&&!sc));   /* “;” kullanıldıysa virgül ondalıktır */}
      if(c===')')stack.pop();
      t.push({k:c===';'?',':c});i++;continue;
    }
    throw new Error('Tanınmayan karakter: “'+c+'”');
  }
  return t;
}
function compile(src,known){
  let s=String(src||'').trim();
  if(s.length>400)throw new Error('Formül çok uzun (en fazla 400 karakter)');
  if(s.includes('='))s=s.slice(s.lastIndexOf('=')+1).trim();   // “S = …” yazılırsa sağ taraf alınır
  if(!s)throw new Error('Formül boş');
  const t=tokens(s),used=new Set();let i=0;
  const pk=()=>t[i]&&t[i].k,need=k=>{if(pk()!==k)throw new Error(k===')'?'Parantez kapanmıyor':'“'+k+'” bekleniyordu');i++;};
  function sum(){let a=mul();while(pk()==='+'||pk()==='-'){const o=t[i++].k,l=a,r=mul();a=o==='+'?z=>l(z)+r(z):z=>l(z)-r(z);}return a;}
  function mul(){let a=neg();for(;;){const k=pk();
    if(k==='*'||k==='/'){i++;const l=a,r=neg();a=k==='*'?z=>l(z)*r(z):z=>l(z)/r(z);}
    else if(k==='n'||k==='w'||k==='('||k==='√'){const l=a,r=pow();a=z=>l(z)*r(z);}   // 2πAR, 2(1+λ)
    else return a;}}
  function neg(){if(pk()==='-'){i++;const r=neg();return z=>-r(z);}if(pk()==='+'){i++;return neg();}return pow();}
  function pow(){const a=atom();if(pk()==='^'){i++;const r=neg();return z=>Math.pow(a(z),r(z));}return a;}
  function atom(){
    const q=t[i++];if(!q)throw new Error('Formül yarım kalmış');
    if(q.k==='n'){const v=q.v;return()=>v;}
    if(q.k==='('){const a=sum();need(')');return a;}
    if(q.k==='√'){const a=atom();return z=>Math.sqrt(a(z));}
    if(q.k==='w'){
      const known_=known&&known.has(q.v);
      if(!known_&&FN[q.v]){
        if(pk()!=='(')throw new Error(q.v+' için parantez kullanın: '+q.v+'(…)');
        i++;const A=[sum()];while(pk()===','){i++;A.push(sum());}need(')');
        const [f,n]=FN[q.v];if(n&&A.length!==n)throw new Error(q.v+' '+n+' değer ister');
        return n===1?z=>f(A[0](z)):z=>f(...A.map(x=>x(z)));
      }
      if(known&&!known_)throw new Error('“'+q.v+'” bu formülde yok. Kullanılabilenler: '+[...known].join(', '));
      used.add(q.v);const w=q.v;return z=>z[w];
    }
    throw new Error('Beklenmeyen işaret: “'+q.k+'”');
  }
  const f=sum();if(i<t.length)throw new Error('Beklenmeyen işaret: “'+(t[i].v||t[i].k)+'”');
  f.used=used;return f;
}
const norm=x=>String(x).replace(/\s+/g,'');
const DF={},ALL={};
for(const id in DEFS){DEFS[id].known=new Set(DEFS[id].vars.map(v=>v[0].normalize('NFC')));DF[id]=compile(DEFS[id].ex,DEFS[id].known);ALL[id]=1;}

/* ---------- 2) Formül noktası ---------- */
const KEY='iha_formul_v1';
const K={O:null,U:Object.create(null)};K.O=K.U;               // O: hesapta sorulan formüller · U: kullanıcı formülleri
const EX=Object.create(null);                                  // kullanıcı ifadeleri (metin)
let rec=null,err={},ver=0;
function V(id,s,fb){
  let v=NaN;const u=K.U[id];
  if(u){v=u(s);if(!Number.isFinite(v)||(POS.has(id)&&v<=0)){err[id]=Number.isFinite(v)?'Sonuç sıfırdan büyük olmalı ('+fmt(v)+')':'Sonuç sayı değil (sıfıra bölme veya negatif kök)';v=NaN;}}
  if(v!==v)v=fb!==undefined?fb:DF[id](s);
  if(rec){rec.s[id]=s;rec.v[id]=v;}
  return v;
}
const has=ids=>ids.some(i=>K.U[i]);
const fmt=v=>{if(!Number.isFinite(v))return'–';const a=Math.abs(v);if(a===0)return'0';if(a>=1e6||a<1e-4)return v.toExponential(2);return String(+v.toPrecision(4));};

/* ---------- 3) Yalnız rehberde kullanılan formüller ---------- */
const gv={m:2,p:40,t:12,tt:9,d:150,n:2,th:20,k:2,U:7,sb:80,db:4,tl:2};   // rehberdeki girişler
const FOIL=['yt','yc1','yc2','xu','yu','xl','yl','th'],BODY=['rb','ro','rk','la','lc','ks'];
function foilAt(x,up,t,m,p){
  const yc=z=>z<p?V('yc1',{m,p,x:z}):V('yc2',{m,p,x:z}),h=1e-5,x0=Math.max(0,x-h),x1=Math.min(1,x+h);
  const dyc=(yc(x1)-yc(x0))/(x1-x0),yt=V('yt',{t,x}),y=yc(x),th=V('th',{dyc,x}),z={x,yt,yc:y,'θ':th};
  return up?[V('xu',z),V('yu',z)]:[V('xl',z),V('yl',z)];
}
function radius(L,D){
  const a=Math.min(L*.9,V('la',{L})),c=Math.min(L-a,V('lc',{L})),n=gv.n,th=gv.th*Math.PI/180;
  return x=>Math.min(3*D,Math.max(0,x<a?V('rb',{D,x,a,n,L}):x>L-c?V('rk',{D,s:Math.min(c,x-(L-c)),c,'θ':th,L}):V('ro',{D,x,L})));
}
function guide(P,c){
  const pi=Math.PI,rho=1.225,W=c.m*9.81,a=window.IHA_CORE.liftSlope(c.AR,+P.sw||0),mac=c.mac/1000,n=c.gLoad;
  V('VA',{Vs:c.vs,n});
  const mu=V('mu',{W,S:c.S,'ρ':rho,MAC:mac,a,g:9.81}),Kg=V('Kg',{'μ':mu});V('ng',{Kg,'ρ':rho,V:+P.V,U:gv.U,a,S:c.S,W});
  V('rLE',{t:gv.t/100});foilAt(.3,false,gv.t/100,gv.m/100,gv.p/100);foilAt(.5,true,gv.t/100,gv.m/100,gv.p/100);V('yc1',{m:gv.m/100,p:gv.p/100,x:.3});
  const L=+P.L,D=gv.d,r=radius(L,D);r(L*.5);r(L*.85);r(L*.12);V('ks',{'ψ':pi/4,A:D/2,B:D/2,k:gv.k});
  const f=V('fr',{L,D}),Cf=V('Cf',{Re:rho*P.V*(L/1000)/1.81e-5}),FF=V('FF',{f});
  let wet=0;for(let i=0;i<40;i++)wet+=2*pi*r((i+.5)/40*L)*L/40;V('CDb',{Cf,FF,Q:1,Swet:wet/1e6,S:c.S});
  if(c.Sh){
    for(const [q,s,ar] of [['H',c.Sh,4],['V',c.Sv,1.5]]){const bt=V('bt'+q,{AR:ar,S:s});V('cr'+q,{S:s,bt,'λ':.6});}
    V('SVt',{Sh:c.Sh,Sv:c.Sv});V('Gam',{Sh:c.Sh,Sv:c.Sv});
  }
  const F=V('Fb',{M:c.MrootNm*1000,sb:gv.sb});V('sez',{F,d:gv.db,t:gv.tl});
}

/* ---------- 4) İzleme: değişken değerleri + sonuçlar ---------- */
const cache={};
function trace(P,C,user){
  const key=(user?ver:'0')+JSON.stringify([P,C,gv,window.RUZGAR]),slot=user?'u':'d';
  if(cache[slot]&&cache[slot].key===key)return cache[slot].r;
  const sO=K.O,sU=K.U,sr=rec,r={s:{},v:{},c:null,ok:true};rec=r;
  try{K.O=ALL;if(!user)K.U=Object.create(null);r.c=window.IHA_CORE.traceRun(P,C);}catch(e){r.ok=false;r.msg=String(e&&e.message||e);}
  finally{K.O=sO;K.U=sU;rec=sr;}
  cache[slot]={key,r};return r;
}
const both=(P,C)=>({a:trace(P,C,false),b:trace(P,C,true)});

/* ---------- 5) Uçağın görünümüne giden sonuçlar ---------- */
const view={
  chord(P,eta){                                // mm; yalnız c(y) değiştirildiyse
    if(!K.U.cy)return null;
    const b=+P.b,cr=+P.cr,ct=+P.ct;return Math.min(4*b,V('cy',{cr,ct,y:Math.min(1,Math.abs(eta))*b/2,b}));
  },
  hasFoil:()=>has(FOIL),
  af(P){const A=window.IHA_CORE.tables.AF[P.af]||window.IHA_CORE.tables.AF.naca2412;return{t:+P.tc||A[2],m:Number.isFinite(+P.camber)?+P.camber:A[3],p:.4};},
  foil:(x,up,t,m,p)=>foilAt(Math.min(1,Math.max(0,x)),up,t,m,p==null?.4:p),
  body(L,D,asp){                               // gövde halkaları [x, y, z] mm
    if(!has(BODY))return null;
    const r=radius(L,D),R=[];
    for(let i=0;i<=48;i++){const x=L*(1-Math.cos(Math.PI*i/48))/2,A=Math.max(.5,r(x)),B=A*(asp||1),q=[];
      for(let j=0;j<=24;j++){const s=j/24*2*Math.PI,u=K.U.ks?Math.min(3*D,V('ks',{'ψ':s,A,B,k:gv.k})):null;
        const e=2/gv.k,cs=Math.cos(s),sn=Math.sin(s);
        q.push(u!=null?[x,u*cs,u*sn]:gv.k===2?[x,A*cs,B*sn]:[x,A*Math.sign(cs)*Math.abs(cs)**e,B*Math.sign(sn)*Math.abs(sn)**e]);}
      R.push(q);}
    return R;
  },
  tail(P,C){                                   // kuyruk ölçek çarpanları
    const I={kbh:1,kch:1,kbv:1,dG:0};if(!Object.keys(K.U).length)return I;
    const {a,b}=both(P,C),q=id=>a.v[id]>0&&b.v[id]>0?b.v[id]/a.v[id]:1,cl=x=>Math.min(4,Math.max(.2,x));
    if(P.tail==='vtail'||P.tail==='ivtail'){const k=cl(Math.sqrt(q('SVt')));I.kbh=I.kch=I.kbv=k;I.dG=((b.v.Gam||0)-(a.v.Gam||0))*Math.PI/180;}
    else{I.kbh=cl(q('btH'));I.kch=cl(q('crH'));I.kbv=cl(q('btV')*q('crV')/I.kch);}
    return I;
  },
  defl(P,C){                                   // görsel uç sehimi (mm, ×2.6); yalnız formüller sehimi değiştirdiyse
    if(!Object.keys(K.U).length)return 0;
    const {a,b}=both(P,C);if(!b.c||Math.abs(b.v.del-a.v.del)<1e-6*Math.abs(a.v.del||1))return 0;
    const h=P.b/2*.45;return Math.max(-h,Math.min(h,b.c.signedDeflMm*2.6));
  },
  stress(P,C){                                 // σ/σizin; yalnız formüller gerilmeyi değiştirdiyse
    if(!Object.keys(K.U).length)return null;
    const {a,b}=both(P,C);return b.v.FoS>0&&Math.abs(b.v.FoS-a.v.FoS)>1e-9?1/b.v.FoS:null;
  },
  bend(THREE,objs,hb,k){                       // y yukarı, z açıklık: parçaları sehim eğrisiyle büker
    const v=new THREE.Vector3(),inv=new THREE.Matrix4();
    objs.forEach(o=>{if(!o.geometry||!o.geometry.attributes.position)return;o.updateMatrix();inv.copy(o.matrix).invert();
      const q=o.geometry.attributes.position;
      for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(o.matrix);const e=Math.min(1,Math.abs(v.z)/hb);v.y+=k*e*e*(1.5-.5*e);v.applyMatrix4(inv);q.setXYZ(i,v.x,v.y,v.z);}
      q.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();});
  }
};
const SUM=['S','MAC','CLmax','Vs','CD','Sh','Sv','xcg','xnp','SM','Mk','FoS','del','R'];   // başka formülden etkilenince de gösterilenler
let focus=null;
function marks(P,C){                           // uçak üzerindeki etiketler ve yardımcı çizgiler (mm; x geriye, y sağa, z yukarı)
  const ids=Object.keys(K.U);if(!ids.length&&!focus)return null;
  const {a,b}=both(P,C),c=b.c;if(!c)return null;
  const hb=P.b/2,tan=Math.tan((+P.sw||0)*Math.PI/180),mot=(C||[]).find(x=>/motor/i.test(x.nm||'')),w=(e,f)=>P.xw+tan*hb*Math.abs(e)+(P.cr+(P.ct-P.cr)*Math.abs(e))*f;
  const A={kok:[w(0,.3),0,30,210],kanat:[w(.45,.5),.45*hb,25,150],uc:[w(1,.5),hb,25,110],mac:[c.xle+c.mac*.5,-b.v.ym,25,150],veter:[w(.75,.5),.75*hb,25,190],profil:[w(-.8,.3),-.8*hb,25,110],
    burun:[0,0,20,130],govde:[P.L*.3,0,-40,-150],kuyruk:[P.L-40,P.tail==='none'?0:120,20,120],dikey:[P.L-20,-90,60,170],motor:[mot?+mot.x:P.L,0,-20,-170],cg:[c.xCG,0,20,320],np:[c.xnp,0,20,420],
    seren:[w(-.35,.3),-.35*hb,20,170],aileron:[w(.78,.9),.78*hb,10,-110]};
  const by={},add=(id,hot,mute)=>{const d=DEFS[id],v0=a.v[id],v1=b.v[id];if(v1===undefined)return;
    const u=d.unit?' '+d.unit:'',ch=Math.abs(v1-v0)>1e-9*Math.max(1e-12,Math.abs(v0));
    (by[d.yer]=by[d.yer]||[]).push({t:d.sym+' = '+(ch?fmt(v0)+' → ':'')+fmt(v1)+u,hot,mute});};
  if(focus)add(focus,true,false);
  ids.forEach(i=>{if(i!==focus)add(i,false,false);});
  if(ids.length)SUM.forEach(i=>{if(!K.U[i]&&i!==focus&&a.v[i]!==undefined&&Math.abs(b.v[i]-a.v[i])>1e-3*Math.abs(a.v[i]))add(i,false,true);});
  const tags=Object.entries(by).map(([k,l])=>{const q=A[k]||A.kok;return{p:q.slice(0,3),up:q[3],lines:l.length>4?l.slice(0,3).concat({t:'+'+(l.length-3)+' formül daha',mute:true}):l};});
  const m2=c.mac/2,lines=[];
  for(const s of [-1,1])lines.push({a:[c.xle,s*b.v.ym,30],b:[c.xle+c.mac,s*b.v.ym,30],col:'#e879f9'});           // MAC
  lines.push({a:[c.xnp,-70,30],b:[c.xnp,70,30],col:'#facc15'},{a:[c.xCG,-45,34],b:[c.xCG,45,34],col:c.sm>=.05?'#22c55e':'#f87171'}); // NN, CG
  const gk=P.model==='goksel'&&Object.assign({panel:500,ang:36.8},P.gk),kt=view.tail(P,C),top=P.tail==='none'?60:gk&&gk.tailType!=='hboom'?40+gk.panel*kt.kbv*Math.sin(gk.ang*Math.PI/180+kt.dG):40+(+P.bv||150)*kt.kbv;
  const zb=defl0=>40+Math.max(0,defl0),df=b.v.del&&K.U.del?c.signedDeflMm*2.6:0;
  return{tags,lines,box:[[0,0,60],[0,0,-70],[P.L-150,0,top],[P.L,0,top],[P.L,0,-60],[w(1,0),hb,zb(df)],[w(1,1),-hb,zb(df)],[w(1,1),hb,-20],[w(1,0),-hb,-20]]};
}
function reframe(cam,target,aspect,st){        // dar pencerede uçak kadraja sığsın; panel kapanınca eski uzaklığa döner
  const k=st.on?Math.max(1,1.2/aspect):1;cam.position.sub(target).multiplyScalar(k/(st.k||1)).add(target);st.k=k;
}
/* Etiketleri uçağın üstüne ve altına satır satır dizer, her birini kendi noktasına çizgiyle bağlar. proj: mm → {x,y} piksel */
function drawTags(ctx,m,proj,W,H,pad){
  const q=m.box.map(proj).filter(Boolean);if(!q.length)return;
  const lh=16,F1='600 12px Arial, sans-serif',yt=Math.min(...q.map(p=>p.y)),yb=Math.max(...q.map(p=>p.y));
  ctx.save();ctx.font=F1;ctx.textBaseline='alphabetic';
  const small=H<420,all=small?m.tags.map(t=>({p:t.p,up:t.up,lines:t.lines.filter(l=>!l.mute)})).filter(t=>t.lines.length):m.tags;   // kısa ekranda yalnız değiştirilen formüller
  const T=(all.length?all:m.tags).map(t=>({t,a:proj(t.p),w:Math.min(W-12,Math.max(...t.lines.map(l=>ctx.measureText(l.t).width))+14),h:t.lines.length*lh+8})).filter(t=>t.a).sort((x,y)=>x.a.x-y.a.x);
  const put=(L,up)=>{
    if(!L.length)return;
    const n=Math.min(L.length,Math.max(1,Math.ceil(L.reduce((s,t)=>s+t.w+10,0)/(W-12)))),R=Array.from({length:n},()=>[]);L.forEach((t,i)=>R[i%n].push(t));
    const hs=R.map(r=>Math.max(...r.map(t=>t.h))+8),tot=hs.reduce((s,h)=>s+h,0);
    let y=up?Math.max(pad+tot,Math.min(H-10,yt-22)):Math.min(H-tot-6,Math.max(pad,yb+22));
    R.forEach((r,i)=>{
      let x=6;r.forEach(t=>{t.x=Math.max(x,t.a.x-t.w/2);x=t.x+t.w+8;});
      let e=W-6;for(let j=r.length-1;j>=0;j--){const t=r[j];t.x=Math.max(6,Math.min(t.x,e-t.w));e=t.x-8;}
      r.forEach(t=>{t.y=up?y-t.h:y;t.up=up;});y+=up?-hs[i]:hs[i];
    });
  };
  put(T.filter(t=>t.t.up>0),true);put(T.filter(t=>t.t.up<=0),false);
  T.forEach(t=>{const x=Math.max(t.x+6,Math.min(t.x+t.w-6,t.a.x)),c=t.t.lines.some(l=>l.hot)?'#fbbf24':'#38bdf8';
    ctx.strokeStyle=c;ctx.globalAlpha=.75;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,t.up?t.y+t.h:t.y);ctx.lineTo(t.a.x,t.a.y);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(t.a.x,t.a.y,3,0,7);ctx.fill();});
  T.forEach(t=>{ctx.fillStyle='rgba(7,13,25,.94)';ctx.fillRect(t.x,t.y,t.w,t.h);ctx.strokeStyle=t.t.lines.some(l=>l.hot)?'#fbbf24':'#38bdf8';ctx.lineWidth=1;ctx.strokeRect(t.x+.5,t.y+.5,t.w-1,t.h-1);
    t.t.lines.forEach((l,i)=>{ctx.fillStyle=l.hot?'#fde68a':l.mute?'#a5b4c8':'#fff';ctx.fillText(l.t,t.x+7,t.y+16+i*lh);});});
  ctx.restore();
}
/* three.js sekmeleri: çizgiler sahneye, etiketler tuvalin üstündeki 2B katmana */
function paint3D(THREE,group,P,C,map){
  const m=marks(P,C);if(!m)return null;
  m.lines.forEach(l=>{const g=new THREE.Line(new THREE.BufferGeometry().setFromPoints([l.a,l.b].map(q=>new THREE.Vector3(...map(q)))),new THREE.LineBasicMaterial({color:l.col,depthTest:false,transparent:true,fog:false}));g.renderOrder=20;group.add(g);});
  m.map=map;return m;
}
function hud(THREE,box,cam,m){                 // her karede çağrılır
  let cv=box.querySelector('.fx-hud');if(!m){if(cv)cv.hidden=true;return;}
  if(!cv){cv=box.ownerDocument.createElement('canvas');cv.className='fx-hud';box.appendChild(cv);}
  const W=box.clientWidth,H=box.clientHeight,r=Math.min(2,box.ownerDocument.defaultView.devicePixelRatio||1);if(!W||!H)return;
  cv.hidden=false;cv.style.cssText='position:absolute;left:0;top:0;width:'+W+'px;height:'+H+'px;pointer-events:none;z-index:4';
  if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r);}
  const x=cv.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
  drawTags(x,m,q=>{const v=new THREE.Vector3(...m.map(q)).project(cam);return v.z>1?null:{x:(v.x+1)/2*W,y:(1-v.y)/2*H};},W,H,52);
}

/* ---------- 6) Uygula / sıfırla / sakla ---------- */
const cur=()=>window.PAYLAS&&window.PAYLAS.P?{P:window.PAYLAS.P,C:window.PAYLAS.C||[]}:null;
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(EX));}catch(e){}};
const OK=['S','MAC','Vs','CL','CD','xcg','SM','svm','FoS'];
function check(id){                            // formülün sonuçları geçerli mi
  err={};ver++;const q=cur();if(!q)return null;
  const r=trace(q.P,q.C,true);
  if(err[id])return err[id];
  if(!r.ok)return'Hesap bu formülle tamamlanamadı';
  if(id==='cy')for(let e=0;e<=1;e+=.05){view.chord(q.P,e);if(err.cy)return'Kanadın her noktasında veter sıfırdan büyük olmalı';}
  if(BODY.includes(id))view.body(+q.P.L,+q.P.fw||140,1);
  if(FOIL.includes(id))for(let x=0;x<=1;x+=.05)for(const u of [true,false]){const w=view.foil(x,u,.12,.02,.4);if(Math.abs(w[0])>3||Math.abs(w[1])>1.5)return'Profil koordinatı veterin dışına taşıyor';}
  if(err[id])return err[id];
  const bad=OK.find(k=>r.v[k]!==undefined&&!Number.isFinite(r.v[k]));
  return bad?DEFS[bad].sym+' hesabı bu formülle geçersiz oluyor':null;
}
function put(id,src){
  const f=compile(src,DEFS[id].known),oU=K.U[id],oE=EX[id];
  if(norm(src).replace(/^[^=]*=/,'')===norm(DEFS[id].ex)){delete K.U[id];delete EX[id];ver++;return;}
  K.U[id]=f;EX[id]=String(src).trim();
  const e=check(id);
  if(e){if(oU){K.U[id]=oU;EX[id]=oE;}else{delete K.U[id];delete EX[id];}err={};ver++;throw new Error(e);}
}
function changed(){
  ver++;store();
  const q=cur();if(q)window.IHA_CORE.update(q.P,q.C);
  redraw(false);refresh();
}
function redraw(light){
  for(const k of ['v2','gemini','render']){const fr=document.getElementById('frame-'+k),w=fr&&fr.contentWindow;
    try{if(w&&typeof w.__fxRedraw==='function')w.__fxRedraw(light);}catch(e){console.warn('Formül görünümü yenilenemedi:',k,e);}}
}
const F=window.IHA_F={DEFS,K,V,EX,gv,compile,fmt,has,trace,guide,foilAt,radius,view,marks,drawTags,paint3D,hud,reframe,refresh:()=>refresh(),redraw,changed,
  set(id,src){put(id,src);changed();},
  reset(id){delete K.U[id];delete EX[id];changed();},
  resetAll(){for(const k in EX){delete K.U[k];delete EX[k];}changed();},
  load(o){const bad=[];for(const id in o||{}){if(!DEFS[id])continue;try{put(id,o[id]);}catch(e){bad.push(DEFS[id].sym+': '+e.message);}}changed();return bad;},
  focus(id){if(focus===id)return;focus=id;redraw(true);},
  count:()=>Object.keys(EX).length,mount,tex,onrefresh:null,docked:false};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const id in o)if(DEFS[id])try{K.U[id]=compile(o[id],DEFS[id].known);EX[id]=o[id];}catch(e){}}catch(e){}

/* ---------- 7) Formül giriş paneli (rehber ve KTR denklemleri ortak) ---------- */
const CSS=`.fxe{border:1px solid var(--ln,#2b3d59);border-radius:8px;padding:8px 10px;margin:0 0 8px;background:var(--sf2,#0c1728);color:var(--ink,#e8eef8);font:13px/1.45 Arial,sans-serif}
.fxe.on{border-color:#38bdf8;box-shadow:inset 3px 0 0 #38bdf8}
.fxr{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fxr b{font:600 13px 'JetBrains Mono',Consolas,monospace;white-space:nowrap}
.fxe .fxr input{flex:1 1 150px;min-width:0;width:auto;font:16px 'JetBrains Mono',Consolas,monospace;padding:7px 8px;border:1px solid var(--ln,#3a506f);border-radius:6px;background:var(--bg,#08111f);color:inherit}
@media(min-width:761px){.fxe .fxr input{font-size:13px}}
.fxe button{font:600 12px Arial,sans-serif;border:1px solid var(--ln,#3a506f);border-radius:6px;background:transparent;color:inherit;padding:7px 10px;cursor:pointer;min-height:32px}
.fxe .fxa{background:#1769aa;border-color:#38bdf8;color:#fff}.fxe button:disabled{opacity:.4;cursor:default}
.fxe button:focus-visible,.fxe input:focus-visible{outline:2px solid #38bdf8;outline-offset:1px}
.fxv{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.fxe .fxv button{font:12px 'JetBrains Mono',Consolas,monospace;padding:3px 7px;min-height:26px;color:var(--mu,#9eb0c8)}
.fxo{margin-top:6px}.fxo small{color:var(--mu,#9eb0c8);display:block}.fxo.er{color:var(--bd,#fca5a5);font-weight:600}
.fxg{display:grid;gap:8px;margin:6px 0 14px}.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.25;margin:0 2px}.fr>span:first-child{border-bottom:1px solid currentColor;padding:0 3px}.sq{border-top:1px solid currentColor;padding:0 2px}`;
const H=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let live=[];
function editor(doc,id){
  const d=DEFS[id],el=doc.createElement('div');el.className='fxe';el.dataset.fxId=id;
  el.innerHTML=`<div class="fxr"><b>${H(d.sym)} =</b><input type="text" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${H(d.sym)} için yeni formül"><button type="button" class="fxa">Uygula</button><button type="button" class="fxs">Sıfırla</button></div><div class="fxv"></div><div class="fxo" aria-live="polite"></div>`;
  const inp=el.querySelector('input'),ap=el.querySelector('.fxa'),rs=el.querySelector('.fxs'),box=el.querySelector('.fxv'),out=el.querySelector('.fxo');
  const text=()=>EX[id]||d.ex,u=d.unit?' '+d.unit:'';
  const say=(h,e)=>{out.className='fxo'+(e?' er':'');out.innerHTML=h;};
  function show(){
    const q=cur();el.classList.toggle('on',!!EX[id]);rs.disabled=!EX[id]&&norm(inp.value)===norm(d.ex);
    if(!q){say('Tasarım verisi bekleniyor.');return;}
    const {a,b}=both(q.P,q.C),s=b.s[id],v0=a.v[id],v1=b.v[id],dirty=norm(inp.value)!==norm(text());ap.disabled=!dirty;
    const vals=s?d.vars.map(([n,un])=>[n,un,s[n.normalize('NFC')]]):d.vars.map(([n,un])=>[n,un]);
    const sig=JSON.stringify(vals);if(box.dataset.s!==sig){box.dataset.s=sig;box.innerHTML=vals.map(([n,un,v])=>`<button type="button" data-n="${H(n)}" title="Formüle ekle">${H(n)}${v===undefined?'':' = '+fmt(v)}${un?' '+H(un):''}</button>`).join('');}
    const where='<small>Uçakta: '+H(d.etki||'değer etiketi')+'</small>';
    if(!s){say('Bu tasarımda kullanılmıyor.'+where);return;}
    if(dirty){try{const v=compile(inp.value,d.known)(s);if(!Number.isFinite(v))say('Bu değerlerle sonuç sayı değil.',true);else say(`Önizleme: <b>${fmt(v)}${H(u)}</b> (şu an ${fmt(v1)}${H(u)})<small>Hesaba ve uçağa işlemek için Uygula’ya basın.</small>`);}catch(e){say(H(e.message),true);}return;}
    const ch=Math.abs(v1-v0)>1e-9*Math.max(1e-12,Math.abs(v0)),pc=v0?(v1/v0-1)*100:NaN;
    say((err[id]?H(err[id])+'. Varsayılan formül kullanılıyor. ':'')+(ch?`${fmt(v0)} → <b>${fmt(v1)}${H(u)}</b>${Number.isFinite(pc)?` (${pc>0?'+':''}${pc.toFixed(1)} %)`:''}`:`Sonuç: <b>${fmt(v1)}${H(u)}</b>`)+where+(id==='S'&&K.U.cy?`<small>c(y) formülünden gelen alan: ${fmt(s.Sc)} m². Kullanmak için S = Sc yazın.</small>`:''),!!err[id]);
  }
  const apply=()=>{try{F.set(id,inp.value);inp.value=text();show();}catch(e){say(H(e.message),true);}};
  inp.value=text();inp.oninput=show;inp.onfocus=()=>F.focus(id);
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!ap.disabled)apply();}};
  ap.onclick=apply;rs.onclick=()=>{inp.value=d.ex;if(EX[id])F.reset(id);show();};
  box.onclick=e=>{const n=e.target.dataset&&e.target.dataset.n;if(!n)return;const p=inp.selectionStart==null?inp.value.length:inp.selectionStart;inp.setRangeText(n,p,inp.selectionEnd==null?p:inp.selectionEnd,'end');inp.focus();show();};
  live.push({el,inp,show,sync(){if(doc.activeElement!==inp||norm(inp.value)===norm(text()))inp.value=text();show();}});
  show();return el;
}
function mount(doc,root){
  if(!doc.getElementById('fx-css')){const s=doc.createElement('style');s.id='fx-css';s.textContent=CSS;doc.head.appendChild(s);}
  (root||doc).querySelectorAll('[data-fx]').forEach(n=>{if(n.dataset.done)return;n.dataset.done=1;n.classList.add('fxg');n.dataset.fx.split(' ').forEach(id=>DEFS[id]&&n.appendChild(editor(doc,id)));});
}
function refresh(){live=live.filter(x=>x.el.isConnected);live.forEach(x=>{try{x.sync();}catch(e){}});if(F.onrefresh)F.onrefresh();}

/* ---------- 8) $…$ denklemlerini okunur yazıya çevirir (kütüphanesiz, kısa LaTeX alt kümesi) ---------- */
function tex(root){
  const G={lambda:'λ',pi:'π',sigma:'σ',tau:'τ',delta:'δ',omega:'ω',phi:'φ',alpha:'α',rho:'ρ',theta:'θ',Delta:'Δ',cdot:'·',approx:'≈',max:'max',sin:'sin ',cos:'cos ',arctan:'arctan',arccos:'arccos',left:'',right:'',ge:'≥',le:'≤',geq:'≥',leq:'≤',times:'×',quad:' ',Lambda:'Λ',beta:'β',mu:'μ',tan:'tan ',propto:'∝',to:'→',infty:'∞'};
  const conv=s=>{let i=0;
    const grp=()=>{if(s[i]==='{'){i++;const r=run('}');i++;return r;}if(s[i]==='\\')return cmd();return H(s[i++]||'');};
    const cmd=()=>{i++;const m=s.slice(i).match(/^[a-zA-Z]+/);if(!m){const c=s[i++];return c===','||c===';'||c===' '?' ':c==='!'?'':H(c);}
      i+=m[0].length;const w=m[0],sp=s[i]===' '?' ':'';while(s[i]===' ')i++;
      if(w==='frac'||w==='dfrac'||w==='tfrac'){const a=grp(),b=grp();return`<span class="fr"><span>${a}</span><span>${b}</span></span>`;}
      if(w==='sqrt')return`√<span class="sq">${grp()}</span>`;if(w==='text'||w==='mathrm'||w==='mathbf')return grp();
      return (G[w]!==undefined?G[w]:w)+(/^[=≈]/.test(s[i]||'')?sp:'');};
    const run=end=>{let o='';while(i<s.length&&s[i]!==end){const c=s[i];if(c==='\\')o+=cmd();else if(c==='_'||c==='^'){i++;o+=(c==='_'?'<sub>':'<sup>')+grp()+(c==='_'?'</sub>':'</sup>');}else if(c==='{')o+=grp();else{o+=H(c);i++;}}return o.replace(/--/g,'–');};
    return run('');};
  const w=root.ownerDocument.createTreeWalker(root,4),L=[];while(w.nextNode()){const n=w.currentNode;if(/\$[^$]+\$/.test(n.data)&&!n.parentNode.closest('script,style,pre,code,textarea'))L.push(n);}
  L.forEach(n=>{const s=root.ownerDocument.createElement('span');s.innerHTML=H(n.data).replace(/\$([^$]+)\$/g,(m,x)=>'<span style="font-family:Cambria,Georgia,serif">'+conv(x.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>'))+'</span>');n.replaceWith(s);});
}
})();
