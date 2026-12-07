const TIPS=[
 {id:"none",name:"Без законцовки",s:107.2,dm:null,dk:null,w:null,p:0,v:1},
 {id:"hor",name:"Горизонтальная",s:142.9,dm:1.04,dk:0.62,w:1.68,p:-1.77,v:.74},
 {id:"ver",name:"Вертикальная",s:127.6,dm:0.93,dk:0.51,w:1.79,p:-1.24,v:.82},
 {id:"par",name:"Параболическая",s:149.5,dm:1.10,dk:0.67,w:1.63,p:-2.05,v:.62},
 {id:"opt",name:"Оптимальная",p:-3.27,v:.58,vlm:1}];
/* новая законцовка: расчёт методом вихревой решётки, размах не больше 36 м */
const OPT={a320:{p:-3.27,th:78,L:2.5,k:"A320"},a20n:{p:-3.27,th:78,L:2.5,k:"A320"},a21n:{p:-3.27,th:78,L:2.5,k:"A320"},b738:{p:-3.14,th:80,L:2.5,k:"B737"},b38m:{p:-3.14,th:80,L:2.5,k:"B737"}};
const optOf=pl=>OPT[pl.id]||{p:-3.27,th:78,L:.07*pl.span,k:null};
const tipP=()=>st.tip==="opt"?optOf(PLANES[st.plane]).p:TIPS.find(t=>t.id===st.tip).p;
const SW={a320:[25,.185],a20n:[25,.185],a21n:[25,.185],a223:[25,.2],b738:[25,.2],b38m:[25,.2],e190:[23,.2],e290:[23,.18],b763:[31,.18],b788:[32,.165],b789:[32,.165],a333:[30,.175],a359:[31.9,.17],b77w:[31.6,.175],a388:[33.5,.215],b748:[37.5,.2]};
const ALT={n:11300,r:11000,w:11900};
/* invented liveries and shape traits: nose e (bluntness), drop, nl (nose length), gear type, flat nacelle, hump, mask */
const c3=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const LV={
 a320:{n:"Белая, тёмно-синий хвост, голубая полоса",tail:"#123f6b",stripe:"#3fa7d6",belly:"#d2d6da",eng:"#123f6b",nose:"a",gear:"2"},
 a20n:{n:"Белая, бирюзовый хвост и мотогондолы",tail:"#0b8a7d",stripe:"#0b8a7d",belly:"#f1f3f4",eng:"#0b8a7d",nose:"a",gear:"2"},
 a21n:{n:"Сливовое брюхо, золотая полоса",tail:"#4a1238",stripe:"#d39b2a",belly:"#4a1238",eng:"#f1f3f4",nose:"a",gear:"2"},
 a223:{n:"Белая, чёрная маска кабины и хвост",tail:"#17181a",belly:"#f1f3f4",eng:"#17181a",nose:"a",gear:"2",mask:1},
 b738:{n:"Тёмно-синее брюхо, оранжевый хвост",tail:"#e0731a",stripe:"#e0731a",belly:"#14285a",eng:"#14285a",nose:"b",gear:"2",flat:1},
 b38m:{n:"Белая, зелёный хвост и двигатели",tail:"#1f7a3a",belly:"#f1f3f4",eng:"#1f7a3a",nose:"b",gear:"2",flat:1},
 e190:{n:"Белая, малиновый хвост и полоса",tail:"#b3132f",stripe:"#b3132f",belly:"#e4e7ea",eng:"#f1f3f4",nose:"e",gear:"2"},
 e290:{n:"Фиолетовый хвост, светлое брюхо",tail:"#4b2f8f",stripe:"#7b61c9",belly:"#e9e6f3",eng:"#4b2f8f",nose:"e",gear:"2"},
 b763:{n:"Серебристое брюхо, синяя полоса",tail:"#9aa4ad",stripe:"#1d4f91",belly:"#9aa4ad",eng:"#9aa4ad",nose:"b",gear:"4"},
 b788:{n:"Белая, глубокий синий хвост",tail:"#0b2d5c",belly:"#f1f3f4",eng:"#f1f3f4",nose:"d",gear:"4"},
 b789:{n:"Цвет морской волны снизу",tail:"#00708f",belly:"#00708f",eng:"#f1f3f4",nose:"d",gear:"4"},
 a333:{n:"Белая, бордовый хвост и полоса",tail:"#7a0c26",stripe:"#7a0c26",belly:"#e4e7ea",eng:"#f1f3f4",nose:"a",gear:"4"},
 a359:{n:"Белая, графитовый хвост, маска кабины",tail:"#2c2f33",belly:"#f1f3f4",eng:"#f1f3f4",nose:"a",gear:"4",mask:1},
 b77w:{n:"Жёлтый хвост, чёрная полоса",tail:"#e8b417",stripe:"#1a1a1a",belly:"#f1f3f4",eng:"#f1f3f4",nose:"b",gear:"6"},
 a388:{n:"Тёмно-зелёный хвост, золотое брюхо",tail:"#0f4a35",stripe:"#c29a4a",belly:"#c29a4a",eng:"#f1f3f4",nose:"a",gear:"a380",dd:1},
 b748:{n:"Красно-оранжевое брюхо и хвост",tail:"#c2401a",stripe:"#c2401a",belly:"#c2401a",eng:"#f1f3f4",nose:"b",gear:"747",hump:1}};
const VIEWS=[["back","Сзади"],["side","Сбоку"],["top","Сверху"],["tip","У законцовки"],["cock","Из кабины"],["ground","С земли"]];
const st={tip:"opt",plane:1,route:0,p:0,fly:true,dur:120,cmp:false,view:"back"};
const $=id=>document.getElementById(id);
const fmt=(x,d=0)=>(+x).toLocaleString("ru-RU",{maximumFractionDigits:d,minimumFractionDigits:d});
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const tipSvg=(id,w,h,col)=>{const y=h*.72,x=w*.6;const d=id==="opt"?`M${x} ${y} Q${x+w*.13} ${y} ${x+w*.16} ${h*.08}`:id==="hor"?`M${x} ${y} L${w*.95} ${y-1}`:id==="ver"?`M${x} ${y} Q${x+w*.1} ${y} ${x+w*.1} ${h*.12}`:id==="par"?`M${x} ${y} Q${x+w*.22} ${y} ${x+w*.32} ${h*.12}`:"";return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${w*.05} ${y+2} L${x} ${y}" stroke="var(--base)" stroke-width="3.2" stroke-linecap="round" fill="none"/>${d?`<path d="${d}" stroke="${col}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`:""}</svg>`};
const sw=p=>{const l=LV[p.id];return `<span class="sw" title="${l.n}"><i style="background:${l.tail}"></i><i style="background:${l.belly}"></i><i style="background:${l.stripe||"#f1f3f4"}"></i></span>`};
$("seg").innerHTML=TIPS.map(t=>`<button type="button" id="s-${t.id}" data-id="${t.id}" aria-pressed="${t.id===st.tip}">${tipSvg(t.id,44,18,"var(--red)")}<span>${{none:"Обычное",hor:"Горизонт.",ver:"Винглет",par:"Парабола",opt:"Оптимум"}[t.id]}</span></button>`).join("");
$("views").innerHTML=VIEWS.map(([k,n])=>`<button type="button" data-v="${k}" aria-pressed="${k===st.view}">${n}</button>`).join("");
$("plane").innerHTML=Object.keys(BODY).map(b=>`<optgroup label="${BODY[b]}">${PLANES.map((p,i)=>p.body===b?`<option value="${i}">${p.name}</option>`:"").join("")}</optgroup>`).join("");
$("route").innerHTML=RG.map(([g])=>`<optgroup label="${g}">${ROUTES.map((r,i)=>r.g===g?`<option value="${i}">${r.a} – ${r.b}</option>`:"").join("")}</optgroup>`).join("");
$("tipRows").innerHTML=TIPS.filter(t=>!t.vlm).map(t=>`<tr class="${t.id==="par"?"best on":""}"><td><b>${t.name}</b></td><td>${tipSvg(t.id,90,30,"var(--red)")}</td><td class="n">${fmt(t.s,1)}</td><td class="n">${t.dm?"+"+fmt(t.dm,2):"база"}</td><td class="n">${t.dk?"+"+fmt(t.dk,2):"база"}</td><td class="n">${t.w?fmt(t.w,2):"—"}</td><td class="n">${t.p?fmt(t.p,2)+"%":"база"}</td></tr>`).join("");
$("fleetRows").innerHTML=PLANES.map((p,i)=>`<tr data-i="${i}"><td><button class="pick" type="button" data-i="${i}">${p.name}</button></td><td>${sw(p)} ${LV[p.id].n}</td><td class="n">${fmt(p.span,1)} м</td><td class="n">${fmt(p.len,1)} м</td><td class="n">${fmt(SW[p.id][0],1)}°</td><td class="n">${fmt(p.mtow,1)} т</td><td class="n">${p.seats}</td><td>${p.eng[0]} × ${p.eng[2]}</td><td class="n">≈${fmt(p.burn,1)} т/ч</td><td class="n">${fmt(p.range)} км</td><td>${p.tip}</td></tr>`).join("");
const tip=()=>TIPS.find(t=>t.id===st.tip);
const PL=()=>PLANES[st.plane];

