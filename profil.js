(function(){
const PI=Math.PI,$=id=>document.getElementById(id),f=(v,d=3)=>isFinite(v)?(+v).toFixed(d):'—';
const o=document.createElement('div');o.id='pf';o.hidden=true;
o.style.cssText='position:fixed;inset:0;z-index:150;background:#08111f;overflow:auto;padding:14px;font:14px/1.6 Arial';
document.body.appendChild(o);
/* NACA 4 hane: m kamburluk, p yeri, t kalınlık (veterde oran); kapalı firar kenarı */
function naca(m,p,t){const u=[],l=[];for(let i=0;i<=60;i++){const x=(1-Math.cos(PI*i/60))/2,
 yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4);
 let yc=0,d=0;if(m){const k=x<p?m/p**2:m/(1-p)**2;yc=k*((x<p?0:1-2*p)+2*p*x-x*x);d=2*k*(p-x);}
 const a=Math.atan(d);u.push([x-yt*Math.sin(a),yc+yt*Math.cos(a)]);l.push([x+yt*Math.sin(a),yc-yt*Math.cos(a)]);}
 return u.reverse().concat(l.slice(1));}
/* Myring gövde: a burun, b orta, c kuyruk boyu, d çap, n burun üssü, th kuyruk açısı */
function myring(L,d,n,th){const a=.25*L,c=.4*L,b=L-a-c,T=Math.tan(th*PI/180),pts=[];
 for(let i=0;i<=80;i++){const x=L*i/80;let r=d/2;
 if(x<a)r=d/2*Math.pow(Math.max(0,1-((x-a)/a)**2),1/n);
 else if(x>a+b){const s=x-a-b;r=d/2-(3*d/(2*c*c)-T/c)*s*s+(d/c**3-T/(c*c))*s**3;}
 pts.push([x,Math.max(0,r)]);}return pts;}
function save(name,pts){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([name+'\n'+pts.map(q=>q[0].toFixed(5)+' '+q[1].toFixed(5)).join('\n')]));a.download=name+'.dat';a.click();}
const svg=(pts,w,h,y0)=>`<svg viewBox="0 ${y0} ${w} ${h}" style="width:100%;max-height:150px"><polyline fill="none" stroke="#38bdf8" stroke-width="${w/500}" points="${pts.map(q=>q[0]+','+(-q[1])).join(' ')}"/></svg>`;
const N_={'Alan':'Kanadın taşıma üreten büyüklüğü','Açıklık oranı':'Büyüdükçe indüklenmiş sürükleme azalır, yapı zorlanır','Sivrilme':'Uç veterin kök vetere oranı','Ort. aerodinamik veter':'Kanadı temsil eden veter; marj ve momentler buna göre','MAC konumu':'Temsili veterin gövde ortasından uzaklığı','Yerel veter':'Her nervürün boyunu verir','Reynolds':'Profil verisinin hangi akış koşulunda okunacağı','Taşıma eğimi (sıkıştırılamaz)':'Hücum açısı artınca taşımanın ne kadar arttığı','Gereken CL (düz uçuş)':'Bu hızda ağırlığı taşımak için gereken katsayı','Stall hızı':'Bunun altında kanat ağırlığı taşıyamaz','Sürükleme':'Motorun yenmesi gereken direnç katsayısı','Kalınlık':'Profilin kalınlık dağılımı','Kamber, x<p':'Orta çizginin ön bölümü','Kamber, x≥p':'Orta çizginin arka bölümü','Üst yüzey':'Üst koordinatları üretir','Alt yüzey':'Alt koordinatları üretir','Eğim':'Kalınlığı orta çizgiye dik eklemek için','Hücum kenarı yarıçapı':'Burnun küt ya da keskin olması; stall davranışını etkiler','Dönüş yük katsayısı':'Yatışlı dönüşte ağırlığın kaç katı yük bindiği','Manevra hızı':'Üstünde sert kumanda yapıyı aşırı yükleyebilir','Rüzgâr hamlesi':'Ani dikey rüzgârın yarattığı yük','Hamle katsayısı':'Uçağın hamleye yumuşak tepkisini hesaba katar','Kök momenti (yarım kanat)':'Serenin kökte taşıdığı eğilme; boyutlandırmanın temeli','Eğilme gerilmesi':'Malzeme dayanımıyla karşılaştırılan değer','Burun, 0≤x<a':'Gövde burnunun şekli','Orta':'Aviyonik ve bataryanın yerleştiği sabit kesit','Kuyruk, s = x−a−b':'Akış ayrılmadan daralan arka bölüm','Süper elips kesit':'Enine kesitin yuvarlak ile kutu arası şekli','Narinlik':'Boy/çap; sürükleme ile iç hacim dengesi','Sürtünme (türbülanslı)':'Yüzey sürtünmesi katsayısı','Biçim çarpanı':'Gövde kalınlığının ek sürüklemesi','Gövde sürüklemesi':'Gövdenin toplam sürüklemeye katkısı','Yatay alan':'Yunuslama kararlılığı için kuyruk büyüklüğü','Dikey alan':'Sapma kararlılığı için kuyruk büyüklüğü','Yatay ölçü (AR 4, λ 0.6)':'Yatay kuyruğun çizim ölçüleri','Dikey ölçü (AR 1.5, λ 0.6)':'Dikey kuyruğun çizim ölçüleri','V kuyruk (yaklaşık)':'İki kuyruğun görevini yapan alan ve açı','Downwash (yaklaşık)':'Kanat akışının kuyruk etkinliğini azaltması','Nötr nokta':'Ağırlık merkezinin gerisine geçmemesi gereken nokta','Statik marj':'Pozitifse uçak bozuntudan sonra toparlamaya meyleder','Yapı kütlesi':'Kabuk ve serenin tahmini ağırlığı','Ağırlık merkezi':'Batarya ve parçaların yerleşimini denetler','Kanat yükü, itki/ağırlık':'Stall ve tırmanma karakterini gösterir','L/D, sürükleme':'Verim ve gereken itki','Dönüş':'Dönüş yarıçapı, hızı ve aerodinamik yük sınırı','Yüksek taşıma':'Flap, slat, spoiler açıkken azami taşıma','Ek sürükleme':'Bu yüzeylerin eklediği direnç','Burulma':'Kanadın sereni burmasından doğan gerilme','Bileşik gerilme':'Eğilme ve burulmayı birleştirip emniyeti verir','g sınırı':'Hesaba göre taşınabilecek azami yük katsayısı','Uç sehimi':'Yük altında kanat ucunun yer değiştirmesi','Devir sınırı':'Motor ve ESC’nin erişebileceği devir','İtki, şaft gücü':'Pervanenin ürettiği itki ve çektiği güç','Katsayılar (yaklaşık model)':'Ölçüm yokken pervane tahmini','Akım, süre':'Seyir akımı ve uçuş süresi','Menteşe momenti':'Havanın kontrol yüzeyine uyguladığı direnç','Servo torku':'Seçilecek servonun asgari gücü (×2 emniyetli)','Flap etkinliği':'Yüzey sapmasının ne kadar etki yarattığı','Aileron gücü':'Yatış kumandasının kuvveti','Dümen gücü':'Elevatör ve rudder kumanda kuvveti','Toplam taşıma eğimi':'Kanat ve kuyruğun birlikte tepkisi','Yunuslama':'Burnun yukarı aşağı momenti','Sönüm':'Salınımların ne kadar hızlı söndüğü','Yanal':'Sapma ve yatış davranışı','Sıfır taşıma':'Taşımanın sıfır olduğu açı ve profil momenti','Stall karışımı':'Stall öncesi ve sonrası taşımayı birleştirir','Stall sürüklemesi':'Stallda artan direnç','Öteleme':'Kuvvetlerden hız değişimi','Dönme':'Momentlerden açısal hız değişimi','Euler açıları':'Yatış, yunuslama ve yönün güncellenmesi','Akış açıları':'Havanın uçağa hangi açıyla geldiği','Yoğunluk':'İrtifayla hava yoğunluğu','Sayısal çözüm':'Denklemleri adım adım çözer','Etkin hız':'Yan rüzgârla birlikte görülen hava hızı','Yana kayma açısı':'Yan rüzgârın geliş açısı','Yanal kuvvet':'Gövde ve dikey kuyruğa yandan binen yük','Hamle yük katsayısı':'Rüzgâr sekmesinin yumuşatmasız (büyük çıkan) hamle yükü','Stall payı':'Stalla ne kadar uzak olunduğu','Moment çarpanı (sezgisel)':'Rüzgârın kök yükünü kabaca büyütür','Rüzgârlı yük':'Rüzgârda serene binen tahmini yük','Kuyruk yükü (varsayım)':'Kuyruk borusuna binen kuvvet','Boru momenti, gerilmesi':'Kuyruk borusunun dayanımı','Euler burkulma':'Borunun basınçta ani bükülme sınırı','Cıvata kesme kapasitesi':'Cıvataların kesilmeden taşıyacağı yük','Sekmedeki emniyet':'Yalnızca kesmeye karşı pay','Cıvata başına kuvvet (sırada 2 cıvata)':'Kök momentinin her cıvataya bindirdiği yük','Delik ezilme gerilmesi':'Cıvata deliğinin laminatta ezilme riski'};
const sec=(h,rows)=>`<h3>${h}</h3><table style="width:100%;border-collapse:collapse">${rows.map(r=>`<tr style="border-bottom:1px solid #2b3d59"><td>${r[0]}<br><small style="color:#9eb0c8">${N_[r[0]]||''}</small></td><td><code>${r[1]}</code></td><td style="text-align:right">${r[2]||''}</td></tr>`).join('')}</table>`;
let v={m:2,p:40,t:12,tt:9,d:150,n:2,th:20,U:7,sb:80,db:4,tl:2};
const M_=`6. Kütle ve performans
S yapı|m = ρA·(2.15S) + ρA,g·(1.8(Sh+Sv)+0.135L)·kg; seren = π/4(D²−d²)·1.05b·ρ
Ağırlık merkezi|xcg = Σmᵢxᵢ / Σmᵢ
Kanat yükü, itki/ağırlık|W/S = m/S, T/W
L/D, sürükleme|L/D = CL/CD, D = ½ρV²S·CD
Dönüş|R = V²/(g√(n²−1)), ω = g√(n²−1)/V, nmax = ½ρV²S·CLmax/W
Yüksek taşıma|CLmax = CL0 + .5δf/40 + .3δs/25 − .35δsp/60
Ek sürükleme|CD0 = CD0t + .028(δf/40)^1.3 + .008δs/25 + .055δsp/60
7. Yapı
Burulma|T = Fw·.25·MAC, τ = T(D/2)/J, J = 2I
Bileşik gerilme|σvm = √(σ²+3τ²), n_emn = σizin/σvm
g sınırı|nlim = |n|·n_emn
Uç sehimi|δ = k·F·(b/2)³/(EI); k: dikdörtgen 1/8, eliptik .0967, trapez/delta .1, ok 1/3
8. İtki ve güç
Devir sınırı|nmax = .85·Kv·V/60, V = 3.6·hücre, I ≤ 25C
İtki, şaft gücü|T = CT ρn²D⁴, P = CP ρn³D⁵
Katsayılar (yaklaşık model)|CT = .1(.6+.8p/D)(1−J/J0), CP = (.018+.05p/D)(1−.45J/J0), J0 = 1.15p/D, J = V/(nD)
Akım, süre|I = (P/η+15)/V, t[dk] = .8·mAh/1000/I·60
9. Servo ve kontrol
Menteşe momenti|H = Ch·q·Sf·cf, Ch = (.0035α+.0075δ)(cf/c)/.30
Servo torku|τ[kgf·cm] = 2·H·10.197
Flap etkinliği|τf = 1.129x^.7567 − .0563x² (x = cf/c)
Aileron gücü|Clδa = .9·(2a·τf/(Sb))∫c(y)y dy
Dümen gücü|Cmδe = −Vh·η·at·τf·span oranı; Cnδr = −.95av·τf·Vv
10. Kararlılık türevleri
Toplam taşıma eğimi|CLα = aw + at·.9(Sh/S)(1−dε/dα)
Yunuslama|Cm = Cm,trim − SM·CLα(α−α0) + Cmδe·δe + Cmq·qc/2V
Sönüm|Cmq = −(2at·.9·Vh·lh/c+.5), Clp = −(aw/12)(1+3λ)/(1+λ)
Yanal|CYβ = −(.95av·Sv/S+.06), Cnβ = .95av·Vv+.012, Cnr = −(1.9av·Vv·lv/b+.012), Clβ = −(.03+.25CL·tanΛ)
Sıfır taşıma|α0 = −100·m − .12δf (derece), Cm0 = −2.35m
Stall karışımı|CL = (1−σ)CLα(α−α0) + σ·1.15 sinα cosα
Stall sürüklemesi|CD = (1−σ)(CD0+CL²/πeAR) + σ(CD0+1.15 sin²α)
11. Hareket denklemleri ve atmosfer
Öteleme|m·dV/dt = R·F_gövde + mg
Dönme|ṗ = (L+(Iy−Iz)qr)/Ix, q̇ = (M+(Iz−Ix)rp)/Iy, ṙ = (N+(Ix−Iy)pq)/Iz
Euler açıları|φ̇ = p+(q sinφ+r cosφ)tanθ, θ̇ = q cosφ−r sinφ, ψ̇ = (q sinφ+r cosφ)/cosθ
Akış açıları|α = atan(w/u), β = asin(v/V)
Yoğunluk|ρ = 1.225(1−2.2558·10⁻⁵h)^4.2559
Sayısal çözüm|RK4 (240 Hz); nötr nokta ayrıca girdap kafes (VLM) yöntemiyle`;
let extra='',rows=[],head='';
const flush=()=>{if(head)extra+=sec(head,rows);rows=[];};
M_.split('\n').forEach(l=>{if(l.includes('|')&&/^[^|]+\|/.test(l)&&!/^\d+\. /.test(l)){const i=l.indexOf('|');rows.push([l.slice(0,i).replace('S yapı','Yapı kütlesi'),l.slice(i+1)]);}else{flush();head=l;}});flush();
function draw(){
 const s=window.IHA_CORE.state,P=s.P,c=s.calc;
 const close='<button class="tab-button" id="pf-x">Kapat</button>';
 if(!P||!c){o.innerHTML=close+'<p>Tasarım verisi henüz yok. 1. sekmeyi açıp bekleyin, sonra tekrar deneyin.</p>';$('pf-x').onclick=()=>o.hidden=true;return;}
 const b=P.b/1000,W=c.m*9.81,V=+P.V,mac=c.mac/1000,lam=c.l,L=P.L,d=v.d;
 const a=2*PI*c.AR/(2+Math.sqrt(4+c.AR**2*(1+Math.tan((+P.sw||0)*PI/180)**2)));
 const mu=2*W/c.S/(1.225*mac*a*9.81),Kg=.88*mu/(5.3+mu),dn=1.225*V*v.U*a*c.S*Kg/(2*W);
 const fr=L/d,Re=1.225*V*(L/1000)/1.81e-5,Cf=.455/Math.log10(Re)**2.58,FF=1+60/fr**3+fr/400;
 const half=.5*Math.abs(c.gLoad)*W,M=half*4/(3*PI)*b/2;
 const wing=naca(v.m/100,v.p/100,v.t/100),tail=naca(0,.4,v.tt/100),body=myring(L,d,v.n,v.th);
 const tp=(S,AR)=>{if(!S)return'kuyruksuz';const bt=Math.sqrt(AR*S),cr=2*S/(bt*1.6);return`açıklık ${f(bt*1000,0)}, kök ${f(cr*1000,0)}, uç ${f(cr*600,0)} mm`;};
 const inp=(k,t)=>`<label style="margin-right:10px">${t} <input data-k="${k}" type="number" value="${v[k]}" style="width:68px"></label>`;
 o.innerHTML=close+`<div style="max-width:900px;margin:auto"><h2>Profil ve formül rehberi</h2>
 <p style="background:#7f1d1d;padding:8px">Bu liste ön tasarım içindir, eksiksiz değildir. Flutter, burkulma, burulma ıraksaması, bağlantı elemanları ve kontrol türevleri burada yok. Uçuştan önce XFLR5 analizi, yük testi ve danışman onayı gerekir.</p>
 <p>Sırayla ilerleyin: kanat, kanat profili, yükler, gövde, kuyruk. Uzunlukları 1. sekmeden değiştirin.</p>`
 +sec('1. Kanat planformu',[['Alan','S = b(cr+ct)/2',f(c.S)+' m²'],['Açıklık oranı','AR = b²/S',f(c.AR,2)],['Sivrilme','λ = ct/cr',f(lam,2)],['Ort. aerodinamik veter','MAC = ⅔·cr(1+λ+λ²)/(1+λ)',f(c.mac,0)+' mm'],['MAC konumu','y = b(1+2λ)/(6(1+λ))',f(P.b/6*(1+2*lam)/(1+lam),0)+' mm'],['Yerel veter','c(y) = cr − (cr−ct)·2y/b'],['Reynolds','Re = ρV·MAC/μ',f(c.Re,0)],['Taşıma eğimi (sıkıştırılamaz)','a = 2πAR/(2+√(4+AR²(1+tan²Λ½)))',f(a,2)+' /rad'],['Gereken CL (düz uçuş)','CL = 2W/(ρV²S)',f(c.cl,2)],['Stall hızı','Vs = √(2W/(ρS·CLmax))',f(c.vs,1)+' m/s'],['Sürükleme','CD = CD0 + CL²/(π·e·AR)',f(c.cd,4)]])
 +'<h3>2. Kanat ve kuyruk profili (NACA 4 hane)</h3>'+inp('m','Kamburluk %')+inp('p','Yeri %')+inp('t','Kanat t %')+inp('tt','Kuyruk t %')
 +svg(wing,1,.3,-.18)+`<button class="tab-button" id="pf-w">Kanat .dat indir</button> <button class="tab-button" id="pf-t">Kuyruk .dat indir</button>`
 +sec('',[['Kalınlık','yt = 5t(.2969√x − .1260x − .3516x² + .2843x³ − .1036x⁴)'],['Kamber, x<p','yc = m/p²·(2px − x²)'],['Kamber, x≥p','yc = m/(1−p)²·(1−2p+2px−x²)'],['Üst yüzey','x − yt·sinθ, yc + yt·cosθ'],['Alt yüzey','x + yt·sinθ, yc − yt·cosθ'],['Eğim','θ = atan(dyc/dx)'],['Hücum kenarı yarıçapı','r = 1.1019·t² (veter oranı)',f(1.1019*(v.t/100)**2,4)]])
 +'<p>Clark Y, SD7037, MH32 ve Eppler NACA formülüyle üretilmez; UIUC koordinat veritabanındaki .dat dosyasını kullanın.</p>'
 +sec('3. Yükler',[['Dönüş yük katsayısı','n = 1/cos φ'],['Manevra hızı','VA = Vs·√n',f(c.vs*Math.sqrt(Math.abs(c.gLoad)),1)+' m/s'],['Rüzgâr hamlesi','n = 1 + Kg·ρ·V·U·a·S/(2W)',f(1+dn,2)],['Hamle katsayısı','Kg = .88μ/(5.3+μ), μ = 2(W/S)/(ρ·MAC·a·g)',f(Kg,2)],['Kök momenti (yarım kanat)','M = (nW/2)·(4/3π)·(b/2)',f(M,2)+' N·m'],['Eğilme gerilmesi','σ = M·(D/2)/I, I = π(D⁴−d⁴)/64',f(M*1000*c.dOut/2/c.I,1)+' MPa']])+inp('U','Hamle U (m/s)')
 +'<h3>4. Gövde profili (Myring)</h3>'+inp('d','Çap mm')+inp('n','Burun üssü')+inp('th','Kuyruk açısı °')
 +svg(body.concat(body.slice().reverse().map(q=>[q[0],-q[1]])),L,d*1.2,-d*.6)+'<button class="tab-button" id="pf-b">Gövde .dat indir (x, yarıçap mm)</button>'
 +sec('',[['Burun, 0≤x<a','r = D/2·[1−((x−a)/a)²]^(1/n)','a = 0.25L'],['Orta','r = D/2','0.35L'],['Kuyruk, s = x−a−b','r = D/2 − (3D/2c² − tanθ/c)s² + (D/c³ − tanθ/c²)s³','c = 0.40L'],['Süper elips kesit','|y/A|^k + |z/B|^k = 1'],['Narinlik','f = L/D',f(fr,1)],['Sürtünme (türbülanslı)','Cf = .455/(log₁₀Re)^2.58',f(Cf,4)],['Biçim çarpanı','FF = 1 + 60/f³ + f/400',f(FF,2)],['Gövde sürüklemesi','CD = Cf·FF·Q·Swet/S (Q: girişim çarpanı)']])
 +sec('5. Kuyruk',[['Yatay alan','Sh = Vh·MAC·S/lh',f(c.Sh,4)+' m²'],['Dikey alan','Sv = Vv·b·S/lv',f(c.Sv,4)+' m²'],['Yatay ölçü (AR 4, λ 0.6)','bt = √(AR·S), cr = 2S/(bt(1+λ))',tp(c.Sh,4)],['Dikey ölçü (AR 1.5, λ 0.6)','aynı formül',tp(c.Sv,1.5)],['V kuyruk (yaklaşık)','S = Sh+Sv, Γ = atan√(Sv/Sh)',c.Sh?f(Math.atan(Math.sqrt(c.Sv/c.Sh))*180/PI,1)+'°':''],['Downwash (yaklaşık)','dε/dα = 2a/(π·AR)',f(2*a/(PI*c.AR),2)],['Nötr nokta','xnp = xac + MAC·η(at/a)(Sh/S)(lh/MAC)(1−dε/dα)',f(c.xnp,0)+' mm'],['Statik marj','SM = (xnp − xcg)/MAC',f(c.sm*100,1)+' %']])+extra
 +sec('12. Rüzgâr (1. sekme)',[['Etkin hız','Veff = √(V²+(W sinψ)²)'],['Yana kayma açısı','Δα = atan(|W sinψ|/V) (motorda bu ad kullanılıyor)'],['Yanal kuvvet','Fy = ½ρVeff²·Syan·0.3, Syan = 0.11L+Sv'],['Hamle yük katsayısı','n = 1 + ρ·Veff·U·S·CLα/(2W), CLα = 2πAR/(AR+2)'],['Stall payı','1 − CL/CLmax'],['Moment çarpanı (sezgisel)','k = (Veff/V)²·kpervane(1 veya 1.175)·(1+0.5·türbülans)·max(1, n_hamle/|n|)'],['Rüzgârlı yük','M = k·Mkök, σ = k·σmax']])
 +sec('13. Kuyruk borusu ve cıvata (2. sekme)',[['Kuyruk yükü (varsayım)','F = 0.22·n·m·g'],['Boru momenti, gerilmesi','M = (F/boru sayısı)·0.72L, σ = M(D/2)/I'],['Euler burkulma','Pkr = π²EI/L²'],['Cıvata kesme kapasitesi','Fk = 4·π(0.82d)²/4·τizin'],['Sekmedeki emniyet','Fk / (0.85·n·m·g), momenti içermez']])
 +'<h3>14. Kök bağlantısında moment kontrolü</h3><p style="background:#7f1d1d;padding:8px">Kök momentini cıvatalar taşıyorsa 2. sekmenin kesme emniyeti yeterli değildir. Seren gövdeden kesintisiz geçiyorsa bu kontrol uygulanmaz.</p>'+inp('sb','Cıvata sıra aralığı mm')+inp('db','Cıvata çapı mm')+inp('tl','Laminat kalınlığı mm')
 +sec('',[['Cıvata başına kuvvet (sırada 2 cıvata)','F = M/(2·sb)',f(c.MrootNm*1000/(2*v.sb),0)+' N'],['Delik ezilme gerilmesi','σez = F/(d·t)',f(c.MrootNm*1000/(2*v.sb)/(v.db*v.tl),1)+' MPa']])
 +'<p>σez değerini kendi laminat numunenizin ezilme dayanımıyla karşılaştırın. Cıvata çekme, pul altı ezilme ve sıyrılma ayrıca kontrol edilmelidir.</p></div>';
 $('pf-x').onclick=()=>o.hidden=true;$('pf-w').onclick=()=>save('kanat_profili',wing);$('pf-t').onclick=()=>save('kuyruk_profili',tail);$('pf-b').onclick=()=>save('govde_profili',body);
 o.querySelectorAll('input').forEach(i=>i.onchange=()=>{const x=+i.value;if(x>0||(x===0&&i.dataset.k==='m')){v[i.dataset.k]=x;const y=o.scrollTop;draw();o.scrollTop=y;}});
}
const btn=document.createElement('button');btn.type='button';btn.className='tab-button';btn.textContent='Profil ve Formüller';
btn.onclick=()=>{o.hidden=false;draw();};$('switchbar').appendChild(btn);
})();