/* ---------- flight profile, seconds and metres ---------- */
const FA=.2,FC=.24;
function prof(){
 const pl=PL(),r=ROUTES[st.route],m=r.km*1000,v=pl.spd/3.6,B=pl.burn*1000,wide=pl.body==="w";
 const Vr=wide?82:72,Va=wide?75:69,tr=32,tA=tr+33,tap=108,tro=24,tC=tap+tro;
 const dA=.5*Vr*tr+(Vr+10)*33,dC=Va*tap+(Va+8)/2*tro;
 let tc=22*60,td=28*60,dc=tc*.6*v,dd=td*.62*v,s=1;const room=m-dA-dC;
 if(dc+dd>room*.85){s=room*.85/(dc+dd);tc*=s;td*=s;dc*=s;dd*=s}
 const top=400+(ALT[pl.body]-400)*Math.min(1,.35+.65*s),tcr=(room-dc-dd)/v,TB=tc+tcr+td;
 const fA=2.4*B*tA/3600,fB=1.7*B*tc/3600+B*tcr/3600+.32*B*td/3600,fC=.5*B*tap/3600+.3*B*tro/3600;
 const save=B*tcr/3600*Math.abs(tipP())/100;
 return{m,v,B,Vr,Va,tr,tA,tap,tro,tC,dA,dC,tc,td,dc,dd,tcr,TB,top,base:fA+fB+fC,save,res:.75*B,T:tA+TB+tC,dTD:m-Va*0-(Va+8)/2*tro,wide};
}
function realT(P,p){return p<FA?p/FA*P.tA:p<1-FC?P.tA+(p-FA)/(1-FA-FC)*P.TB:P.tA+P.TB+(p-1+FC)/FC*P.tC}
function warp(P,p){return p<FA?P.tA/(FA*st.dur):p<1-FC?P.TB/((1-FA-FC)*st.dur):P.tC/(FC*st.dur)}
function at(P,p){
 const t=realT(P,p),B=P.B,k=Math.abs(tipP())/100;let ph,alt,spd,dist,cr=0,ff,fb,pitch=0,gear=1,flap=0,ground=false;
 if(t<P.tA){fb=2.4*B*t/3600;ff=2.4*B;flap=15;
  if(t<P.tr){const a=P.Vr/P.tr;ph="Разбег";alt=0;spd=a*t;dist=.5*a*t*t;ground=true;pitch=t>P.tr-4?(t-P.tr+4)/4*.15:0}
  else{const f=t-P.tr;ph="Отрыв и набор";alt=12*f;spd=P.Vr+10*f/33;dist=.5*P.Vr*P.tr+(P.Vr+5)*f;pitch=.15;gear=alt<60?1:0}}
 else if(t<P.tA+P.TB){const u=t-P.tA;gear=0;fb=2.4*B*P.tA/3600;
  if(u<P.tc){const f=u/P.tc;ph="Набор высоты";alt=400+(P.top-400)*(1-(1-f)**1.6);spd=(P.Vr+10)+(P.v-P.Vr-10)*Math.min(1,f*1.6);dist=P.dA+P.dc*f;fb+=1.7*B*u/3600;ff=1.7*B;pitch=.12-.06*f;flap=f<.05?5:0}
  else if(u<P.tc+P.tcr){const f=u-P.tc;ph="Крейсерский полёт";alt=P.top;spd=P.v;dist=P.dA+P.dc+P.v*f;cr=f;fb+=1.7*B*P.tc/3600+B*f/3600;ff=B*(1-k);pitch=.045}
  else{const f=(u-P.tc-P.tcr)/P.td;ph="Снижение";alt=P.top-(P.top-400)*f**1.25;spd=P.v-(P.v-P.Va-8)*f;dist=P.dA+P.dc+P.v*P.tcr+P.dd*f;cr=P.tcr;fb+=1.7*B*P.tc/3600+B*P.tcr/3600+.32*B*(u-P.tc-P.tcr)/3600;ff=.32*B;pitch=-.015;flap=f>.9?15:0}}
 else{const u=t-P.tA-P.TB;cr=P.tcr;fb=2.4*B*P.tA/3600+1.7*B*P.tc/3600+B*P.tcr/3600+.32*B*P.td/3600;flap=30;const d0=P.m-P.dC;
  if(u<P.tap){ph=u<P.tap-8?"Заход на посадку":"Выравнивание";alt=u<P.tap-6?400-3.82*u:Math.max(0,12*((P.tap-u)/6)**1.6);spd=P.Va;dist=d0+P.Va*u;fb+=.5*B*u/3600;ff=.5*B;pitch=u<P.tap-6?.045:.045+.05*(1-(P.tap-u)/6)}
  else{const f=Math.min(u-P.tap,P.tro),a=(P.Va-8)/P.tro;ph=p>=1?"Посадка выполнена":"Пробег";alt=0;ground=true;spd=Math.max(8,P.Va-a*f);dist=d0+P.Va*P.tap+P.Va*f-.5*a*f*f;fb+=.5*B*P.tap/3600+.3*B*f/3600;ff=.3*B;pitch=Math.max(0,.095*(1-f/3))}}
 const fm=fb-B*cr/3600*k;
 return{t,ph,alt,spd:spd*3.6,dist,ff,fb,fm,pitch,gear,flap,ground,cruise:ph==="Крейсерский полёт",dTD:P.m-P.dC+P.Va*P.tap-dist};
}
const hm=s=>`${Math.floor(s/3600)}:${String(Math.floor(s/60%60)).padStart(2,"0")}`;
let P=prof(),S=at(P,st.p);
function checkRange(){const pl=PL(),r=ROUTES[st.route],w=$("warn");if(r.km>pl.range){w.hidden=false;w.textContent=`${pl.name} без посадки пролетает около ${fmt(pl.range)} км, а здесь ${fmt(r.km)} км. В жизни понадобилась бы промежуточная посадка.`}else w.hidden=true}
function ui(){
 const t={...tip(),p:tipP()},pl=PL(),r=ROUTES[st.route];P=prof();S=at(P,st.p);
 document.querySelectorAll("#seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.id===st.tip));
 document.querySelectorAll("#views button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===st.view));
 document.querySelectorAll("#fleetRows tr").forEach(x=>x.classList.toggle("on",+x.dataset.i===st.plane));
 $("tRoute").textContent=`${r.a} → ${r.b}`;$("tLeft").textContent=st.p>=1?"прибыли":`осталось ${fmt(Math.max(0,(P.m-S.dist)/1000))} км`;$("tBar").style.width=st.p*100+"%";
 const w=warp(P,st.p);$("tWarp").textContent=st.fly&&st.p<1?`время ускорено в ${fmt(w<10?w:Math.round(w/10)*10,w<10?1:0)} раз`:"";
 $("iPh").textContent=S.ph;$("iGear").textContent=(S.gear?"шасси выпущены":"шасси убраны")+(S.flap?`, закрылки ${S.flap}°`:"");
 $("iAlt").textContent=fmt(Math.round(S.alt/10)*10)+" м";$("iFL").textContent=S.alt>3000?"FL"+String(Math.round(S.alt*3.281/1000)*10).padStart(3,"0"):"";
 $("iSpd").textContent=fmt(Math.round(S.spd));$("iFF").textContent=fmt(Math.round(S.ff/10)*10);
 $("iFob").textContent=fmt(Math.round((P.base-P.save+P.res-S.fm)/10)*10);$("iTime").textContent=hm(S.t);
 $("fb").textContent=fmt(S.fb)+" кг";$("fm").textContent=fmt(S.fm)+" кг";
 $("bb").style.width=S.fb/P.base*100+"%";$("bm").style.width=S.fm/P.base*100+"%";
 $("meLab").textContent=t.p?`Сожжено с законцовкой «${t.name.toLowerCase()}»`:"Законцовка не выбрана";
 $("saved").innerHTML=`${fmt(S.fb-S.fm)} <small>кг</small>`;
 const per=Math.max(0,+$("per").value||0),price=Math.max(0,+$("price").value||0),yr=P.save*per/1000;
 $("sum").textContent=t.p?`${pl.name}, ${r.a} – ${r.b}: ${fmt(r.km)} км и ${hm(P.T)} от разбега до конца пробега, из них ${hm(P.tcr)} на крейсерской высоте. Обычное крыло сожжёт около ${fmt(P.base/1000,1)} т топлива, законцовка сбережёт ${fmt(P.save)} кг за весь рейс.${st.tip==="opt"?` Для оптимальной законцовки взято снижение тяги ${fmt(t.p,2)}% из нашего расчёта методом вихревой решётки${optOf(pl).k?" для крыла "+pl.name.replace(/(ceo|neo|-800| MAX 8)/,""):" для крыла класса A320, для этой модели это оценка"}.`:""}`:`${pl.name}, ${r.a} – ${r.b}: ${fmt(r.km)} км, ${hm(P.T)} в пути, около ${fmt(P.base/1000,1)} т топлива. Выберите законцовку, чтобы увидеть экономию.`;
 $("y1").textContent=fmt(yr,1)+" т";$("y2").textContent="$"+fmt(yr*price);$("y3").textContent=fmt(yr*3.16,1)+" т";
 $("go").textContent=st.p>=1?"Лететь ещё раз":st.fly?"Пауза":"Продолжить";
 $("cockpit").toggleAttribute("hidden",st.view!=="cock");
 $("livName").textContent=`${pl.name}: ${LV[pl.id].n.toLowerCase()}`;
}
let build=()=>{},setView=v=>{st.view=v},resetWorld=()=>{};
$("seg").addEventListener("click",e=>{const b=e.target.closest("button");if(b){st.tip=b.dataset.id;build();ui()}});
$("views").addEventListener("click",e=>{const b=e.target.closest("button");if(b){setView(b.dataset.v);ui()}});
$("plane").addEventListener("change",e=>{st.plane=+e.target.value;checkRange();build();setView(st.view);ui()});
$("route").addEventListener("change",e=>{st.route=+e.target.value;st.p=0;st.fly=true;resetWorld();checkRange();ui()});
$("per").addEventListener("input",ui);$("price").addEventListener("input",ui);
$("spd").addEventListener("change",e=>{st.dur=+e.target.value;ui()});
$("cmpm").addEventListener("change",e=>{st.cmp=e.target.checked;build()});
$("go").addEventListener("click",()=>{if(st.p>=1){st.p=0;st.fly=true;resetWorld()}else st.fly=!st.fly;ui()});
$("reset").addEventListener("click",()=>{st.p=0;st.fly=false;resetWorld();ui()});
$("fleetRows").addEventListener("click",e=>{const b=e.target.closest(".pick");if(!b)return;st.plane=+b.dataset.i;$("plane").value=st.plane;checkRange();build();setView(st.view);ui();$("top").scrollIntoView({behavior:rm?"auto":"smooth"})});

/* ---------- WebGL ---------- */
const cv=$("gl"),gl=cv.getContext("webgl",{antialias:true});
if(!gl){const d=document.createElement("div");d.className="nogl";d.textContent="Браузер не поддерживает WebGL, поэтому 3D-сцена не показывается. Расчёты ниже работают.";$("stage").appendChild(d)}
else{
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]};
const look=(e,c,up)=>{const z=V3.norm(V3.sub(e,c)),x=V3.norm(V3.cross(up,z)),y=V3.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1]};
const mm=(a,b)=>{const r=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r};
const inv=m=>{const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=m;const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
 return[(a11*b11-a12*b10+a13*b09)*d,(a02*b10-a01*b11-a03*b09)*d,(a31*b05-a32*b04+a33*b03)*d,(a22*b04-a21*b05-a23*b03)*d,(a12*b08-a10*b11-a13*b07)*d,(a00*b11-a02*b08+a03*b07)*d,(a32*b02-a30*b05-a33*b01)*d,(a20*b05-a22*b02+a23*b01)*d,(a10*b10-a11*b08+a13*b06)*d,(a01*b08-a00*b10-a03*b06)*d,(a30*b04-a31*b02+a33*b00)*d,(a21*b02-a20*b04-a23*b00)*d,(a11*b07-a10*b09-a12*b06)*d,(a00*b09-a01*b07+a02*b06)*d,(a31*b01-a30*b03-a32*b00)*d,(a20*b03-a21*b01+a22*b00)*d]};
const xf=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const T4=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],I3=new Float32Array([1,0,0,0,1,0,0,0,1]);
const prog=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));const u={},a={};const nu=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS),na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<nu;i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}for(let i=0;i<na;i++){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n)}return{p,u,a}};
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const FOG=`uniform vec3 E,Hz,Sn;uniform float Fd;vec3 fog(vec3 c,vec3 w){vec3 d=normalize(w-E);float f=1.-exp(-length(w-E)/Fd);vec3 h=Hz+vec3(.25,.16,.05)*pow(max(dot(d,Sn),0.),6.);return mix(c,h,f);}`;
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;
const pMesh=prog(`attribute vec3 p,n,c;uniform mat4 M,VP;uniform mat3 N;varying vec3 vn,vc,vw;void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vn=N*n;vc=c;gl_Position=VP*w;}`,
 `${HP}varying vec3 vn,vc,vw;${FOG}void main(){vec3 n=normalize(vn),v=normalize(E-vw);float d=max(dot(n,Sn),0.);float hemi=.5+.5*n.y;vec3 amb=mix(vec3(.32,.31,.28),vec3(.52,.62,.78),hemi);vec3 h=normalize(Sn+v);float sp=pow(max(dot(n,h),0.),70.)*.5*d;float fr=pow(1.-max(dot(n,v),0.),4.)*.16;vec3 col=vc*(amb*.78+vec3(1.,.93,.82)*d*.95)+sp+fr*vec3(.62,.75,.95);gl_FragColor=vec4(fog(col,vw),1.);}`);
const pSky=prog(`attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=vec4(q,.9999,1.);}`,
 `${HP}varying vec2 v;uniform mat4 IVP;uniform vec3 E,Sn,Zn,Hz;void main(){vec4 a=IVP*vec4(v,1.,1.);vec3 d=normalize(a.xyz/a.w-E);float t=max(d.y,0.);float s=max(dot(d,Sn),0.);vec3 h=Hz+vec3(.25,.16,.05)*pow(s,6.);vec3 c=mix(h,Zn,pow(t,.45));c+=vec3(1.,.93,.8)*(pow(s,1600.)*3.+pow(s,14.)*.25);gl_FragColor=vec4(c,1.);}`);
const pTer=prog(`attribute vec2 g;uniform float R,Sv,Yg;uniform vec2 C,AIR;uniform mat4 VP;varying vec3 vw,vnn;varying float vh;varying vec2 vq;
${NOISE}
float ridge(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){float n=1.-abs(vn(p)*2.-1.);s+=a*n*n;p=p*2.1+vec2(3.1,1.3);a*=.5;}return s;}
float H(vec2 q){float hills=(fbm(q*.32)-.47)*460.;float m=smoothstep(.38,.72,vn(q*.035+vec2(4.2,1.3)));float side=smoothstep(3.,13.,abs(q.x));float h=hills+ridge(q*.15)*3900.*m*side;
 float f=0.;for(int i=0;i<2;i++){float a=i==0?AIR.x:AIR.y;float d=abs(q.y-a);f=max(f,(1.-smoothstep(6.,24.,d))*(1.-smoothstep(1.8,7.,abs(q.x))));}return mix(h,0.,f);}
void main(){vec2 s=sign(g)*pow(abs(g),vec2(2.3))*R;vec2 xz=s+C;vec2 q=vec2(xz.x,Sv-xz.y)/1000.;float h=H(q);float e=.02;float hx=H(q+vec2(e,0.)),hz=H(q+vec2(0.,e));
 vnn=normalize(vec3(-(max(hx,0.)-max(h,0.))/(e*1000.),1.,(max(hz,0.)-max(h,0.))/(e*1000.)));vh=h;vq=q;vec3 w=vec3(xz.x,Yg+max(h,0.),xz.y);vw=w;gl_Position=VP*vec4(w,1.);}`,
 `${HP}varying vec3 vw,vnn;varying float vh;varying vec2 vq;${FOG}${NOISE}
void main(){vec3 n=normalize(vnn);float sl=1.-n.y;vec3 c;float nz=fbm(vq*3.1);float wet=0.;
 if(vh<0.){c=mix(vec3(.12,.3,.38),vec3(.05,.17,.27),smoothstep(0.,-60.,vh));n=vec3(0.,1.,0.);wet=1.;}
 else{vec2 cell=floor(vq*vec2(2.2,1.6));float r=hs(cell);vec3 field=r<.33?vec3(.42,.5,.22):r<.6?vec3(.62,.58,.3):r<.8?vec3(.34,.42,.2):vec3(.5,.42,.28);
  vec3 steppe=mix(vec3(.55,.52,.3),vec3(.44,.5,.27),nz);float fm=smoothstep(.62,.5,fbm(vq*.18+3.))*(1.-smoothstep(150.,500.,vh));
  c=mix(steppe,field,fm*.85);c=mix(c,vec3(.18,.28,.14),smoothstep(.58,.66,fbm(vq*1.3+7.))*(1.-smoothstep(900.,1800.,vh)));
  c=mix(c,vec3(.45,.42,.38),smoothstep(.18,.45,sl)+smoothstep(1300.,2000.,vh)*.8);
  c=mix(c,vec3(.94,.96,.98),smoothstep(2300.,2600.,vh+nz*500.)*smoothstep(.75,.45,sl));
  c*=.88+.24*nz;}
 vec3 v=normalize(E-vw);float d=max(dot(n,Sn),0.);vec3 col=c*(vec3(.36,.42,.52)+vec3(1.,.92,.78)*d*.95);
 if(wet>0.){vec3 rf=reflect(-v,n);float fr=.04+.96*pow(1.-max(v.y,0.),5.);col=mix(col,Hz*1.05,fr*.8)+vec3(1.,.9,.7)*pow(max(dot(rf,Sn),0.),300.)*1.5;}
 gl_FragColor=vec4(fog(col,vw),1.);}`);
const pRw=prog(`attribute vec3 p,u;uniform mat4 M,VP;varying vec3 vu,vw;void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vu=u;gl_Position=VP*w;}`,
 `${HP}varying vec3 vu,vw;${FOG}${NOISE}
float bx(float x,float a,float b){return step(a,x)*step(x,b);}
void main(){float x=vu.x,a=vu.y,k=vu.z;float nz=vn(vec2(x,a)*.35)*.5+vn(vec2(x,a)*3.)*.5;vec3 c;
 if(k<.5){c=vec3(.2,.205,.21)*(.85+.3*nz);float a2=min(a,3200.-a);float m=0.;
  m+=bx(abs(x),20.5,21.5)*bx(a,0.,3200.);m+=bx(abs(x),0.,.45)*step(mod(a,60.),36.)*bx(a2,120.,3200.);
  m+=bx(a2,8.,52.)*step(mod(abs(x)-1.,3.6),1.8)*bx(abs(x),2.,19.);m+=bx(a2,300.,322.)*bx(abs(x),4.,11.);m+=bx(a2,390.,450.)*bx(abs(x),6.,10.5);m+=bx(a2,540.,560.)*bx(abs(x),4.,11.);
  c=mix(c,vec3(.92),clamp(m,0.,1.)*.92);c=mix(c,vec3(.12,.12,.12),bx(a2,0.,700.)*bx(abs(x),0.,8.)*.25*nz);}
 else if(k<1.5){c=vec3(.25,.255,.26)*(.85+.3*nz);c=mix(c,vec3(.85,.7,.15),bx(abs(x),0.,.15));}
 else{c=vec3(.6,.6,.58)*(.9+.15*nz);c=mix(c,vec3(.85,.7,.15),bx(mod(x+4.,40.),0.,.15)*.8);}
 vec3 v=normalize(E-vw);float d=max(Sn.y,0.);vec3 col=c*(vec3(.4,.45,.55)+vec3(1.,.92,.78)*d);gl_FragColor=vec4(fog(col,vw),1.);}`);
const pCl=prog(`attribute vec3 p;attribute vec3 u;uniform mat4 VP;varying vec3 vu,vw;void main(){vu=u;vw=p;gl_Position=VP*vec4(p,1.);}`,
 `${HP}varying vec3 vu,vw;uniform sampler2D T;${FOG}void main(){vec4 t=texture2D(T,vu.xy);float m=smoothstep(.5,.3,length(vu.xy-.5));vec3 c=mix(vec3(.66,.7,.78),vec3(1.,.98,.95),smoothstep(.15,.85,1.-vu.y));gl_FragColor=vec4(fog(c,vw),t.a*vu.z*m);}`);
const pPt=prog(`attribute vec3 p;attribute vec4 c;attribute float s;uniform mat4 VP;uniform float K,Mx;varying vec4 vc;varying vec3 vw;void main(){vw=p;vc=c;gl_Position=VP*vec4(p,1.);gl_PointSize=clamp(s*K/gl_Position.w,1.5,Mx);}`,
 `${HP}varying vec4 vc;varying vec3 vw;uniform float G;${FOG}void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;float a=G>.5?pow(1.-r,2.):1.-r;gl_FragColor=vec4(G>.5?vc.rgb:fog(vc.rgb,vw),vc.a*a);}`);
const maxPt=Math.min(256,gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]);
const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
const attr=(pr,n,b,sz,stride=0,off=0)=>{const l=pr.a[n];if(l===undefined||l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,stride,off)};
const quad=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
const setFog=(pr,E,fd,hz,Sn)=>{gl.uniform3fv(pr.u.E,E);gl.uniform3fv(pr.u.Hz,hz);gl.uniform3fv(pr.u.Sn,Sn);gl.uniform1f(pr.u.Fd,fd)};

/* geometry */
const CL={wing:[.82,.84,.86],grey:[.6,.63,.66],fan:[.1,.11,.12],red:[.84,.15,.17],win:[.07,.09,.11],tyre:[.07,.07,.08],metal:[.55,.57,.6],white:[.95,.96,.97]};
function Geo(){this.p=[];this.c=[];this.o=[];this.i=[]}
Geo.prototype.grid=function(rows,closed){const b=this.p.length/3,m=rows[0].length;for(const r of rows)for(const v of r){this.p.push(...v.p);this.c.push(...v.c);this.o.push(...v.o)}
 const m2=closed?m:m-1;for(let i=0;i<rows.length-1;i++)for(let j=0;j<m2;j++){const a=b+i*m+j,bb=b+i*m+(j+1)%m,c=b+(i+1)*m+j,d=b+(i+1)*m+(j+1)%m;this.i.push(a,c,bb,bb,c,d)}};
Geo.prototype.fan=function(ring,center,col,o){const b=this.p.length/3;this.p.push(...center);this.c.push(...col);this.o.push(...o);for(const v of ring){this.p.push(...v);this.c.push(...col);this.o.push(...o)}for(let j=0;j<ring.length;j++)this.i.push(b,b+1+j,b+1+(j+1)%ring.length)};
Geo.prototype.quad=function(v,col,o){const b=this.p.length/3;for(const q of v){this.p.push(...q);this.c.push(...col);this.o.push(...o)}this.i.push(b,b+1,b+2,b,b+2,b+3)};
Geo.prototype.box=function(x0,x1,y0,y1,z0,z1,col,top){const o=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]];F.forEach((f,i)=>this.quad(f,i===4&&top?top:col,o))};
Geo.prototype.tube=function(a,b,r,seg,col,cap){const d=V3.norm(V3.sub(b,a)),t=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=V3.norm(V3.cross(d,t)),w=V3.cross(d,u);const ring=e=>{const out=[];for(let j=0;j<seg;j++){const an=j/seg*Math.PI*2;out.push(V3.add(e,V3.add(V3.mul(u,r*Math.cos(an)),V3.mul(w,r*Math.sin(an)))))}return out};
 const A=ring(a),Bq=ring(b),o=V3.mul(V3.add(a,b),.5);this.grid([A.map(p=>({p,c:col,o:V3.add(a,V3.sub(o,a))})).map((v,j)=>({p:v.p,c:col,o:V3.add(a,V3.mul(d,V3.dot(V3.sub(v.p,a),d)))})),Bq.map(p=>({p,c:col,o:V3.add(b,V3.mul(d,V3.dot(V3.sub(p,b),d)))}))],true);
 if(cap){this.fan(A,a,col,b);this.fan(Bq,b,col,a)}};
Geo.prototype.done=function(){const P=this.p,N=new Float32Array(P.length);for(let k=0;k<this.i.length;k+=3){const[a,b,c]=[this.i[k],this.i[k+1],this.i[k+2]];const pa=[P[a*3],P[a*3+1],P[a*3+2]],e1=V3.sub([P[b*3],P[b*3+1],P[b*3+2]],pa),e2=V3.sub([P[c*3],P[c*3+1],P[c*3+2]],pa),f=V3.cross(e1,e2);for(const x of[a,b,c]){N[x*3]+=f[0];N[x*3+1]+=f[1];N[x*3+2]+=f[2]}}
 for(let v=0;v<P.length/3;v++){let n=V3.norm([N[v*3],N[v*3+1],N[v*3+2]]);const out=V3.sub([P[v*3],P[v*3+1],P[v*3+2]],[this.o[v*3],this.o[v*3+1],this.o[v*3+2]]);if(V3.dot(n,out)<0)n=V3.mul(n,-1);N[v*3]=n[0];N[v*3+1]=n[1];N[v*3+2]=n[2]}
 return{p:buf(new Float32Array(P)),n:buf(N),c:buf(new Float32Array(this.c)),i:buf(new Uint16Array(this.i),gl.ELEMENT_ARRAY_BUFFER),cnt:this.i.length}};
const AFN=10,AF=[];for(let k=AFN;k>=0;k--)AF.push([(1-Math.cos(Math.PI*k/AFN))/2,1]);for(let k=1;k<=AFN;k++)AF.push([(1-Math.cos(Math.PI*k/AFN))/2,-1]);
const yt=(x,t)=>5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4);
function loft(g,stations,cap){const rows=stations.map(s=>{const o=V3.add(s.o,[0,0,s.c*.35]),fl=Math.tan((s.flap||0)*Math.PI/180);return AF.map(([x,sg])=>{const camber=x*(1-x)*.06*s.c;let p=V3.add(V3.add(s.o,[0,0,s.c*x]),V3.mul(s.up,sg*s.c*yt(x,s.t)+camber));if(x>.72&&fl)p=V3.add(p,V3.mul(s.up,-(x-.72)*s.c*fl));if(x<.08&&s.slat)p=V3.add(p,V3.mul(s.up,-(.08-x)*s.c*.5));return{p,c:s.col,o}})});g.grid(rows,true);
 if(cap){const s=stations[stations.length-1],r=rows[rows.length-1],prev=stations[stations.length-2];g.fan(r.map(v=>v.p),V3.add(s.o,[0,0,s.c*.35]),s.col,V3.add(prev.o,[0,0,prev.c*.35]))}}
function lathe(g,rings,seg,colf){const rows=rings.map(r=>{const X=r.x||0,o=[X,r.cy,r.z],out=[];for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2,ca=Math.cos(a);const p=[X+r.r*Math.sin(a),r.cy+(ca>=0?r.yt:r.yb)*ca,r.z];out.push({p,c:colf(a,r),o:r.in?[X+3*r.r*Math.sin(a),r.cy+3*r.yt*ca,r.z]:o})}return out});g.grid(rows,true)}
let mesh=null,gearM=null,ends=[],engs=[],lights=[],span=36,gearClr=3,mainC=[0,-3,0],FLAPQ=-1,yAtt=0,H0=2;
const NOSE={a:[2,.16,.1],b:[1.6,.24,.13],d:[1.8,.12,.12],e:[1.8,.2,.12]};
build=(flapQ)=>{
 if(flapQ!==undefined)FLAPQ=flapQ;
 const pl=PL(),lv=LV[pl.id],[sweep,crr]=SW[pl.id],g=new Geo(),gg=new Geo();span=pl.span;
 const L=pl.len,R=pl.diam/2,H=R*pl.h,z0=-.45*L,[ne,drop,nl]=NOSE[lv.nose];H0=H;
 const TL=c3(lv.tail),BL=c3(lv.belly),ST=lv.stripe?c3(lv.stripe):null,EN=c3(lv.eng);
 const fus=s=>{let r,cy=0,ht=1;if(s<nl){const f=s/nl;r=Math.pow(Math.max(0,1-(1-f)**ne),.5);cy=-drop*H*(1-f)**2}else if(s<.7)r=1;else{const q=(s-.7)/.3;r=1-.84*q**1.25;cy=.5*H*q**1.6}
  if(lv.hump){const b=Math.min(1,Math.max(0,(s-.02)/.08))*(1-Math.min(1,Math.max(0,(s-.25)/.15)));ht=1+.42*b}return{r,cy,ht}};
 const SS=[0,.003,.01,.02,.035,.05,.07,.09,.11,.13,.16,.2,.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.74,.78,.82,.86,.9,.93,.96,.98,1];
 const colF=(a,r)=>{const c=Math.cos(a),s=r.s;if(lv.mask&&s<nl*1.05&&s>nl*.35&&c>.05&&c<.85)return[.08,.09,.1];if(s>.72&&c>.95-(s-.72)*3.2)return TL;if(c<-.38)return BL;if(ST&&c>.02&&c<.13&&s>nl*.6)return ST;return CL.white};
 lathe(g,SS.map(s=>{const f=fus(s);return{s,z:z0+s*L,cy:f.cy,r:Math.max(f.r*R,.03),yt:Math.max(f.r*H*f.ht,.03),yb:Math.max(f.r*H,.03)}}),44,colF);
 const surf=(s,a)=>{const f=fus(s),ca=Math.cos(a);return[f.r*R*Math.sin(a)*1.006,f.cy+(ca>=0?f.r*H*f.ht:f.r*H)*ca*1.006,z0+s*L]};
 const winRow=(s0,s1,ca,pitch)=>{const a=Math.acos(ca);for(const sd of[-1,1])for(let z=s0*L;z<s1*L;z+=pitch){const s=z/L;const c0=surf(s,sd*a),w=.14,h=.2;const nrm=[sd*Math.sin(a),ca,0];const up=[ -sd*ca*0, 1,0];g.quad([[c0[0],c0[1]-h,c0[2]-w],[c0[0],c0[1]+h,c0[2]-w],[c0[0],c0[1]+h,c0[2]+w],[c0[0],c0[1]-h,c0[2]+w]],CL.win,V3.sub(c0,nrm))}};
 winRow(.15,.8,.22,.95);if(lv.dd)winRow(.13,.75,.66,.95);if(lv.hump)winRow(.05,.27,.82,.95);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){const s0=nl*(.5+.1*j),s1=nl*(.5+.1*(j+1))-.002;for(const sd of[-1,1]){const a0=sd*(.35+i*.28),a1=sd*(.35+i*.28+.24);const P4=[surf(s0,a0),surf(s0,a1),surf(s1,a1),surf(s1,a0)].map(p=>[p[0]*1.004,p[1]+.004,p[2]]);if(j===0)g.quad(P4,[.05,.07,.09],[0,0,z0+nl*L])}}
 const b2=pl.span/2,xr=R*.8,yr=-.42*H,zr=z0+.36*L,cr=crr*pl.span,lam=.27,ts=Math.tan(sweep*Math.PI/180),td=Math.tan(pl.dih*Math.PI/180);
 const wy=x=>yr+(x-xr)*td+pl.flex*b2*((x-xr)/(b2-xr))**2,wz=x=>zr+(x-xr)*ts;
 const wc=e=>cr*(1-(1-lam)*e)+(e<.32?cr*.3*(1-e/.32):0);
 ends=[];engs=[];lights=[];const fl=Math.max(0,FLAPQ);
 for(const sd of[-1,1]){
  const devOn=st.tip!=="none"&&!(st.cmp&&sd<0),stn=[];
  for(let i=0;i<=18;i++){const e=i/18,x=xr+e*(b2-xr),sl=td+2*pl.flex*b2*e/(b2-xr),ph=Math.atan(sl);stn.push({o:[sd*x,wy(x),wz(x)],c:wc(e),t:.15-.05*e,up:[-sd*Math.sin(ph),Math.cos(ph),0],col:CL.wing,flap:e<.72?fl:0,slat:fl>0&&e>.1})}
  const tp=stn[stn.length-1];let end=[tp.o[0],tp.o[1],tp.o[2]+tp.c*.8];
  if(devOn){const Lt=.07*pl.span,ct=tp.c,dv=[{...tp,col:CL.red,flap:0,slat:false}];const ph0=Math.atan2(tp.up[0]*-sd,tp.up[1]);
   const add=(dx,dy,dz,k,tx,ty)=>{const T=V3.norm([tx,ty,0]);dv.push({o:[tp.o[0]+sd*dx,tp.o[1]+dy,tp.o[2]+dz],c:ct*k,t:.1,up:[-sd*T[1],T[0],0],col:CL.red})};
   if(st.tip==="hor")for(let k=1;k<=4;k++){const f=k/4;add(Lt*f,Lt*f*Math.tan(ph0),Lt*f*ts*1.1,1-.45*f,1,Math.tan(ph0))}
   if(st.tip==="par")for(let k=1;k<=10;k++){const s=k/10;add(Lt*s,Lt*s*s,Lt*s*ts+Lt*s*s*.55,1-.6*s,1,2*s)}
   if(st.tip==="opt"){const oo=optOf(pl),L2=oo.L,te=Math.tan(oo.th*Math.PI/180);let ze=L2;for(let it=0;it<40;it++){const aa=te/(2*ze);let s=0,pz=0,py=0;for(let k=1;k<=200;k++){const z=ze*k/200,y=aa*z*z;s+=Math.hypot(z-pz,y-py);pz=z;py=y}ze*=L2/s}
    const aa=te/(2*ze);let s=0,pz=0,py=0;for(let k=1;k<=14;k++){const z=ze*k/14,y=aa*z*z;s+=Math.hypot(z-pz,y-py);pz=z;py=y;add(z,y,s*Math.tan(38*Math.PI/180),1-.65*s/L2,1,2*aa*z)}}
   if(st.tip==="ver"){const rb=.22*Lt;for(let k=1;k<=5;k++){const a=-Math.PI/2+k/5*(Math.PI/2-.17);add(rb*Math.cos(a),rb+rb*Math.sin(a),rb*.4*k/5,1-.25*k/5,-Math.sin(a),Math.cos(a))}
    const bx=rb*Math.cos(-.17),by=rb+rb*Math.sin(-.17);for(let k=1;k<=4;k++){const f=k/4;add(bx+Lt*f*Math.sin(.17),by+Lt*f*Math.cos(.17),rb*.4+Lt*f*.75,.75-.33*f,Math.sin(.17),Math.cos(.17))}}
   loft(g,dv,true);const l=dv[dv.length-1];end=[l.o[0],l.o[1],l.o[2]+l.c*.8]}
  loft(g,stn,!devOn);ends.push({sd,p:end,v:devOn?tip().v:1});
  lights.push({p:[tp.o[0]+sd*.3,tp.o[1],tp.o[2]+.2],k:sd<0?"red":"green"},{p:[tp.o[0],tp.o[1],tp.o[2]+tp.c*.9],k:"strobe"});
  for(const e of[.22,.42,.62]){const x=xr+e*(b2-xr),c=wc(e),yy=wy(x)-c*.05,za=wz(x)+c*.45,zb=wz(x)+c*1.25,rr=.012*pl.span;lathe(g,[{x:sd*x,z:za,cy:yy,r:.02,yt:.02,yb:.02},{x:sd*x,z:za+(zb-za)*.3,cy:yy,r:rr,yt:rr*.6,yb:rr},{x:sd*x,z:za+(zb-za)*.8,cy:yy,r:rr*.8,yt:rr*.5,yb:rr*.8},{x:sd*x,z:zb,cy:yy,r:.02,yt:.02,yb:.02}],8,()=>CL.grey)}
  const hs=pl.hs,hz=z0+.86*L,hy=.32*H,hc=.12*L,ht=[];for(let i=0;i<=8;i++){const e=i/8,x=R*.25+e*(hs-R*.25);ht.push({o:[sd*x,hy+x*Math.tan(.12),hz+(x-R*.25)*Math.tan(.6)],c:hc*(1-.62*e),t:.11,up:[-sd*Math.sin(.12),Math.cos(.12),0],col:CL.wing})}loft(g,ht,true);
  const ef=pl.eng[0]===4?[.3,.56]:[pl.id==="b77w"?.31:pl.body==="r"?.3:.34];
  for(const f of ef){const x=xr+f*(b2-xr),D=pl.eng[1]*1.12,Ln=1.75*D,yc=wy(x)-.55*D-.25*D,zf=wz(x)-.42*Ln,X=sd*x,fb=lv.flat?.8:1;
   lathe(g,[{x:X,z:zf+.08*Ln,cy:yc,r:.41*D,yt:.41*D,yb:.41*D*fb,in:1},{x:X,z:zf,cy:yc,r:.47*D,yt:.47*D,yb:.47*D*fb},{x:X,z:zf+.18*Ln,cy:yc,r:.5*D,yt:.5*D,yb:.5*D*fb},{x:X,z:zf+.6*Ln,cy:yc,r:.46*D,yt:.46*D,yb:.46*D*fb},{x:X,z:zf+Ln,cy:yc,r:.32*D,yt:.32*D,yb:.32*D}],28,(a,r)=>r.z<zf+.02*Ln?CL.metal:EN);
   lathe(g,[{x:X,z:zf+Ln*.98,cy:yc,r:.3*D,yt:.3*D,yb:.3*D},{x:X,z:zf+1.12*Ln,cy:yc,r:.2*D,yt:.2*D,yb:.2*D},{x:X,z:zf+1.3*Ln,cy:yc,r:.04*D,yt:.04*D,yb:.04*D}],20,()=>CL.grey);
   const ring=[];for(let j=0;j<24;j++){const a=j/24*Math.PI*2;ring.push([X+.42*D*Math.sin(a),yc+.42*D*Math.cos(a)*(Math.cos(a)<0?fb:1),zf+.1*Ln])}g.fan(ring,[X,yc,zf+.1*Ln],CL.fan,[X,yc,zf+Ln]);
   const sp=[];for(let j=0;j<12;j++){const a=j/12*Math.PI*2;sp.push([X+.1*D*Math.sin(a),yc+.1*D*Math.cos(a),zf+.09*Ln])}g.fan(sp,[X,yc,zf-.02*Ln],[.75,.77,.8],[X,yc,zf+Ln]);
   const pw=.07*D,py0=yc+.4*D,py1=wy(x),pz0=zf+.35*Ln,pz1=wz(x)+wc(f)*.55;const bx=[[X-pw,py0,pz0],[X+pw,py0,pz0],[X+pw,py1,pz0+.3*Ln],[X-pw,py1,pz0+.3*Ln],[X-pw,py0,pz1],[X+pw,py0,pz1],[X+pw,py1,pz1],[X-pw,py1,pz1]];
   const b=g.p.length/3;for(const q of bx){g.p.push(...q);g.c.push(...EN);g.o.push(X,(py0+py1)/2,(pz0+pz1)/2)}[0,1,2,0,2,3,4,5,6,4,6,7,0,1,5,0,5,4,3,2,6,3,6,7,0,3,7,0,7,4,1,2,6,1,6,5].forEach(k=>g.i.push(b+k));
   engs.push([X,yc,zf+1.3*Ln])}
 }
 const fh=pl.fin,fzr=z0+.79*L,fyr=H*.55,fc=.165*L,fn=[];for(let i=0;i<=8;i++){const e=i/8;fn.push({o:[0,fyr+e*fh,fzr+e*fh*Math.tan(.68)],c:fc*(1-.6*e),t:.11,up:[1,0,0],col:TL})}loft(g,fn,true);
 {const e=fn[fn.length-1];lights.push({p:[0,e.o[1]-.3,e.o[2]+e.c*.9],k:"strobe"});}
 lights.push({p:[0,H*1.01*(lv.hump?1:1),z0+.42*L],k:"beacon"},{p:[0,-H*1.01,z0+.55*L],k:"beacon"},{p:[0,.5*H*1.02,z0+L*.999],k:"tail"});
 mesh=g.done();
 /* landing gear */
 const clr=pl.body==="w"?2.5:pl.body==="r"?1.5:1.75,yc0=-(H+clr),wr=pl.body==="w"?.66:.5,ww=pl.body==="w"?.42:.34;gearClr=H+clr;yAtt=-H*.55;
 const wheel=(x,y,z)=>{gg.tube([x-ww/2,y,z],[x+ww/2,y,z],wr,16,CL.tyre,true);gg.tube([x-ww/2-.02,y,z],[x+ww/2+.02,y,z],wr*.5,10,CL.metal,true)};
 const leg=(x,zc,top,wheels)=>{const yw=yc0+wr;gg.tube([x,top,zc],[x,yw,zc],.13*(pl.body==="w"?1.4:1),8,CL.metal,false);for(const[dx,dz]of wheels)wheel(x+dx,yw,zc+dz);if(wheels.length>2)gg.tube([x,yw,zc+Math.min(...wheels.map(w=>w[1]))],[x,yw,zc+Math.max(...wheels.map(w=>w[1]))],.12,8,CL.metal,true)};
 const zm=zr+cr*.62,tW=[[-.5,0],[.5,0]],b4=[[-.62,-.75],[.62,-.75],[-.62,.75],[.62,.75]],b6=[[-.62,-1.45],[.62,-1.45],[-.62,0],[.62,0],[-.62,1.45],[.62,1.45]];
 const gt=lv.gear;
 if(gt==="2")for(const sd of[-1,1])leg(sd*(R*1.05+.9),zm,yr,tW);
 if(gt==="4")for(const sd of[-1,1])leg(sd*(R*1.05+1.6),zm,yr,b4);
 if(gt==="6")for(const sd of[-1,1])leg(sd*(R*1.05+1.9),zm,yr,b6);
 if(gt==="a380")for(const sd of[-1,1]){leg(sd*(R+3.2),zr+cr*.5,yr,b4);leg(sd*R*.55,zr+cr*.78,-H*.6,b6)}
 if(gt==="747")for(const sd of[-1,1]){leg(sd*(R+1.9),zr+cr*.5,yr,b4);leg(sd*R*.5,zr+cr*.78,-H*.6,b4)}
 const zn=z0+.1*L;gg.tube([0,-H*.7,zn],[0,yc0+wr*.8,zn],.1,8,CL.metal,false);for(const dx of[-.33,.33]){const r2=wr*.78;gg.tube([dx-ww/2,yc0+r2,zn],[dx+ww/2,yc0+r2,zn],r2,14,CL.tyre,true)}
 gearM=gg.done();mainC=[0,yc0,zm];
 lights.push({p:[R*1.3,yr-.2,zr-.4],k:"land"},{p:[-R*1.3,yr-.2,zr-.4],k:"land"},{p:[0,-H*.75,zn-.3],k:"land"});
};
/* airport */
const rwG={p:[],u:[],i:[]};{const add=(x0,x1,a0,a1,k,cx)=>{const b=rwG.p.length/3;for(const[x,a]of[[x0,a0],[x1,a0],[x1,a1],[x0,a1]]){rwG.p.push(x,0,-a);rwG.u.push(x-cx,a,k)}rwG.i.push(b,b+1,b+2,b,b+2,b+3)};
 for(let a=0;a<3200;a+=400)add(-22.5,22.5,a,a+400,0,0);add(-201,-179,-60,3260,1,-190);for(const a of[0,800,1600,2400,3200])add(-190,-22.5,a-11,a+11,1,-106);add(-460,-201,900,1900,2,-330);
 rwG.b={p:buf(new Float32Array(rwG.p)),u:buf(new Float32Array(rwG.u)),i:buf(new Uint16Array(rwG.i),gl.ELEMENT_ARRAY_BUFFER),n:rwG.i.length}}
const apG=new Geo();{const glass=[.36,.46,.55],roof=[.78,.79,.8],wall=[.86,.85,.82];apG.box(-560,-470,0,16,-1820,-980,glass,roof);apG.box(-600,-560,0,9,-1700,-1100,wall,roof);apG.box(-500,-490,0,48,-2120,-2110,wall);apG.box(-506,-484,48,55,-2126,-2104,glass,[.3,.32,.35]);
 for(let k=0;k<3;k++)apG.box(-420,-330,0,20,-2700-k*130,-2590-k*130,[.7,.72,.74],[.55,.6,.62]);for(let k=0;k<4;k++)apG.tube([-650+k*28,0,-600],[-650+k*28,12,-600],10,14,[.88,.88,.86],true);
 for(let a=200;a<3200;a+=60)for(const sd of[-1,1])apG.box(sd*23.2-.25,sd*23.2+.25,0,.5,-a-.25,-a+.25,[.9,.85,.5]);}
const apM=apG.done();
const ct=document.createElement("canvas");ct.width=ct.height=128;{const x=ct.getContext("2d");let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let k=0;k<22;k++){const px=24+r()*80,py=40+r()*50,rr=14+r()*26;const gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=gr;x.fillRect(0,0,128,128)}}
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ct);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
/* terrain grid */
const TN=150,tg=new Float32Array(TN*TN*2),ti=[];for(let i=0;i<TN;i++)for(let j=0;j<TN;j++){tg[(i*TN+j)*2]=j/(TN-1)*2-1;tg[(i*TN+j)*2+1]=i/(TN-1)*2-1}for(let i=0;i<TN-1;i++)for(let j=0;j<TN-1;j++){const a=i*TN+j;ti.push(a,a+TN,a+1,a+1,a+TN,a+TN+1)}
const tB=buf(tg),tI=buf(new Uint16Array(ti),gl.ELEMENT_ARRAY_BUFFER);
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const CN=220;let clouds=[];
const PN=9000,pts=[],pBuf=gl.createBuffer(),pData=new Float32Array(PN*8);
const VP0={back:[0,.13,1.25],side:[Math.PI/2,.05,1.45],top:[.3,1.0,1.75],tip:[1.45,-.1,.36],cock:[0,0,1],ground:[0,0,1]};
const cam={yaw:0,pitch:.13,dist:1.25,tyaw:0,tpitch:.13,tdist:1.25,tgt:[0,0,0]};
setView=v=>{st.view=v;const[a,b,c]=VP0[v];cam.tyaw=a;cam.tpitch=b;cam.tdist=c};
let sv=200;const cBuf=gl.createBuffer(),cData=new Float32Array(CN*6*6);
resetWorld=()=>{sv=200;pts.length=0;clouds=Array.from({length:CN},()=>({x:(rnd()*2-1)*9000,a:sv-3000+rnd()*16000,alt:1700+rnd()*1700,s:220+rnd()*520}))};
resetWorld();
let drag=null;
cv.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",e=>{if(!drag)return;cam.tyaw-=(e.clientX-drag[0])*.006;cam.tpitch=Math.max(-.35,Math.min(1.45,cam.tpitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY]});
for(const ev of["pointerup","pointercancel"])cv.addEventListener(ev,()=>{drag=null});
cv.addEventListener("wheel",e=>{e.preventDefault();cam.tdist=Math.max(.2,Math.min(4,cam.tdist*Math.exp(e.deltaY*.001)))},{passive:false});
build(15);setView("back");cam.yaw=cam.tyaw;cam.pitch=cam.tpitch;cam.dist=cam.tdist;
let last=performance.now(),acc=0,pitchS=0,gearS=1,spawnV=0,spawnC=0,T=0,prevDist=null;
const Sn=V3.norm([.5,.5,.7]),HZ=[.76,.81,.86],ZN=[.24,.45,.74];
const vis=a=>a<1500?a:1500+(a-1500)*.3;
const LC={red:[1,.15,.12],green:[.2,1,.35],strobe:[1,1,1],beacon:[1,.1,.08],tail:[1,1,1],land:[1,.97,.88]};
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 if(st.fly&&st.p<1){st.p=Math.min(1,st.p+dt/st.dur);acc+=dt;if(acc>.1||st.p>=1){acc=0;if(st.p>=1)st.fly=false;ui()}}
 const s=at(P,st.p);
 if(prevDist===null||s.dist<prevDist-1)prevDist=s.dist;
 const dd=Math.max(0,s.dist-prevDist);prevDist=s.dist;sv+=Math.min(dd,1100*dt);if(s.ground||s.alt<400)sv+=dd-Math.min(dd,1100*dt);
 const fq=s.flap>=25?30:s.flap>=10?15:s.flap>0?5:0;if(fq!==FLAPQ)build(fq);
 const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 gl.viewport(0,0,cv.width,cv.height);
 pitchS+=(s.pitch-pitchS)*Math.min(1,dt*(s.ground?4:1.2));gearS+=((s.gear?1:0)-gearS)*Math.min(1,dt*1.5);
 const air=!s.ground,mo=rm?0:1,bank=air?mo*(Math.sin(T*.23)*.025+Math.sin(T*1.7)*.004):0,pt=pitchS+(air?mo*Math.sin(T*1.3)*.003:0);
 const cp=Math.cos(pt),sp=Math.sin(pt),cb=Math.cos(bank),sb=Math.sin(bank);
 const M=[cb,sb,0,0,-sb*cp,cb*cp,sp,0,sb*sp,-cb*sp,cp,0,0,0,0,1],Nm=new Float32Array([M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10]]);
 const ya=Math.min(...[[mainC[0],mainC[1],mainC[2]],[0,mainC[1],-.45*PL().len+.1*PL().len]].map(q=>xf(M,q)[1]));
 const yG=(s.ground?ya:Math.min(ya,-gearClr))-vis(s.alt)+(air?mo*Math.sin(T*.9)*.25:0);
 for(const k of["yaw","pitch","dist"])cam[k]+=(cam["t"+k]-cam[k])*Math.min(1,dt*3.5);
 const tipW=xf(M,ends.find(e=>e.sd>0).p),tg=st.view==="tip"?tipW:[0,0,0];cam.tgt=cam.tgt.map((v,i)=>v+(tg[i]-v)*Math.min(1,dt*3));
 const aspect=cv.width/cv.height;let E,C,up=[0,1,0],fov=.72;
 const aArr=s.dTD<40000?sv+s.dTD-350:-1e9;
 if(st.view==="cock"){const L=PL().len;E=xf(M,[0,H0*.32,-.45*L+.35]);C=xf(M,[0,H0*.32-6,-.45*L-120]);up=[M[4],M[5],M[6]];fov=1.0}
 else if(st.view==="ground"){let ga,gx=-280,gh=30;if(st.p<FA)ga=1700;else if(aArr>-1e8&&s.alt<1500)ga=aArr+1500;else{ga=sv+4000;gx=-1500;gh=600}
  E=[gx,yG+gh,sv-ga];C=[0,0,0];const d=Math.hypot(E[0],E[1],E[2]);fov=Math.max(.04,Math.min(.9,2*Math.atan(span*1.1/d)))}
 else{const D=cam.dist*span*Math.max(1,1.45/aspect);C=cam.tgt;E=V3.add(C,[D*Math.sin(cam.yaw)*Math.cos(cam.pitch),D*Math.sin(cam.pitch),D*Math.cos(cam.yaw)*Math.cos(cam.pitch)]);if(E[1]<yG+1.6)E[1]=yG+1.6}
 const near=st.view==="cock"?.3:st.view==="ground"?5:.8;
 const Pm=persp(fov,aspect,near,90000),Vm=look(E,C,up),VPm=mm(Pm,Vm),IVP=inv(VPm);
 const av=vis(s.alt),fdT=5500+av*5;
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.useProgram(pSky.p);attr(pSky,"q",quad,2);gl.uniformMatrix4fv(pSky.u.IVP,false,IVP);gl.uniform3fv(pSky.u.E,E);gl.uniform3fv(pSky.u.Sn,Sn);gl.uniform3fv(pSky.u.Zn,ZN);gl.uniform3fv(pSky.u.Hz,HZ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 /* terrain */
 gl.useProgram(pTer.p);attr(pTer,"g",tB,2);gl.uniformMatrix4fv(pTer.u.VP,false,VPm);setFog(pTer,E,fdT,HZ,Sn);
 gl.uniform1f(pTer.u.R,16000+av*7);gl.uniform1f(pTer.u.Sv,sv);gl.uniform1f(pTer.u.Yg,yG);gl.uniform2f(pTer.u.C,Math.round(E[0]/50)*50,Math.round(E[2]/50)*50);gl.uniform2f(pTer.u.AIR,1.6,aArr>-1e8?(aArr+1600)/1000:-1e6);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tI);gl.drawElements(gl.TRIANGLES,ti.length,gl.UNSIGNED_SHORT,0);
 /* airports */
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-4,-4);
 const airs=[0];if(aArr>-1e8)airs.push(aArr);
 gl.useProgram(pRw.p);gl.uniformMatrix4fv(pRw.u.VP,false,VPm);setFog(pRw,E,fdT,HZ,Sn);attr(pRw,"p",rwG.b.p,3);attr(pRw,"u",rwG.b.u,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,rwG.b.i);
 for(const a0 of airs){const z=sv-a0;if(Math.abs(z)>60000)continue;gl.uniformMatrix4fv(pRw.u.M,false,T4(0,yG+.15,z));gl.drawElements(gl.TRIANGLES,rwG.b.n,gl.UNSIGNED_SHORT,0)}
 gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.useProgram(pMesh.p);gl.uniformMatrix4fv(pMesh.u.VP,false,VPm);setFog(pMesh,E,fdT,HZ,Sn);
 const drawM=(m,Mx,Nx)=>{gl.uniformMatrix4fv(pMesh.u.M,false,Mx);gl.uniformMatrix3fv(pMesh.u.N,false,Nx);attr(pMesh,"p",m.p,3);attr(pMesh,"n",m.n,3);attr(pMesh,"c",m.c,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.drawElements(gl.TRIANGLES,m.cnt,gl.UNSIGNED_SHORT,0)};
 for(const a0 of airs){const z=sv-a0;if(Math.abs(z)>60000)continue;drawM(apM,T4(0,yG,z),I3)}
 setFog(pMesh,E,fdT*4,HZ,Sn);drawM(mesh,M,Nm);
 if(gearS>.04){const ga=gearS;const G=mm(M,mm(T4(0,yAtt,0),mm([1,0,0,0,0,ga,0,0,0,0,1,0,0,0,0,1],T4(0,-yAtt,0))));drawM(gearM,G,Nm)}
 /* clouds */
 const Rv=[Vm[0],Vm[4],Vm[8]],Uv=[Vm[1],Vm[5],Vm[9]];
 for(const c of clouds){if(sv-c.a>3500){c.a+=16000;c.x=(rnd()*2-1)*9000}}
 const cs=clouds.map(c=>{const p=[c.x,yG+vis(c.alt),sv-c.a];return{c,p,d:V3.dot(V3.sub(p,E),V3.sub(p,E))}}).sort((a,b)=>b.d-a.d);
 let k=0;for(const{c,p}of cs){const r=V3.mul(Rv,c.s),u=V3.mul(Uv,c.s*.42),al=Math.min(1,Math.abs(p[1]-E[1])/120+.2);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const q=V3.add(p,V3.add(V3.mul(r,a),V3.mul(u,b)));cData.set([q[0],q[1],q[2],(a+1)/2,1-(b+1)/2,al],k);k+=6}}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.useProgram(pCl.p);gl.bindBuffer(gl.ARRAY_BUFFER,cBuf);gl.bufferData(gl.ARRAY_BUFFER,cData,gl.DYNAMIC_DRAW);attr(pCl,"p",cBuf,3,24,0);attr(pCl,"u",cBuf,3,24,12);
 gl.uniformMatrix4fv(pCl.u.VP,false,VPm);setFog(pCl,E,fdT*1.4,HZ,Sn);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(pCl.u.T,0);
 gl.drawArrays(gl.TRIANGLES,0,CN*6);
 /* vortices, contrails, lights */
 const vr=12,life=2.2;
 if(air&&s.alt>3){spawnV+=dt*900;while(spawnV>=1){spawnV--;for(const e of ends){if(rnd()>e.v*e.v)continue;pts.push({t:rnd()*dt,o:xf(M,e.p),sd:e.sd,v:e.v,th:rnd()*6.283,l:life,k:0})}}}else spawnV=0;
 if(s.alt>7800){spawnC+=dt*140;while(spawnC>=1){spawnC--;for(const q of engs)pts.push({t:rnd()*dt,o:xf(M,[q[0],q[1],q[2]+4]),k:1,l:3.5,d:V3.norm([rnd()-.5,rnd()-.5,0])})}}
 while(pts.length>PN-40)pts.shift();
 for(let i=pts.length-1;i>=0;i--){pts[i].t+=dt;if(pts[i].t>pts[i].l)pts.splice(i,1)}
 let n=0;for(const q of pts){const t=q.t,f=t/q.l;let x,y,z,sz,a;
  if(q.k===0){const r=span*.02*q.v*q.v*(.4+f*1.2),th=q.th+q.sd*4.2*t;x=q.o[0]+r*Math.cos(th)-q.sd*t*.5;y=q.o[1]-1.1*t+r*Math.sin(th);z=q.o[2]+vr*t;sz=.18+t*.22;a=.75*q.v*(1-f)*Math.min(1,t*10)}
  else{x=q.o[0]+q.d[0]*t*.35;y=q.o[1]-.3*t+q.d[1]*t*.35;z=q.o[2]+vr*t;sz=.45+t*.8;a=.12*(1-f)*Math.min(1,t*3)}
  pData.set([x,y,z,1,1,1,a,sz],n*8);n++}
 gl.useProgram(pPt.p);gl.uniformMatrix4fv(pPt.u.VP,false,VPm);gl.uniform1f(pPt.u.K,cv.height/(2*Math.tan(fov/2)));gl.uniform1f(pPt.u.Mx,maxPt);setFog(pPt,E,fdT*2,HZ,Sn);
 const drawPts=cnt=>{gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferData(gl.ARRAY_BUFFER,pData.subarray(0,cnt*8),gl.DYNAMIC_DRAW);attr(pPt,"p",pBuf,3,32,0);attr(pPt,"c",pBuf,4,32,12);attr(pPt,"s",pBuf,1,32,28);gl.drawArrays(gl.POINTS,0,cnt)};
 if(n){gl.uniform1f(pPt.u.G,0);drawPts(n)}
 n=0;const ph=T%1.2,bc=T%1;for(const l of lights){let on=1,sz=.9;if(l.k==="strobe"){on=ph<.06||(ph>.14&&ph<.2)?1:0;sz=2.2}if(l.k==="beacon"){on=bc<.12?1:0;sz=1.6}if(l.k==="land"){on=gearS>.5?1:0;sz=2.6}if(!on)continue;const c=LC[l.k],p=xf(M,l.p);pData.set([p[0],p[1],p[2],c[0],c[1],c[2],.95,sz],n*8);n++}
 if(n){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.uniform1f(pPt.u.G,1);drawPts(n)}
 gl.depthMask(true);gl.disable(gl.BLEND);
 for(const pr of[pCl,pPt,pMesh,pSky,pTer,pRw])for(const l of Object.values(pr.a))if(l>=0)gl.disableVertexAttribArray(l);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
$("plane").value=st.plane;checkRange();ui();

/* раздел «Новая законцовка»: график и чертежи */
{
const CUR={A320:[[0.0, -4.857], [4.0, -4.856], [8.0, -4.852], [12.0, -4.843], [16.0, -4.83], [20.0, -4.812], [24.0, -4.789], [28.0, -4.761], [32.0, -4.727], [36.0, -4.686], [40.0, -4.637], [44.0, -4.579], [48.0, -4.51], [52.0, -4.429], [56.0, -4.331], [60.0, -4.213], [64.0, -4.07], [68.0, -3.896], [72.0, -3.683], [76.0, -3.421], [78.0, -3.268], [80.0, -3.098], [84.0, -2.703], [88.0, -2.241]],B737:[[0.0, -4.892], [4.0, -4.892], [8.0, -4.888], [12.0, -4.879], [16.0, -4.867], [20.0, -4.85], [24.0, -4.828], [28.0, -4.8], [32.0, -4.767], [36.0, -4.727], [40.0, -4.679], [44.0, -4.622], [48.0, -4.555], [52.0, -4.473], [56.0, -4.375], [60.0, -4.257], [64.0, -4.114], [68.0, -3.94], [72.0, -3.726], [76.0, -3.463], [78.0, -3.309], [80.0, -3.139], [84.0, -2.743], [88.0, -2.279]]};
const DW=[{k:"A320",name:"Airbus A320",a:2.488,th:78,r:945,h:2224,c0:1392,c1:487,d:3.75,p:-3.27,m:336},{k:"B737",name:"Boeing 737-800",a:3.51,th:80,r:808,h:2291,c0:1210,c1:424,d:4.5,p:-3.14,m:296}];
const f2=x=>x.toLocaleString("ru-RU",{maximumFractionDigits:2,minimumFractionDigits:2});
const sv=document.getElementById("optChart");
const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const m={l:52,r:16,t:14,b:44},X=t=>m.l+(t/90)*(W-m.l-m.r),Y=v=>m.t+(v+5.2)/(5.2-1.9)*-1*(H-m.t-m.b)+(H-m.t-m.b)*0+0;
 const y0=v=>m.t+((-1.9)-v)/((-1.9)-(-5.2))*(H-m.t-m.b);let s="";
 s+=`<rect x="${X(0)}" y="${m.t}" width="${X(78)-X(0)}" height="${H-m.t-m.b}" fill="var(--soft)"/>`;
 s+=`<text x="${X(39)}" y="${m.t+22}" text-anchor="middle" fill="var(--muted)">${W<520?"размах > 36 м":"здесь размах больше 36 м"}</text>`;
 for(const v of[-5,-4,-3,-2]){s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y0(v)}" y2="${y0(v)}" stroke="var(--line)"/><text x="${m.l-8}" y="${y0(v)+4}" text-anchor="end">${v}%</text>`}
 for(const t of(W<520?[0,30,60,90]:[0,15,30,45,60,75,90]))s+=`<text x="${X(t)}" y="${H-m.b+18}" text-anchor="middle">${t}°</text>`;
 s+=`<text x="${(m.l+W-m.r)/2}" y="${H-6}" text-anchor="middle" fill="var(--muted)">угол наклона на конце законцовки θ</text>`;
 const L=[["A320","var(--red)"],["B737","var(--pen)"]];
 for(const[k,col]of L){const d=CUR[k];s+=`<polyline fill="none" stroke="${col}" stroke-width="2.6" points="${d.map(p=>X(p[0])+","+y0(p[1])).join(" ")}"/>`;const o=DW.find(x=>x.k===k);s+=`<circle cx="${X(o.th)}" cy="${y0(o.p)}" r="6" fill="${col}"/>`}
 s+=`<circle cx="${X(56)}" cy="${y0(-4.78)-4}" r="5" fill="var(--red)"/><text x="${X(56)+10}" y="${y0(-4.78)}" fill="var(--red)" font-weight="600">A320: θ = 78°, −3,27%</text>`;
 s+=`<circle cx="${X(56)}" cy="${y0(-5.05)-4}" r="5" fill="var(--pen)"/><text x="${X(56)+10}" y="${y0(-5.05)}" fill="var(--pen)" font-weight="600">737: θ = 80°, −3,14%</text>`;
 s+=`<text x="${X(2)}" y="${y0(-4.25)}" fill="var(--muted)">${W<520?"горизонтальная −4,9%":"горизонтальная: −4,9%, но не помещается"}</text>`;
 sv.innerHTML=s};
const roOpt=new ResizeObserver(draw);roOpt.observe(sv);draw();
document.getElementById("dwgs").innerHTML=DW.map(o=>{const sc=.07,pts=[];const ze=o.r/1000,aa=o.a;for(let i=0;i<=40;i++){const z=ze*i/40;pts.push([z*1000,aa*z*z*1000])}
 const x0=40,y0b=196,P=pts.map(([z,y])=>`${x0+60+z*sc},${y0b-y*sc}`).join(" ");const ex=x0+60+o.r*sc,ey=y0b-o.h*sc;
 return `<div class="dwg"><h3>${o.name}</h3><svg viewBox="0 0 270 230" role="img" aria-label="Вид спереди законцовки ${o.name}">
 <line x1="${x0-34}" y1="${y0b+4}" x2="${x0+60}" y2="${y0b}" stroke="var(--ink)" stroke-width="6"/><text x="${x0-30}" y="${y0b+24}">конец крыла</text>
 <polyline points="${P}" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round"/>
 <line x1="${x0+60}" y1="${ey-12}" x2="${ex}" y2="${ey-12}" stroke="var(--muted)"/><text x="${(x0+60+ex)/2}" y="${ey-17}" text-anchor="middle">${o.r} мм</text>
 <line x1="${ex+16}" y1="${y0b}" x2="${ex+16}" y2="${ey}" stroke="var(--muted)"/><text x="${ex+22}" y="${(y0b+ey)/2}">${o.h} мм</text>
 <line x1="${ex}" y1="18" x2="${ex}" y2="${y0b+8}" stroke="var(--muted)" stroke-dasharray="3 3"/><text transform="translate(${ex-5} ${y0b-6}) rotate(-90)" fill="var(--muted)">граница 36 м</text></svg>
 <dl><dt>Форма</dt><dd>Y = ${f2(o.a)}·z²</dd><dt>Угол на конце</dt><dd>${o.th}°</dd><dt>Хорда у корня / конца</dt><dd>${o.c0} / ${o.c1} мм</dd><dt>Угол установки</dt><dd>+${f2(o.d)}°</dd><dt>Длина по дуге</dt><dd>2 500 мм</dd><dt>Тяга</dt><dd>${f2(o.p)}%</dd><dt>Масса</dt><dd>+${o.m} кг</dd></dl></div>`}).join("");
}
