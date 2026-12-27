'use strict';
const VER='1.0';
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],DS=['dom','lun','mar','mié','jue','vie','sáb'];
const bon=f=>{const d=aF(f);return DS[d.getDay()]+' '+d.getDate()+' de '+MES[d.getMonth()]};
const num=(n,d=1)=>Number(n||0).toLocaleString('es-CO',{maximumFractionDigits:d});
const base=()=>({v:1,ts:0,resp:0,cfg:{nombre:'',ciclo:28,dura:5,horm:false,inicios:[],km:10,pag:20,libros:12,hora:'19:00'},dias:{},ent:[],
  ing:{ini:null,dias:{},vocab:[],propios:[],nDic:0,nLec:0,nSpk:0,nEsc:0},libros:[],habs:[{id:'agua',n:'Tomar agua'},{id:'dormir',n:'Dormir 7 horas o más'}],ku:{}});
const junta=o=>{const b=base();return{...b,...o,cfg:{...b.cfg,...(o.cfg||{})},ing:{...b.ing,...(o.ing||{})}}};
let S=base(),U={tab:'hoy',f:iso(),mes:iso().slice(0,7)};
/* ---------- Guardado: IndexedDB + copia en localStorage ---------- */
let db=null,tG=0,sucio=false;
const abre=()=>new Promise((r,x)=>{const q=indexedDB.open('lila',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
const kv=(m,f)=>new Promise((r,x)=>{const t=db.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>r(q.result);t.onerror=()=>x(t.error)});
function escribe(){clearTimeout(tG);if(!sucio)return;sucio=false;const j=JSON.stringify(S);let ok=false;try{localStorage.setItem('lila',j);ok=true}catch(e){}
  if(db)kv('readwrite',s=>s.put(j,'S')).catch(()=>{if(!ok)avisa('No se pudo guardar. Descarga una copia en Respaldo.')});else if(!ok)avisa('No se pudo guardar. Descarga una copia en Respaldo.')}
function guarda(){S.ts=Date.now();sucio=true;clearTimeout(tG);tG=setTimeout(escribe,250)}
async function carga(){let a=null,b=null;try{a=JSON.parse(localStorage.getItem('lila'))}catch(e){}
  try{db=await abre();const t=await kv('readonly',s=>s.get('S'));if(t)b=JSON.parse(t);navigator.storage?.persist?.().catch(()=>{})}catch(e){}
  const m=[a,b].filter(Boolean).sort((x,y)=>(y.ts||0)-(x.ts||0))[0];if(m)S=junta(m)}
let tA;function avisa(t){const a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(tA);tA=setTimeout(()=>a.hidden=true,3600)}
const dia=f=>S.dias[f]||(S.dias[f]={});
/* ---------- Navegación ---------- */
const TABS=[['hoy','Hoy','<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C8 7 9 3 12 2.5 15 3 16 7 12 9.6zM14.4 12c2.6-4 6.600-3 7.100 0-.5 3-4.500 4-7.100 0zM12 14.400c4 2.600 3 6.600 0 7.100-3-.5-4-4.500 0-7.100zM9.600 12c-2.600 4-6.600 3-7.100 0 .5-3 4.500-4 7.100 0z"/>'],
['ciclo','Ciclo','<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>'],
['mover','Ejercicio','<path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/>'],
['ing','Inglés','<path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>'],
['libros','Lectura','<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>'],
['resp','Respaldo','<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M4 16v4h16v-4"/>']];
function nav(){$('nav').innerHTML=TABS.map(t=>`<button data-a="tab" data-v="${t[0]}" ${U.tab===t[0]?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg>${t[1]}</button>`).join('')}
const V={};
function pinta(arriba){const h=iso();if(U.hoy!==h){U.hoy=h;U.f=h}nav();$('app').innerHTML=V[U.tab]();if(arriba)scrollTo(0,0);despues()}
function despues(){const n=$('nivelv');if(!n&&mic)paraMic()}
const cab=(t,x='')=>`<div class="top"><h1>${t}</h1>${x}</div>`;
const barraIng=()=>{const d=S.ing.dias[iso()]||{};if(d.listo||U.tab==='ing')return'';const m=metaIng(S,iso());return`<button class="pend" data-a="tab" data-v="ing"><span>Faltan ${Math.max(1,m-Math.floor(segI(d)/60))} min de inglés hoy</span><span>Estudiar</span></button>`};
/* ---------- HOY ---------- */
function avance(f){const d=S.dias[f]||{},i=S.ing.dias[f];const pg=S.libros.reduce((a,l)=>a+(l.ses||[]).filter(s=>s.f===f).reduce((x,s)=>x+s.p,0),0);
  return{ciclo:d.c?1:0,mover:S.ent.some(e=>e.f===f)||d.desc?1:0,ing:i&&i.listo?1:Math.min(.95,segI(i)/((i&&i.meta||60)*60)),libros:Math.min(1,pg/S.cfg.pag),pg}}
function flor(a,chica){const P=[['ciclo',0,'#F5B8CB','#FDEBF1','Ciclo'],['mover',90,'#A9DBC1','#E3F4EB','Ejercicio'],['ing',180,'#A98FE0','#E9DFFA','Inglés'],['libros',270,'#F6D27C','#FDF2D3','Lectura']];
  const d='M0 -14C-46 -40 -52 -104 0 -122 52 -104 46 -40 0 -14z',pos={ciclo:[0,-72],mover:[72,5],ing:[0,84],libros:[-72,5]};
  return`<svg class="flor" viewBox="-130 -130 260 260" role="img" aria-label="Flor del día: cada pétalo es un hábito" ${chica?'style="width:100%"':''}>${P.map(p=>`<g ${chica?'':`data-a="tab" data-v="${p[0]}" role="button" tabindex="0" aria-label="${p[4]}: ${Math.round(a[p[0]]*100)} %"`}><g transform="rotate(${p[1]})"><path d="${d}" fill="${p[3]}" ${chica?'stroke="#D9C8F3" stroke-width="3"':''}/><path class="in" d="${d}" fill="${p[2]}" style="transform:scale(${a[p[0]].toFixed(2)})"/></g>${chica?'':`<text x="${pos[p[0]][0]}" y="${pos[p[0]][1]}" text-anchor="middle" font-size="15" font-weight="750" fill="#3A2D5C">${p[4]}</text>`}</g>`).join('')}<circle r="15" fill="#fff"/><circle r="8" fill="#F6D27C"/></svg>`}
V.hoy=()=>{const h=iso(),a=avance(h),R=resumenCiclo(S,h),f=faseDe(S,h,R,h),A=alertas(S,h).filter(x=>x.nivel!=='ojo');const d=S.dias[h]||{};
  const k=f?(S.cfg.horm&&f.k!=='men'?'hor':f.k):null,H=new Date().getHours();
  return cab((H<12?'Buenos días':H<19?'Buenas tardes':'Buenas noches')+(S.cfg.nombre?', '+E(S.cfg.nombre):''),`<span class="s">${bon(h)}</span>`)+barraIng()+
  A.map(alH).join('')+flor(a)+
  `<p class="s" style="text-align:center;margin:4px 0 16px">${[a.ciclo,a.mover,a.ing,a.libros].filter(x=>x>=1).length} de 4 pétalos llenos.${[a.ciclo,a.mover,a.ing,a.libros].every(x=>x>=1)?' Día completo.':' Toca uno para llenarlo.'}</p>`+
  (f?`<button class="bl" data-a="tab" data-v="ciclo"><span class="pt" style="background:${FASES[k].c}">${f.n}</span><span>${FASES[k].n}<small>${S.cfg.horm?'Día '+f.n+' desde el último sangrado':f.k==='ret'?f.tarde+(f.tarde===1?' día':' días')+' de retraso':'Próximo periodo: '+bon(R.prox)}</small></span></button>`:
   `<button class="bl" data-a="tab" data-v="ciclo"><span class="pt" style="background:${FASES.men.c}">1</span><span>Configura tu ciclo<small>Escribe cuándo empezó tu último periodo</small></span></button>`)+
  `<div class="c"><h2>Hábitos del día</h2>${S.habs.map(x=>`<label class="chk"><input type="checkbox" data-c="hab" data-v="${x.id}" ${d.h&&d.h[x.id]?'checked':''}><span class="x">${E(x.n)}</span></label>`).join('')}
  <details><summary>Agregar o quitar hábitos</summary><form data-s="hab" class="fila"><input name="n" class="x" placeholder="Nuevo hábito" aria-label="Nuevo hábito" required maxlength="50"><button class="pri">Agregar</button></form>${S.habs.map(x=>`<div class="fila entre"><span>${E(x.n)}</span><button class="pl" data-a="qhab" data-v="${x.id}">Quitar</button></div>`).join('')}</details></div>
  <div class="c"><h2>Últimos 7 días</h2><div class="fila" style="gap:4px">${[6,5,4,3,2,1,0].map(n=>{const g=mas(h,-n);return`<div style="flex:1;text-align:center" class="s">${flor(avance(g),1)}${DS[aF(g).getDay()]}</div>`}).join('')}</div></div>`};
const alH=x=>`<div class="al ${x.nivel}"><b>${x.t}</b><p>${x.x}</p></div>`;
/* ---------- CICLO ---------- */
const fertil=(R,h)=>{let a=null,b=null;for(let i=-6;i<R.L+8;i++){const f=mas(h,i),z=faseDe(S,f,R,h);if(z&&z.fertil){a=a||f;b=f}else if(a){if(b>=h)break;a=b=null}}return a&&b?aF(a).getDate()+' '+MES[aF(a).getMonth()].slice(0,3)+' a '+aF(b).getDate()+' '+MES[aF(b).getMonth()].slice(0,3):''};
const chips=(campo,ops,val,multi)=>`<div class="chips">${ops.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];const on=multi?(val||[]).includes(v):val===v;return`<button type="button" class="chip ${on?'on':''}" aria-pressed="${on}" data-a="cic" data-k="${campo}" data-v="${E(v)}" ${multi?'data-m="1"':''}>${E(t)}</button>`}).join('')}</div>`;
function rueda(R,f){const L=Math.max(f.L||R.L,f.n),r=88,cx=2*Math.PI*r,q=n=>(n/L);let ar=[];const ov=f.ov||Math.max(R.D+2,R.L-14);
  const seg=S.cfg.horm?[['men',0,R.D],['hor',R.D,L]]:[['men',0,R.D],['fol',R.D,ov-2],['ovu',ov-2,ov+1],['lut',ov+1,R.L]];if(f.k==='ret')seg.push(['ret',R.L,L]);
  ar=seg.map(s=>`<circle r="${r}" fill="none" stroke="${FASES[s[0]].c}" stroke-width="26" stroke-dasharray="${Math.max(0,q(s[2]-s[1])*cx-3)} ${cx}" transform="rotate(${q(s[1])*360-90})"/>`).join('');
  const an=(q(f.n-.5)*360-90)*Math.PI/180;const k=S.cfg.horm&&f.k!=='men'?'hor':f.k;
  return`<svg viewBox="-112 -112 224 224" style="display:block;width:min(74%,250px);margin:0 auto 12px" role="img" aria-label="Día ${f.n} del ciclo, ${FASES[k].n}">${ar}<circle cx="${Math.cos(an)*r}" cy="${Math.sin(an)*r}" r="16" fill="#fff" stroke="#3A2D5C" stroke-width="4"/><text text-anchor="middle" y="-14" font-size="15" fill="#6A5D8C" font-weight="650">Día</text><text text-anchor="middle" y="28" font-size="46" font-weight="800" fill="#3A2D5C">${f.n}</text></svg>`}
V.ciclo=()=>{const h=iso(),R=resumenCiclo(S,h),f=faseDe(S,h,R,h);const A=alertas(S,h);
  if(!R.ult)return cab('Ciclo')+`<form class="c rosa" data-s="inicio"><h2>Empecemos</h2><label for="ui">¿Qué día empezó tu último periodo?</label><input id="ui" name="u" type="date" max="${h}" required>
   <div class="dos"><div><label for="uc">Tu ciclo dura (días)</label><input id="uc" name="c" type="number" min="15" max="90" value="28" inputmode="numeric" required></div><div><label for="ud">Sangrado (días)</label><input id="ud" name="d" type="number" min="1" max="12" value="5" inputmode="numeric" required></div></div>
   <label class="chk" style="margin-top:10px"><input type="checkbox" name="h">Uso anticonceptivo hormonal</label><button class="pri an" style="margin-top:8px">Empezar</button><p class="s" style="margin:12px 0 0">El ciclo se cuenta del primer día de un periodo al primer día del siguiente. Si no lo sabes, deja 28: la app lo ajusta con tus registros.</p></form>`+cicForm(U.f)+fuentes();
  const k=S.cfg.horm&&f.k!=='men'?'hor':f.k,F=FASES[k];
  return cab('Ciclo')+A.map(alH).join('')+`<div class="c">${rueda(R,f)}<h2 style="text-align:center;color:${F.d}">${F.n}</h2><p style="text-align:center">${F.q}</p>
  ${S.cfg.horm?'':`<div class="tri" style="text-align:center"><div><small>Próximo periodo</small><br><b>${f.k==='ret'?'Pendiente':aF(R.prox).getDate()+' '+MES[aF(R.prox).getMonth()].slice(0,3)}</b></div><div><small>Ciclo promedio</small><br><b>${R.L} días</b></div><div><small>Sangrado</small><br><b>${R.D} días</b></div></div>${(o=>o?`<p class="s" style="margin:12px 0 0;text-align:center">Ventana fértil estimada: ${o}</p>`:'')(fertil(R,h))}`}</div>
  <div class="c" style="background:${F.c}55"><h3>Qué anotar en esta etapa</h3><ul>${F.a.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Recomendaciones</h3><ul>${F.r.map(x=>`<li>${x}</li>`).join('')}</ul><details><summary>Qué es común sentir</summary><ul>${F.s.map(x=>`<li>${x}</li>`).join('')}</ul></details></div>`+
  cicForm(U.f)+calend(R,h)+histo(R)+
  `<div class="c"><h2>Las cuatro etapas</h2>${['men','fol','ovu','lut'].map(z=>`<details><summary><span style="display:inline-block;width:14px;height:14px;border-radius:5px;background:${FASES[z].c};margin-right:6px"></span>${FASES[z].n}</summary><p>${FASES[z].q}</p><b>Común sentir</b><ul>${FASES[z].s.map(x=>`<li>${x}</li>`).join('')}</ul><b>Recomendaciones</b><ul>${FASES[z].r.map(x=>`<li>${x}</li>`).join('')}</ul><b>Qué anotar</b><ul>${FASES[z].a.map(x=>`<li>${x}</li>`).join('')}</ul></details>`).join('')}
  <details><summary>Cuándo consultar</summary><ul><li>Ciclos de menos de 24 o más de 38 días</li><li>Periodo de más de 8 días, o 90 días sin periodo</li><li>Cambiar toalla o tampón antes de 2 horas, o de noche por desborde</li><li>Coágulos de unos 2,5 cm o más</li><li>Dolor que impide tus actividades</li><li>Sangrado entre periodos o después de relaciones</li></ul><p><b>Urgencias:</b> empapar una toalla por hora varias horas seguidas, desmayo, o fiebre alta con brote usando tampón o copa.</p></details></div>`+fuentes()};
const fuentes=()=>`<div class="c"><details><summary>Fuentes y límites</summary><p class="s">Información general, no un diagnóstico. Las fechas son estimaciones y no sirven como método anticonceptivo.</p><ul>${FUENTES.map(f=>`<li><a href="${f[1]}" target="_blank" rel="noopener">${f[0]}</a></li>`).join('')}</ul></details></div>`;
function cicForm(f){const c=S.dias[f]&&S.dias[f].c||{},h=iso(),sg=SANGRA.includes(c.flujo);
  return`<div class="c" id="reg"><div class="fila entre"><h2 style="margin:0">Registro</h2><input type="date" style="width:auto" aria-label="Día del registro" data-c="fecha" value="${f}" max="${h}"></div>
  <p class="s">${f===h?'Hoy':bon(f)}. Se guarda solo.</p>
  <label>Sangrado</label>${chips('flujo',['Nada','Manchado',...SANGRA],c.flujo)}
  ${sg?`<label>Producto</label>${chips('prod',['Toalla','Tampón','Copa','Ropa interior'],c.prod)}<label>¿Cada cuánto cambias?</label>${chips('cambio',[['4h','4 h o más'],['3h','2 a 4 h'],['2h','Menos de 2 h'],['1h','Cada hora']],c.cambio)}<label>Coágulos</label>${chips('coag',['No','Pequeños',['Grandes','2,5 cm o más']],c.coag)}`:''}
  <label for="dol">Dolor: <span id="dolv">${c.dolor??0}</span> de 10</label><input id="dol" type="range" min="0" max="10" value="${c.dolor??0}" data-i="dolor">
  <label class="chk"><input type="checkbox" data-c="impide" ${c.impide?'checked':''}>El malestar me impidió hacer algo</label>
  <label>Energía</label>${chips('ener',[1,2,3,4,5].map(n=>[String(n),['','Muy baja','Baja','Normal','Buena','Alta'][n]]),c.ener?String(c.ener):'')}
  <details ${U.mas||c.sint||c.animo||c.moco||c.nota?'open':''} data-d="mas"><summary>Síntomas, ánimo y más</summary>
  <label>Síntomas</label>${chips('sint',SINTOMAS,c.sint,1)}<label>Ánimo</label>${chips('animo',ANIMOS,c.animo,1)}
  <label>Flujo vaginal</label>${chips('moco',['Seco','Pegajoso','Cremoso','Clara de huevo'],c.moco)}
  <div class="dos"><div><label for="sue">Sueño (horas)</label><input id="sue" type="number" step="0.5" min="0" max="16" inputmode="decimal" data-i="sueno" value="${c.sueno??''}"></div><div><label for="tem">Temperatura (°C)</label><input id="tem" type="number" step="0.01" min="34" max="43" inputmode="decimal" data-i="temp" value="${c.temp??''}"></div></div>
  <label for="med">Medicinas y si funcionaron</label><input id="med" data-i="med" value="${E(c.med)}">
  <label for="not">Notas</label><textarea id="not" data-i="nota">${E(c.nota)}</textarea></details>
  ${S.dias[f]&&S.dias[f].c?`<button class="pl" data-a="borrac">Borrar este registro</button>`:`<button class="an" data-a="nadac" style="margin-top:10px">Todo normal, sin síntomas</button>`}</div>`}
function calend(R,h){const[y,m]=U.mes.split('-').map(Number),p=new Date(y,m-1,1,12),n=new Date(y,m,0).getDate(),o=(p.getDay()+6)%7;let c='';
  for(let i=0;i<o;i++)c+='<span></span>';
  for(let i=1;i<=n;i++){const f=U.mes+'-'+String(i).padStart(2,'0'),z=faseDe(S,f,R,h),d=S.dias[f]&&S.dias[f].c;const col=z?FASES[S.cfg.horm&&z.k!=='men'?'hor':z.k].c:'#fff';
    c+=`<button data-a="dia" data-v="${f}" ${f>h?'disabled style="opacity:1;':'style="'}background-color:${col}" class="${f===h?'hoy':''} ${z&&z.fut?'pre':''} ${d&&SANGRA.includes(d.flujo)?'san':''}" aria-label="${bon(f)}">${i}</button>`}
  return`<div class="c"><div class="fila entre"><button data-a="mes" data-v="-1" aria-label="Mes anterior">‹</button><h2 style="margin:0">${MES[m-1]} ${y}</h2><button data-a="mes" data-v="1" aria-label="Mes siguiente">›</button></div>
  <div class="cal" style="margin-top:12px">${['L','M','M','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')}${c}</div><div class="ley">${(S.cfg.horm?['men','hor']:['men','fol','ovu','lut']).map(z=>`<span><i style="background:${FASES[z].c}"></i>${z==='hor'?'Sin sangrado':FASES[z].n}</span>`).join('')}<span>Punto: sangrado anotado</span><span>Rayado: estimado</span></div><p class="s" style="margin:10px 0 0">Toca un día pasado para anotar o corregir.</p></div>`}
function histo(R){const l=R.largos.slice(-8);return`<div class="c"><h2>Historial</h2>${l.length?l.map(x=>`<div class="fila" style="margin-bottom:7px"><span class="s" style="width:92px">${aF(x.ini).getDate()} ${MES[aF(x.ini).getMonth()].slice(0,3)} ${aF(x.ini).getFullYear()}</span><div class="bar x"><i style="width:${Math.min(100,x.n/45*100)}%;background:${x.n<24||x.n>38?'#E58BAA':'#B79FE6'}"></i></div><b>${x.n} d</b></div>`).join(''):'<p class="s">Con dos periodos registrados verás aquí cuánto dura cada ciclo.</p>'}
  <form data-s="previo" class="fila" style="margin:12px 0"><input type="date" name="u" class="x" max="${iso()}" required aria-label="Inicio de un periodo anterior"><button>Agregar periodo anterior</button></form>
  <button class="pri an" data-a="pdfciclo">PDF para la ginecóloga</button></div>`}
/* ---------- EJERCICIO ---------- */
const lunes=f=>mas(f,-((aF(f).getDay()+6)%7));
V.mover=()=>{if(U.rut)return vRut();if(U.cam)return vCam();
  const h=iso(),L=lunes(h),sem=S.ent.filter(e=>e.f>=L&&e.f<=h),km=sem.reduce((a,e)=>a+(e.km||0),0),fu=new Set(sem.filter(e=>e.tipo==='fue'&&e.rut!=='S').map(e=>e.f)).size,mi=sem.reduce((a,e)=>a+(e.min||0),0);
  const r=rutinaHoy(S,h),D=[...Array(7)].map((_,i)=>{const f=mas(L,i);return{f,k:S.ent.filter(e=>e.f===f).reduce((a,e)=>a+(e.km||0),0)}}),mx=Math.max(1,...D.map(d=>d.k));
  const tot=S.ent.reduce((a,e)=>a+(e.km||0),0),d=S.dias[h]||{};
  return cab('Ejercicio')+barraIng()+`<div class="c menta"><h2>Esta semana</h2><div class="tri"><div><div class="num">${num(km)}</div><small>de ${num(S.cfg.km)} km</small></div><div><div class="num">${fu}</div><small>de 2 días de fuerza</small></div><div><div class="num">${mi}</div><small>de 150 min</small></div></div>
  <div class="sem" style="margin-top:14px">${D.map(x=>`<div class="${x.f===h?'h':''}">${x.k?num(x.k):''}<i style="height:${x.k/mx*62}px"></i>${DS[aF(x.f).getDay()]}</div>`).join('')}</div></div>
  <div class="c"><h2>Caminar</h2><button class="pri an" data-a="cam">Conectar caminadora T900C</button>
  <form data-s="km"><div class="dos"><div><label for="kk">Kilómetros</label><input id="kk" name="k" inputmode="decimal" required placeholder="3,5"></div><div><label for="km">Minutos</label><input id="km" name="m" inputmode="numeric" placeholder="40"></div></div><label for="kf">Fecha</label><input id="kf" name="f" type="date" value="${h}" max="${h}" required><button class="an" style="margin-top:10px">Guardar caminata</button></form>
  <button class="pl an" data-a="pegar">Pegar caminata desde Bluefy</button></div>
  <div class="c lila"><h2>Fuerza en casa</h2><p>${r.por}</p><button class="bl" data-a="rut" data-v="${r.k}"><span class="pt" style="background:#BFE3D0">${r.k==='S'?'~':r.k}</span><span>${RUTINAS[r.k].n}<small>${RUTINAS[r.k].e.length} ejercicios, unos ${RUTINAS[r.k].m} min</small></span></button>
  <details><summary>Elegir otra rutina</summary>${Object.keys(RUTINAS).filter(k=>k!==r.k).map(k=>`<button class="bl" data-a="rut" data-v="${k}"><span class="pt" style="background:#E9DFFA">${k==='S'?'~':k}</span><span>${RUTINAS[k].n}<small>${RUTINAS[k].m} min, bandas y mancuernas de 5 kg</small></span></button>`).join('')}</details>
  <form data-s="fue"><details><summary>Anotar otro ejercicio de fuerza</summary><label for="fn">¿Qué hiciste?</label><input id="fn" name="n" required maxlength="80"><div class="dos"><div><label for="fs">Series × repeticiones</label><input id="fs" name="r" placeholder="3 × 12"></div><div><label for="fm">Minutos</label><input id="fm" name="m" inputmode="numeric"></div></div><button class="an" style="margin-top:10px">Guardar</button></details></form>
  <label class="chk"><input type="checkbox" data-c="desc" ${d.desc?'checked':''}>Hoy es mi día de descanso</label></div>
  <div class="c"><div class="fila entre"><h2 style="margin:0">Registro</h2><small>${num(tot)} km en total</small></div>${S.ent.length?[...S.ent].sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:0).slice(0,U.todo?999:12).map(e=>`<div class="fila entre" style="padding:9px 0;border-bottom:1px solid var(--linea)"><div class="x"><b>${e.tipo==='cam'?num(e.km,2)+' km':E(e.nom)}</b><br><small>${bon(e.f)}${e.min?', '+e.min+' min':''}${e.src?', '+e.src:''}${e.det?'<br>'+E(e.det):''}</small></div><button class="pl" data-a="qent" data-v="${e.id}">Borrar</button></div>`).join('')+(S.ent.length>12&&!U.todo?'<button class="pl an" data-a="todo">Ver todo</button>':''):'<p class="s" style="margin-top:8px">Aquí aparecerán tus caminatas y rutinas.</p>'}</div>`};
function ultEj(k){for(const e of [...S.ent].sort((a,b)=>a.f<b.f?1:-1))if(e.ej&&e.ej[k])return e.ej[k];return null}
function vRut(){const r=U.rut,R=RUTINAS[r.k];
  return cab(R.n)+`<p>Calienta 5 minutos: marcha, círculos de brazos y sentadillas sin peso. Descansa de 60 a 90 segundos entre series. Termina cada serie sintiendo que podrías hacer 2 más. Para si hay dolor agudo.</p>`+
  R.e.map(k=>{const e=EJ[k],u=ultEj(k);const lleno=u&&u.every(s=>s.r>=e.r+3);return`<div class="c"><h2>${e.n}</h2><p>${e.h} <b>${e.o}</b></p>${u?`<p class="s">Última vez: ${u.map(s=>s.r).join(', ')} con ${E(u[0].c)}.</p>`:''}${lleno?`<p class="ok">Ya te queda fácil. Prueba: ${e.p}</p>`:''}
   ${r.ej[k].map((s,i)=>`<div class="serie"><input type="checkbox" aria-label="Serie ${i+1} hecha" data-c="ser" data-k="${k}" data-v="${i}" ${s.ok?'checked':''}><input inputmode="numeric" aria-label="${/seg/.test(e.n)?'Segundos':'Repeticiones'}" data-i="serr" data-k="${k}" data-v="${i}" value="${s.r}"><select aria-label="Carga" data-c="serc" data-k="${k}" data-v="${i}">${CARGAS.map(c=>`<option ${c===s.c?'selected':''}>${c}</option>`).join('')}</select></div>`).join('')}
   <details><summary>Cómo progresar</summary><p>${e.p} Como el peso es fijo, primero suma 3 repeticiones por serie y luego cambia a esta versión.</p></details></div>`}).join('')+
  `<button class="pri an" data-a="finrut">Guardar rutina</button><button class="pl an" data-a="xrut">Salir sin guardar</button>`}
/* Caminadora */
let cam=null,lock=null;
function vCam(){const si=Caminadora.hay();return cab('Caminadora','<button data-a="xcam">Volver</button>')+(si?panelCam():
  `<div class="c miel"><h2>En el iPhone se hace con Bluefy</h2><p>Safari no deja que una página use Bluetooth. Bluefy es un navegador gratuito que sí.</p><ol style="padding-left:20px"><li>Instala <a href="https://apps.apple.com/app/id1492822055" target="_blank" rel="noopener">Bluefy</a>.</li><li>Copia este enlace y ábrelo en Bluefy.</li><li>Camina, toca <b>Copiar caminata</b> y vuelve aquí.</li><li>Toca <b>Pegar caminata</b>.</li></ol><button class="pri an" data-a="copurl">Copiar enlace para Bluefy</button><button class="an" style="margin-top:8px" data-a="pegar">Pegar caminata</button><p class="s" style="margin:12px 0 0">En Android o en el computador con Chrome se conecta directo desde esta pantalla.</p></div>`)+segCam()}
const segCam=()=>`<div class="c rosa"><h3>La primera vez, pruébala sin subirte</h3><p style="margin:0">Con la banda andando lento y tú afuera, conecta y revisa que el botón STOP y la llave de seguridad la detengan. Si alguno no responde con la app conectada, no la uses conectada y anota los km a mano. Esta app nunca arranca la banda ni cambia la velocidad. Cierra Kinomap antes: la caminadora acepta una sola conexión.</p></div>`;
const panelCam=()=>`<div class="c menta" style="text-align:center"><p id="cest" role="status">${cam?E(cam.estado):'Enciende la caminadora y acerca el teléfono.'}</p><div class="crono" id="ckm" style="font-size:64px">${cam?cam.km.toFixed(2):'0.00'}</div><p>kilómetros</p><div class="tri"><div><div class="num" id="cve">0</div><small>km/h</small></div><div><div class="num" id="cti">0:00</div><small>tiempo</small></div><div><div class="num" id="cin">0</div><small>% inclinación</small></div></div>
  <button class="pri an" data-a="conn" style="margin-top:14px">${cam?'Volver a conectar':'Conectar'}</button><button class="an" data-a="fincam" style="margin-top:8px">Terminar y guardar</button></div>`;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function camUI(c){if(!$('ckm'))return;$('cest').textContent=c.estado;$('ckm').textContent=c.km.toFixed(2);$('cve').textContent=num(c.kmh);$('cti').textContent=mmss(c.seg);$('cin').textContent=num(c.inc)}
async function conecta(){const pre=cam;if(pre)pre.soltar();const c=new Caminadora(camUI);if(pre){c.km=pre.km;c.seg=pre.seg}cam=c;
  try{await c.conectar();lock=await navigator.wakeLock?.request('screen').catch(()=>null)}catch(e){c.vivo=false;c.estado=e.name==='NotFoundError'?'No elegiste caminadora. Revisa que esté encendida y toca Conectar.':'No se pudo conectar. Cierra Kinomap, apaga y prende la caminadora y vuelve a intentar.';camUI(c)}}
function sumaKm(km,min,f,src){S.ent.push({id:uid(),f,tipo:'cam',km:Math.round(km*100)/100,min:min||0,src});guarda()}
async function pega(){let t='';try{t=await navigator.clipboard.readText()}catch(e){}let c=leeCodigo(t);if(!c)c=leeCodigo(prompt('Pega aquí el código que copiaste en Bluefy (empieza por LILA):')||'');
  if(!c)return avisa('No encontré una caminata copiada.');if(S.ent.some(e=>e.cod===c.ts))return avisa('Esa caminata ya estaba guardada.');
  sumaKm(c.km,c.min,iso(new Date(c.ts)),'caminadora');S.ent[S.ent.length-1].cod=c.ts;U.cam=false;guarda();pinta(1);avisa('Guardada: '+num(c.km,2)+' km.')}
/* ---------- INGLÉS ---------- */
let blo=null,ult=0,act=0,habla=false,mic=null;
const iD=()=>{const h=iso();if(!S.ing.ini)S.ing.ini=h;const d=S.ing.dias[h]||(S.ing.dias[h]={seg:{},meta:metaIng(S,h)});return d};
const lecs=()=>[...LECTURAS,...S.ing.propios];
const dics=()=>[...DICTADOS.map(d=>d),...S.ing.propios.map(p=>frases(p.x)),...LECTURAS.map(l=>frases(l.x))];
function revisa(d){if(!d.listo&&ingListo(d,d.meta)){d.listo=true;guarda();avisa('Hora completa. Racha: '+racha(S,iso())+(racha(S,iso())===1?' día.':' días.'))}}
setInterval(()=>{const t=Date.now();if(blo&&document.visibilityState==='visible'){const dt=Math.min(2,(t-ult)/1000);const vivo=t-act<150000||habla||mic;
    if(vivo){const d=iD();d.seg[blo]=(d.seg[blo]||0)+dt;if((Math.floor(t/1000)%10)===0)guarda();revisa(d);const c=$('crono');if(c){c.textContent=mmss(d.seg[blo]);$('falta').textContent=txtFalta(d,blo)}}
    if($('pausa'))$('pausa').hidden=!!vivo}
  ult=t},1000);
const txtFalta=(d,k)=>{const f=faltaBloque(d,k);return f.length?'Falta: '+f.join(', ')+'.':'Bloque completo. Puedes seguir o volver.'};
V.ing=()=>{const h=iso();if(blo)return vBlo();const d=S.ing.dias[h]||{seg:{},meta:metaIng(S,h)},m=d.meta,s=segI(d),r=racha(S,h),fal=dif(h,'2027-08-01');
  const v14=[...Array(14)].map((_,i)=>{const f=mas(h,i-13),x=S.ing.dias[f];return{f,m:Math.floor(segI(x)/60),l:x&&x.listo}});
  return cab('Inglés',`<span class="s">Racha: <b>${r} ${r===1?'día':'días'}</b></span>`)+
  `<div class="c lila"><div class="fila entre"><div><div class="crono">${Math.floor(s/60)}<span style="font-size:20px"> / ${m} min</span></div></div><b>${d.listo?'Hora cumplida':'Pendiente'}</b></div><div class="bar" style="margin:12px 0;background:#fff"><i style="width:${Math.min(100,s/m/.6)}%"></i></div>
  <p style="margin:0">${d.listo?'Listo por hoy. Mañana continúa la racha.':(m>60?`Ayer quedaron ${m-60} min pendientes y se sumaron a hoy. `:'')+'El día solo cuenta con los cuatro bloques completos. El reloj se detiene si dejas de usar la app.'}</p></div>`+
  Object.entries(BLO).map(([k,b])=>{const f=faltaBloque(d,k),x=!f.length;return`<button class="bl" data-a="blo" data-v="${k}"><span class="pt" style="background:${b.c}">${x?'✓':b.m}</span><span>${b.n}<small>${x?'Completo, '+Math.floor((d.seg[k]||0)/60)+' min':'Falta: '+f.join(', ')}</small></span></button>`}).join('')+
  `<div class="c"><h2>Recordatorio diario</h2><p>Una página web no puede sonar sola en el iPhone. Este archivo pone la hora de inglés en tu Calendario, con dos alarmas por día hasta agosto de 2027.</p><div class="fila"><input type="time" class="x" data-c="hora" aria-label="Hora de estudio" value="${S.cfg.hora}"><button class="pri" data-a="ics">Poner en Calendario</button></div></div>
  <div class="c"><h2>Últimos 14 días</h2><div class="sem" style="gap:3px">${v14.map(x=>`<div class="${x.l?'h':''}" style="font-size:12px"><i style="height:${Math.min(80,x.m*.9)}px"></i>${aF(x.f).getDate()}</div>`).join('')}</div><p class="s" style="margin:8px 0 0">Morado fuerte: hora completa.</p></div>
  <div class="c miel"><h2>Meta: Kansas, agosto de 2027</h2><p><b>Faltan ${fal} días.</b> Puntaje para entrar sin inglés adicional (Full Proficiency):</p><ul><li>TOEFL iBT, escala nueva: 4.5, y 4.5 en cada parte</li><li>TOEFL iBT, escala anterior: 80, y 20 en cada parte</li><li>IELTS Academic: 6.5, y 6.0 en cada parte</li><li>PTE Academic: 60, y 55 en cada parte</li></ul><p>Los resultados deben tener menos de 2 años. Para ser asistente de docencia piden más en speaking: IELTS 7, TOEFL 22 (antes de enero de 2026) o SPEAK 50.</p>
  ${KU.map(k=>`<label class="chk"><input type="checkbox" data-c="ku" data-v="${k[0]}" ${S.ku[k[0]]?'checked':''}><span>${k[1]}</span></label>`).join('')}<p class="s"><a href="https://gradapply.ku.edu/english-requirements" target="_blank" rel="noopener">Requisitos de inglés de KU</a>, consultados el 27 de diciembre de 2026. Confirma los de tu programa.</p></div>
  <div class="c"><details><summary>Agregar mis propios textos (${S.ing.propios.length})</summary><p class="s">Pega el resumen de un artículo de tu tema. Entra a las lecturas y a los dictados.</p><form data-s="propio"><label for="pt">Título</label><input id="pt" name="t" required maxlength="120"><label for="px">Texto en inglés</label><textarea id="px" name="x" required minlength="80"></textarea><button class="an" style="margin-top:10px">Agregar</button></form>${S.ing.propios.map((p,i)=>`<div class="fila entre"><span class="x">${E(p.t)}</span><button class="pl" data-a="qprop" data-v="${i}">Quitar</button></div>`).join('')}</details></div>`};
function vBlo(){const d=iD();return`<div class="top"><h1>${BLO[blo].n}</h1><button data-a="xblo">Volver</button></div><div class="c" style="background:${BLO[blo].c}66"><div class="fila entre"><div class="crono" id="crono">${mmss(d.seg[blo]||0)}</div><b>meta ${BLO[blo].m} min</b></div><p id="falta" style="margin:8px 0 0">${txtFalta(d,blo)}</p><p id="pausa" class="mal" hidden style="margin:6px 0 0">Reloj en pausa. Toca la pantalla para seguir.</p></div>`+B[blo](d)}
/* Voz del teléfono */
let voces=[];const cargaV=()=>{voces=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en[-_]US/i.test(v.lang)):[]};if(window.speechSynthesis){cargaV();speechSynthesis.onvoiceschanged=cargaV}
function di(t,vel){if(!window.speechSynthesis)return avisa('Este navegador no tiene voz.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';const v=voces.find(v=>/premium|enhanced|samantha|ava|google us/i.test(v.name))||voces[0];if(v)u.voice=v;u.rate=vel;habla=true;const fin=()=>{habla=false;act=Date.now()};u.onend=fin;u.onerror=fin;speechSynthesis.speak(u)}
const VELS=[['0.55','Muy lento'],['0.75','Lento'],['0.95','Normal']];
const B={
dic(d){const L=dics(),i=S.ing.nDic%L.length,F=L[i];const x=d.dicW&&d.dicW.i===i?d.dicW:(d.dicW={i,n:0,r:[]});U.vel=U.vel||'0.55';
  if(x.n>=F.length){const p=Math.round(x.r.reduce((a,r)=>a+r.p,0)/x.r.length);return`<div class="c"><h2>Resultado: ${p} %</h2><p>${p>=90?'Muy buen oído. Sube la velocidad en el próximo.':p>=70?'Vas bien. Fíjate si lo que falta son palabras pequeñas (a, the, of): eso es oído, no vocabulario.':'Repite este dictado hoy mismo; la segunda vez suele mejorar bastante.'}</p>${x.r.map(r=>`<p class="dif">${dHTML(r.t,r.e)}</p>`).join('')}<button class="an" data-a="dicrep">Repetir este</button><button class="pri an" data-a="dicsig" style="margin-top:8px">Otro dictado</button></div>`}
  return`<div class="c"><h2>Frase ${x.n+1} de ${F.length}</h2><p>Escucha y escribe lo que oigas. Puedes repetir las veces que quieras.</p><div class="chips">${VELS.map(v=>`<button class="chip ${U.vel===v[0]?'on':''}" data-a="vel" data-v="${v[0]}">${v[1]}</button>`).join('')}</div><button class="pri an" data-a="oir" style="margin:12px 0">Escuchar la frase</button>
  <label for="dt">Tu dictado</label><textarea id="dt" data-i="dict" lang="en" autocapitalize="sentences" autocorrect="off" autocomplete="off" spellcheck="false" ${x.v?'disabled':''}>${E(x.b)}</textarea>
  ${x.v?`<p class="dif" style="margin-top:12px">${dHTML(F[x.n],x.b)}</p><p class="s">Rosado: faltó o estaba distinto. Tachado: sobró.</p><button class="pri an" data-a="dicn">Siguiente</button>`:`<button class="an" data-a="dicc" style="margin-top:10px">Revisar</button>`}<p class="s" style="margin:12px 0 0">Si no suena, quita el modo silencio y sube el volumen.</p></div>`},
lec(d){const L=lecs(),i=S.ing.nLec%L.length,l=L[i];const x=d.lecW&&d.lecW.i===i?d.lecW:(d.lecW={i,r:{}});U.vel=U.vel||'0.75';
  const bien=l.q?l.q.every((q,j)=>x.r[j]===q[2]):x.res>=20;
  return`<div class="c"><h2 lang="en">${E(l.t)}</h2><div class="txt" lang="en">${E(l.x).replace(/\n+/g,'<br><br>')}</div><div class="fila env" style="margin-top:12px"><button data-a="oirl">Escuchar</button><button data-a="calla">Parar voz</button></div><p class="s" style="margin:10px 0 0">1. Lee en silencio. 2. Escucha y repite en voz alta con la voz. 3. Responde.</p></div>
  ${l.v?`<div class="c"><h2>Vocabulario</h2>${l.v.map(v=>`<p><b lang="en">${v[0]}</b>: ${v[1]}</p>`).join('')}<p class="s" style="margin:0">Pasa a tu repaso cuando termines la lectura.</p></div>`:''}
  <div class="c"><h2>Preguntas</h2>${l.q?l.q.map((q,j)=>`<p style="margin-top:10px"><b lang="en">${q[0]}</b></p>${q[1].map((o,k)=>({o,k})).sort((a,b)=>(a.o.length*7+a.k*3+i)%11-(b.o.length*7+b.k*3+i)%11).map(({o,k})=>`<button class="an" lang="en" style="margin-bottom:7px;justify-content:flex-start;text-align:left;font-weight:600;${x.r[j]===k?'background:'+(k===q[2]?'#BFE3D0':'#F5B8CB'):''}" data-a="resp" data-j="${j}" data-v="${k}">${o}${x.r[j]===k?(k===q[2]?' (correcta)':' (vuelve al texto)'):''}</button>`).join('')}`).join(''):`<label for="rl">Resume el texto en inglés (20 palabras o más)</label><textarea id="rl" lang="en" data-i="resu">${E(x.t)}</textarea><button data-a="resuok" class="an" style="margin-top:8px">Revisar</button>`}
  ${bien?`<p class="ok">Lectura completa.</p><button class="pri an" data-a="lecsig">Otra lectura</button>`:''}</div>`},
spk(d){const i=S.ing.nSpk%SPEAKING.length,p=SPEAKING[i];const l=lecs()[S.ing.nLec%lecs().length],F=frases(l.x),pr=F[(U.pro||0)%F.length];
  return`<div class="c"><h2 lang="en">${p[0]}</h2><ul lang="en">${p[1].map(x=>`<li>${x}</li>`).join('')}</ul><p>Piensa 30 segundos y habla de 1 a 2 minutos sin leer. Luego escúchate y repítelo mejor.</p>
  <div class="nivel" aria-hidden="true"><i id="nivelv"></i></div><p id="vozt"><b>${mmss(d.voz||0)}</b> de ${mmss(VOZ_MIN)} de voz real hoy</p><button class="pri an" data-a="mic" id="micb">${mic?'Terminar grabación':'Grabar mi respuesta'}</button>
  ${U.audio?`<label>Tu grabación</label><audio controls src="${U.audio}" style="width:100%"></audio><details open><summary>Escúchate y revisa</summary><ul><li>¿Se entendió la idea principal en la primera frase?</li><li>¿Hubo un ejemplo concreto?</li><li>¿Conectaste ideas: <span lang="en">however, as a result, for instance</span>?</li><li>¿Qué frase dirías distinto?</li></ul></details>`:''}
  <button class="an" data-a="spksig" style="margin-top:8px">Otro tema</button><p class="s" style="margin:12px 0 0">Solo cuenta el tiempo en que el micrófono detecta voz. La grabación no se guarda ni sale del teléfono.</p></div>
  <div class="c"><h2>Imita la voz</h2><p class="txt" lang="en">${E(pr)}</p><div class="fila env"><button data-a="oirp">Escuchar lento</button><button data-a="prosig">Otra frase</button></div>
  <label for="pro">Prueba de pronunciación</label><textarea id="pro" lang="en" data-i="pron" autocorrect="off" placeholder="Pon el teclado en inglés, toca su micrófono y lee la frase"></textarea><button class="an" data-a="proc" style="margin-top:8px">Ver qué entendió</button><div id="pror" class="dif"></div></div>`},
esc(d){const h=iso(),V=S.ing.vocab.filter(v=>v.nx<=h),v=V[0];const i=d.escI??(d.escI=S.ing.nEsc++%ESCRITURA.length);
  return`<div class="c"><h2>Repaso: ${V.length} ${V.length===1?'palabra':'palabras'}</h2>${v?`<p class="num" style="font-size:24px" >${E(v.m)}</p>${U.ver?`<p class="txt" lang="en"><b>${E(v.w)}</b></p><div class="dos"><button data-a="vno">No la sabía</button><button class="pri" data-a="vsi">La sabía</button></div>`:`<p>Dila en inglés en voz alta y luego comprueba.</p><button class="an" data-a="vver">Ver respuesta</button>`}`:`<p class="s">${S.ing.vocab.length?'Nada pendiente. Las palabras vuelven a los 1, 3, 7, 16 y 35 días.':'Las palabras llegan aquí cuando completas una lectura.'}</p>`}
  <details><summary>Agregar palabra</summary><form data-s="voc"><div class="dos"><div><label for="vw">Inglés</label><input id="vw" name="w" lang="en" required></div><div><label for="vm">Español</label><input id="vm" name="m" required></div></div><button class="an" style="margin-top:8px">Agregar</button></form></details></div>
  <div class="c"><h2>Escribe</h2><p class="txt" lang="en">${ESCRITURA[i]}</p><textarea style="min-height:190px" lang="en" data-i="esct" aria-label="Tu texto en inglés">${E(d.esc)}</textarea><p class="s" id="pal">${d.pal||0} palabras, mínimo ${PAL_MIN}</p><button class="an" data-a="copesc">Copiar para que Claude lo corrija</button></div>`}};
const dHTML=(a,b)=>compara(a,b||'').r.map(([k,w])=>k==='ok'?E(w):k==='falta'?`<u>${E(w)}</u>`:`<s>${E(w)}</s>`).join(' ');
/* Micrófono: cuenta solo segundos con voz */
async function graba(){if(window.speechSynthesis)speechSynthesis.cancel();let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return avisa('Permite el micrófono para poder grabar.')}
  const cx=new(window.AudioContext||window.webkitAudioContext)();await cx.resume?.();const an=cx.createAnalyser();an.fftSize=1024;cx.createMediaStreamSource(st).connect(an);const b=new Uint8Array(1024);
  let rec=null,tr=[];try{rec=new MediaRecorder(st);rec.ondataavailable=e=>e.data.size&&tr.push(e.data);rec.onstop=()=>{if(U.audio)URL.revokeObjectURL(U.audio);U.audio=URL.createObjectURL(new Blob(tr,{type:rec.mimeType}));if(blo==='spk')pinta()};rec.start()}catch(e){rec=null}
  const m=mic={st,cx,rec,piso:.01,u:Date.now(),cola:0};
  m.t=setInterval(()=>{an.getByteTimeDomainData(b);let s=0;for(const v of b){const x=(v-128)/128;s+=x*x}const r=Math.sqrt(s/b.length);const t=Date.now(),dt=Math.min(.5,(t-m.u)/1000);m.u=t;
    m.piso=r<m.piso?r*.3+m.piso*.7:Math.min(.03,m.piso*1.004);if(r>Math.max(.014,m.piso*2.4))m.cola=.7;else m.cola-=dt;
    if(m.cola>0){const d=iD();d.voz=(d.voz||0)+dt;act=t}
    const n=$('nivelv');if(n){n.style.width=Math.min(100,r*420)+'%';$('vozt').firstChild.textContent=mmss(iD().voz||0)}},120);
  pinta()}
function paraMic(){const m=mic;if(!m)return;mic=null;clearInterval(m.t);try{m.rec&&m.rec.state!=='inactive'&&m.rec.stop()}catch(e){}m.st.getTracks().forEach(t=>t.stop());m.cx.close();guarda();revisa(iD())}
/* ---------- LECTURA ---------- */
const LC=['#F5B8CB','#CDBBF0','#BFE3D0','#FBE0A3','#BCD7F5','#E9C9F0'];
V.libros=()=>{if(U.lib){const l=S.libros.find(x=>x.id===U.lib);if(l)return vLib(l);U.lib=null}
  const h=iso(),y=h.slice(0,4),le=S.libros.filter(l=>l.fin&&l.fin.startsWith(y)),a=avance(h),pg=S.libros.reduce((s,l)=>s+(l.ses||[]).filter(x=>x.f>=lunes(h)).reduce((t,x)=>t+x.p,0),0);
  const g=(e,t)=>{const q=S.libros.filter(l=>l.est===e);return q.length?`<h2 style="margin-top:18px">${t}</h2>`+q.map(l=>`<button class="bl" data-a="lib" data-v="${l.id}"><span class="pt" style="background:${LC[l.col]}">${l.act?Math.round(l.act/l.pag*100):''}</span><span>${E(l.t)}<small>${E(l.a)}${l.est==='leyendo'?`${l.a?', ':''}página ${l.act} de ${l.pag}`:l.est==='leido'?(l.a?', ':'')+(l.nota?l.nota+' de 5':'sin calificar'):''}</small></span></button>`).join(''):''};
  return cab('Lectura')+barraIng()+`<div class="c miel"><div class="estante" aria-label="Estante de libros">${S.libros.length?S.libros.map(l=>`<button class="lomo" data-a="lib" data-v="${l.id}" style="background:${LC[l.col]};height:${Math.min(148,86+l.pag/8)}px;width:${Math.min(52,26+l.pag/30)}px;${l.est==='quiero'?'opacity:.5':''}">${E(l.t)}</button>`).join(''):'<p class="s" style="align-self:center;margin:auto">Tu estante está vacío. Agrega el libro que estás leyendo.</p>'}</div>
  <div class="tri" style="margin-top:14px"><div><div class="num">${a.pg}</div><small>de ${S.cfg.pag} págs. hoy</small></div><div><div class="num">${pg}</div><small>págs. esta semana</small></div><div><div class="num">${le.length}</div><small>de ${S.cfg.libros} libros en ${y}</small></div></div></div>`+
  g('leyendo','Leyendo')+g('quiero','Por leer')+g('leido','Leídos')+
  `<div class="c" style="margin-top:16px"><details ${S.libros.length?'':'open'}><summary>Agregar libro</summary><form data-s="libro"><label for="lt">Título</label><input id="lt" name="t" required maxlength="140"><label for="la">Autor</label><input id="la" name="a" maxlength="100"><div class="dos"><div><label for="lp">Páginas</label><input id="lp" name="p" type="number" min="1" max="5000" inputmode="numeric" required></div><div><label for="le">Estado</label><select id="le" name="e"><option value="leyendo">Leyendo</option><option value="quiero">Por leer</option></select></div></div><button class="pri an" style="margin-top:12px">Agregar</button></form></details></div>`};
function vLib(l){const n=l.ses||[],d=[...new Set(n.map(s=>s.f))],r=d.length?n.reduce((a,s)=>a+s.p,0)/d.length:0,q=l.pag-l.act,h=iso();
  return cab(E(l.t),'<button data-a="xlib">Volver</button>')+`<p class="s">${E(l.a)}</p><div class="c" style="background:${LC[l.col]}66"><div class="fila entre"><b>Página ${l.act} de ${l.pag}</b><b>${Math.round(l.act/l.pag*100)} %</b></div><div class="bar" style="margin:10px 0;background:#fff"><i style="width:${l.act/l.pag*100}%"></i></div>${r&&q>0?`<p style="margin:0">Lees unas ${Math.round(r)} páginas por día de lectura. A ese ritmo faltan ${Math.ceil(q/r)}.</p>`:l.fin?`<p style="margin:0">Terminado el ${bon(l.fin)}.</p>`:''}</div>
  ${q>0?`<form class="c" data-s="ses"><h2>Hoy leí</h2><div class="dos"><div><label for="sp">Voy en la página</label><input id="sp" name="p" type="number" min="${l.act+1}" max="${l.pag}" inputmode="numeric" required></div><div><label for="sm">Minutos</label><input id="sm" name="m" type="number" min="1" inputmode="numeric"></div></div><button class="pri an" style="margin-top:12px">Guardar</button></form>`:
  `<div class="c"><h2>¿Qué tal estuvo?</h2><div class="chips">${[1,2,3,4,5].map(x=>`<button class="chip ${l.nota===x?'on':''}" data-a="est" data-v="${x}">${x}</button>`).join('')}</div></div>`}
  <form class="c" data-s="cita"><h2>Ideas y frases</h2>${(l.citas||[]).map((c,i)=>`<div class="fila entre"><p class="x txt" style="font-size:17px">${E(c.x)}${c.p?` <small>p. ${E(c.p)}</small>`:''}</p><button type="button" class="pl" data-a="qcita" data-v="${i}">Quitar</button></div>`).join('')}<textarea name="x" required aria-label="Idea o frase" placeholder="Una idea para recordar"></textarea><div class="fila" style="margin-top:8px"><input name="p" inputmode="numeric" placeholder="Página" aria-label="Página" style="width:110px"><button class="x">Guardar idea</button></div></form>
  <button class="pl an" data-a="qlib">Eliminar este libro</button>`}
/* ---------- RESPALDO ---------- */
V.resp=()=>{const n=S.resp?dif(iso(new Date(S.resp)),iso()):null,c=S.cfg;return cab('Respaldo',`<span class="s">versión ${VER}</span>`)+
  `<div class="c lila"><h2>Copia de seguridad</h2><p>Todo se guarda solo en este teléfono. ${n===null?'Aún no has hecho ninguna copia.':n===0?'Última copia: hoy.':'Última copia: hace '+n+(n===1?' día.':' días.')} Haz una por semana y guárdala en Archivos o iCloud.</p><button class="pri an" data-a="baja">Descargar copia</button><label class="b an papel" style="margin-top:8px">Subir una copia<input type="file" accept=".json,application/json" data-c="sube" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label></div>
  <div class="c"><h2>Ajustes</h2><label for="cn">Tu nombre</label><input id="cn" data-i="cfg" data-k="nombre" value="${E(c.nombre)}" maxlength="40"><div class="dos">${[['ciclo','Ciclo usual (días)',15,90],['dura','Sangrado usual (días)',1,12],['km','Km por semana',1,200],['pag','Páginas por día',1,500],['libros','Libros por año',1,300]].map(x=>`<div><label for="c${x[0]}">${x[1]}</label><input id="c${x[0]}" type="number" min="${x[2]}" max="${x[3]}" inputmode="numeric" data-i="cfg" data-k="${x[0]}" data-n="1" value="${c[x[0]]}"></div>`).join('')}</div>
  <label class="chk" style="margin-top:10px"><input type="checkbox" data-c="horm" ${c.horm?'checked':''}>Uso anticonceptivo hormonal</label></div>
  <div class="c"><h2>Privacidad</h2><p style="margin:0">El código está en GitHub, pero tus datos no: nada de lo que escribes se envía a ningún servidor. Quien desbloquee tu teléfono sí puede abrir la app.</p></div>`};
async function entrega(b,n,tipo){const f=new File([b],n,{type:tipo});if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return true}
async function sube(f){try{const o=JSON.parse(await f.text());if(!o.cfg||!o.dias||!o.ing)throw 0;const n=Object.keys(o.dias).length;if(!confirm(`Esta copia tiene ${n} días anotados, ${(o.ent||[]).length} ejercicios y ${(o.libros||[]).length} libros. Reemplaza lo que hay en este teléfono. ¿Continuar?`))return;S=junta(o);guarda();escribe();pinta(1);avisa('Copia cargada.')}catch(e){avisa('Ese archivo no es una copia de Lila.')}}
function ics(){const[h,m]=S.cfg.hora.split(':'),d=iso().replace(/-/g,'');const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lila//ES','BEGIN:VEVENT','UID:lila-ingles@lila','DTSTAMP:'+d+'T000000Z',`DTSTART:${d}T${h}${m}00`,'DURATION:PT1H','RRULE:FREQ=DAILY;UNTIL=20270815T235900','SUMMARY:Hora de inglés','DESCRIPTION:Dictado\\, lectura\\, speaking y escritura en Lila','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Hora de inglés','TRIGGER:PT0M','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:¿Ya empezaste inglés?','TRIGGER:PT30M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');entrega(t,'hora-de-ingles.ics','text/calendar')}
async function pdfCiclo(){if(!window.jspdf)await new Promise((r,x)=>{const s=document.createElement('script');s.src='jspdf.umd.min.js';s.onload=r;s.onerror=x;document.body.append(s)}).catch(()=>{});if(!window.jspdf)return avisa('No se pudo preparar el PDF.');
  const D=new jspdf.jsPDF({unit:'mm',format:'letter'}),h=iso(),R=resumenCiclo(S,h);let y=22;const li=(t,s=11,b)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(s);for(const x of D.splitTextToSize(String(t),176)){if(y>262){D.addPage();y=22}D.text(x,20,y);y+=s*.48}y+=1.5};
  D.setTextColor(58,45,92);li('Resumen del ciclo menstrual',19,1);y+=1;li((S.cfg.nombre?S.cfg.nombre+'. ':'')+'Generado el '+bon(h)+' de '+h.slice(0,4)+'. Datos anotados por la usuaria.',10);y+=4;
  li('Promedios',13,1);li(`Ciclo: ${R.L} días${R.val.length?` (últimos ${R.val.length}: ${R.val.join(', ')})`:' (valor indicado, sin ciclos completos aún)'}. Sangrado: ${R.D} días. ${R.varia!==null?'Variación entre ciclos: '+R.varia+' días. ':''}Anticonceptivo hormonal: ${S.cfg.horm?'sí':'no'}.`);y+=3;
  li('Periodos',13,1);R.ok.slice(-12).forEach(p=>li(`${p.ini}${p.reg?' a '+p.fin+' ('+(dif(p.ini,p.fin)+1)+' días)':' (solo inicio)'}`));if(!R.ok.length)li('Sin periodos registrados.');if(R.entre.length)li('Sangrado entre periodos: '+R.entre.map(e=>e.ini).join(', '));y+=3;
  const A=alertas(S,h).filter(a=>a.nivel!=='ojo');if(A.length){li('Para comentar en la consulta',13,1);A.forEach(a=>li('- '+a.t));y+=3}
  li('Registros de los últimos 90 días',13,1);const fs=Object.keys(S.dias).filter(f=>S.dias[f].c&&f>=mas(h,-90)&&f<=h).sort();
  for(const f of fs){const c=S.dias[f].c,z=[];if(c.flujo&&c.flujo!=='Nada')z.push('sangrado '+c.flujo.toLowerCase());if(c.cambio==='2h')z.push('cambio antes de 2 h');if(c.cambio==='1h')z.push('cambio cada hora');if(c.coag&&c.coag!=='No')z.push('coágulos '+c.coag.toLowerCase());if(c.dolor)z.push('dolor '+c.dolor+'/10');if(c.impide)z.push('impidió actividades');if(c.sint&&c.sint.length)z.push(c.sint.join(', ').toLowerCase());if(c.animo&&c.animo.length)z.push('ánimo: '+c.animo.join(', ').toLowerCase());if(c.temp)z.push(c.temp+' °C');if(c.med)z.push('medicina: '+c.med);if(c.nota)z.push('nota: '+c.nota);if(z.length)li(f+': '+z.join('; '),10)}
  if(!fs.length)li('Sin registros.');await entrega(D.output('blob'),'resumen-ciclo.pdf','application/pdf')}
/* ---------- Eventos ---------- */
const reg=()=>{const d=dia(U.f);return d.c||(d.c={})};
const libro=()=>S.libros.find(x=>x.id===U.lib);
const A={
 tab(v){$('aviso').hidden=true;if(v!=='ing'){blo=null;window.speechSynthesis?.cancel()}if(v===U.tab){U.lib=null;blo=null}U.tab=v;pinta(1)},
 qhab(v){S.habs=S.habs.filter(x=>x.id!==v);guarda();pinta()},
 cic(v,e){const c=reg(),k=e.dataset.k;if(e.dataset.m){const s=new Set(c[k]||[]);s.has(v)?s.delete(v):s.add(v);c[k]=[...s];U.mas=1}else{const x=k==='ener'?+v:v;c[k]===x?delete c[k]:c[k]=x;if(k==='flujo'&&!SANGRA.includes(c.flujo)){delete c.prod;delete c.cambio;delete c.coag}}guarda();pinta()},
 nadac(){Object.assign(reg(),{flujo:'Nada',dolor:0});guarda();pinta();avisa('Guardado.')},borrac(){if(confirm('¿Borrar el registro de este día?')){delete S.dias[U.f].c;guarda();pinta()}},
 dia(v){U.f=v;pinta();$('reg').scrollIntoView({behavior:'smooth'})},mes(v){const[y,m]=U.mes.split('-').map(Number);U.mes=iso(new Date(y,m-1+ +v,1,12)).slice(0,7);pinta()},pdfciclo:pdfCiclo,
 rut(v){U.rut={k:v,ej:{}};for(const k of RUTINAS[v].e){const u=ultEj(k);U.rut.ej[k]=[...Array(EJ[k].s)].map((_,i)=>({r:u&&u[i]?u[i].r:EJ[k].r,c:u&&u[i]?u[i].c:EJ[k].c,ok:false}))}U.rut.t=Date.now();pinta(1)},
 xrut(){U.rut=null;pinta(1)},finrut(){const r=U.rut,ej={};let n=0;for(const k in r.ej){const s=r.ej[k].filter(x=>x.ok).map(x=>({r:x.r,c:x.c}));if(s.length){ej[k]=s;n+=s.length}}if(!n)return avisa('Marca al menos una serie hecha.');
  const m=Math.round((Date.now()-r.t)/6e4);S.ent.push({id:uid(),f:iso(),tipo:'fue',rut:r.k,nom:RUTINAS[r.k].n,min:m>=5&&m<=120?m:Math.round(RUTINAS[r.k].m*n/RUTINAS[r.k].e.reduce((a,k)=>a+EJ[k].s,0)),ej,det:Object.keys(ej).map(k=>EJ[k].n+' '+ej[k].map(s=>s.r).join('-')).join(', ')});U.rut=null;guarda();pinta(1);avisa('Rutina guardada.')},
 cam(){U.cam=true;pinta(1)},xcam(){U.cam=false;pinta(1)},conn:conecta,
 fincam(){if(!cam||cam.km<.01)return avisa('Todavía no hay distancia.');const v=prompt('Kilómetros que muestra la caminadora:',num(cam.km,2));if(v===null)return;const k=parseFloat(v.replace(',','.'));if(!(k>0&&k<100))return avisa('Escribe los kilómetros con números.');sumaKm(k,Math.round(cam.seg/60),iso(),'caminadora');cam.soltar();cam=null;lock?.release?.();U.cam=false;pinta(1);avisa('Guardada: '+num(k,2)+' km.')},
 copurl(){copia(new URL('caminadora.html',location.href).href,'Enlace copiado. Ábrelo en Bluefy.')},pegar:pega,
 qent(v){if(confirm('¿Borrar este ejercicio?')){S.ent=S.ent.filter(e=>e.id!==v);guarda();pinta()}},todo(){U.todo=1;pinta()},
 blo(v){blo=v;ult=act=Date.now();iD();U.ver=0;guarda();pinta(1)},xblo(){blo=null;window.speechSynthesis?.cancel();guarda();pinta(1)},
 vel(v){U.vel=v;pinta()},oir(){const x=iD().dicW;di(dics()[x.i][x.n],+U.vel)},oirl(){di(lecs()[iD().lecW.i].x,.75)},calla(){window.speechSynthesis?.cancel();habla=false},
 dicc(){const x=iD().dicW;if(!(x.b||'').trim())return avisa('Escribe algo primero.');x.v=1;guarda();pinta()},
 dicn(){const d=iD(),x=d.dicW,t=dics()[x.i][x.n];x.r.push({t,e:x.b,p:compara(t,x.b).pct});x.n++;x.b='';x.v=0;if(x.n>=dics()[x.i].length){d.dicOk=1;revisa(d)}guarda();pinta(1)},
 dicrep(){const x=iD().dicW;x.n=0;x.r=[];pinta(1)},dicsig(){S.ing.nDic++;guarda();pinta(1)},
 resp(v,e){const d=iD(),x=d.lecW,l=lecs()[x.i];x.r[e.dataset.j]=+v;if(l.q.every((q,j)=>x.r[j]===q[2]))lecFin(d,l);guarda();pinta()},
 resuok(){const d=iD(),x=d.lecW;x.res=(x.t||'').split(/\s+/).filter(Boolean).length;if(x.res<20)return avisa('Llevas '+x.res+' palabras de 20.');lecFin(d,lecs()[x.i]);guarda();pinta()},
 lecsig(){S.ing.nLec++;guarda();pinta(1)},
 mic(){mic?(paraMic(),pinta()):graba()},spksig(){if(mic)paraMic();S.ing.nSpk++;if(U.audio)URL.revokeObjectURL(U.audio);U.audio=null;guarda();pinta(1)},
 oirp(){const l=lecs()[S.ing.nLec%lecs().length],F=frases(l.x);di(F[(U.pro||0)%F.length],.6)},prosig(){U.pro=(U.pro||0)+1;pinta()},
 proc(){const l=lecs()[S.ing.nLec%lecs().length],F=frases(l.x),t=F[(U.pro||0)%F.length],r=compara(t,$('pro').value);$('pror').innerHTML=`<p style="margin-top:10px"><b>${r.pct} % entendido</b><br>${dHTML(t,$('pro').value)}</p>`},
 vver(){U.ver=1;pinta()},vsi(){voc(1)},vno(){voc(0)},copesc(){const t=iD().esc||'';if(!t.trim())return avisa('Escribe algo primero.');copia('Corrige este texto en inglés a nivel C1 académico. Muéstrame cada error, por qué lo es y una versión mejorada:\n\n'+t,'Copiado. Pégalo en un chat con Claude.')},
 ics,qprop(v){S.ing.propios.splice(+v,1);guarda();pinta()},
 lib(v){U.lib=v;pinta(1)},xlib(){U.lib=null;pinta(1)},est(v){libro().nota=+v;guarda();pinta()},qcita(v){libro().citas.splice(+v,1);guarda();pinta()},
 qlib(){if(confirm('¿Eliminar este libro y sus notas?')){S.libros=S.libros.filter(l=>l.id!==U.lib);U.lib=null;guarda();pinta(1)}},
 async baja(){if(await entrega(JSON.stringify(S),'lila-respaldo-'+iso()+'.json','application/json')){S.resp=Date.now();guarda();pinta()}}};
function lecFin(d,l){d.lecOk=1;for(const v of l.v||[])if(!S.ing.vocab.some(x=>x.w===v[0]))S.ing.vocab.push({w:v[0],m:v[1],b:0,nx:iso()});revisa(d)}
function voc(ok){const h=iso(),v=S.ing.vocab.find(x=>x.nx<=h);if(!v)return;v.b=ok?Math.min(5,v.b+1):0;v.nx=mas(h,ok?[1,1,3,7,16,35][v.b]:1);U.ver=0;guarda();pinta()}
async function copia(t,m){try{await navigator.clipboard.writeText(t);avisa(m)}catch(e){prompt('Copia este texto:',t)}}
document.addEventListener('click',e=>{act=Date.now();const b=e.target.closest('[data-a]');if(b&&!b.disabled){e.preventDefault();A[b.dataset.a](b.dataset.v,b)}});
document.addEventListener('keydown',e=>{act=Date.now();if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-a]')){e.preventDefault();A[e.target.dataset.a](e.target.dataset.v,e.target)}});
for(const t of['touchstart','scroll'])addEventListener(t,()=>act=Date.now(),{passive:true});
document.addEventListener('input',e=>{const t=e.target,i=t.dataset.i;if(!i)return;const v=t.value;
  if(i==='dolor'){reg().dolor=+v;$('dolv').textContent=v}
  else if(['sueno','temp'].includes(i)){const c=reg();v===''?delete c[i]:c[i]=+v}else if(['med','nota'].includes(i))reg()[i]=v;
  else if(i==='serr'){U.rut.ej[t.dataset.k][t.dataset.v].r=parseInt(v)||0;return}
  else if(i==='dict')iD().dicW.b=v;else if(i==='resu')iD().lecW.t=v;else if(i==='pron')return;
  else if(i==='esct'){const d=iD();d.esc=v;d.pal=v.split(/\s+/).filter(w=>/[a-z]/i.test(w)).length;$('pal').textContent=d.pal+' palabras, mínimo '+PAL_MIN;revisa(d)}
  else if(i==='cfg'){if(t.dataset.n){const n=+v;if(!(n>=+t.min&&n<=+t.max))return;S.cfg[t.dataset.k]=n}else S.cfg[t.dataset.k]=v}
  guarda()});
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.c,v=t.dataset.v;if(t.dataset.i==='dolor')return pinta();if(!c)return;const h=iso();
  if(c==='hab'){const d=dia(h);(d.h||(d.h={}))[v]=t.checked}else if(c==='fecha'){if(t.value&&t.value<=h){U.f=t.value;pinta()}return}
  else if(c==='impide'){reg().impide=t.checked;guarda();return pinta()}else if(c==='desc'){dia(h).desc=t.checked}
  else if(c==='ser'){U.rut.ej[t.dataset.k][v].ok=t.checked;return}else if(c==='serc'){U.rut.ej[t.dataset.k][v].c=t.value;return}
  else if(c==='ku')S.ku[v]=t.checked;else if(c==='hora'){if(t.value)S.cfg.hora=t.value}else if(c==='horm')S.cfg.horm=t.checked;else if(c==='sube'){if(t.files[0])sube(t.files[0]);t.value='';return}guarda()});
document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.d==='mas')U.mas=e.target.open},true);
const nN=s=>parseFloat(String(s||'').replace(',','.'));
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,q=Object.fromEntries(new FormData(f)),h=iso();
  ({hab(){S.habs.push({id:uid(),n:q.n.trim()})},
   inicio(){S.cfg.inicios=[q.u];S.cfg.ciclo=+q.c;S.cfg.dura=+q.d;S.cfg.horm=!!q.h},
   previo(){if(q.u>h)return;if(!S.cfg.inicios.includes(q.u))S.cfg.inicios.push(q.u);avisa('Periodo agregado.')},
   km(){const k=nN(q.k);if(!(k>0&&k<=100)){avisa('Escribe los kilómetros con números, por ejemplo 3,5.');return}sumaKm(k,parseInt(q.m)||0,q.f<=h?q.f:h);avisa('Guardada: '+num(k,2)+' km.')},
   fue(){S.ent.push({id:uid(),f:h,tipo:'fue',nom:q.n.trim(),det:q.r.trim(),min:parseInt(q.m)||0});avisa('Guardado.')},
   propio(){S.ing.propios.push({t:q.t.trim(),x:q.x.trim()});avisa('Agregado a lecturas y dictados.')},
   voc(){S.ing.vocab.push({w:q.w.trim(),m:q.m.trim(),b:0,nx:h})},
   libro(){S.libros.push({id:uid(),t:q.t.trim(),a:q.a.trim(),pag:+q.p,act:0,est:q.e,col:S.libros.length%LC.length,ini:h,ses:[],citas:[]})},
   ses(){const l=libro(),p=+q.p;if(!(p>l.act&&p<=l.pag))return;l.ses.push({f:h,p:p-l.act,m:+q.m||0});l.act=p;l.est='leyendo';if(p>=l.pag){l.est='leido';l.fin=h;avisa('Libro terminado.')}else avisa('Guardado.')},
   cita(){const l=libro();(l.citas||(l.citas=[])).push({x:q.x.trim(),p:q.p.trim()})}})[f.dataset.s]();guarda();pinta()});
document.addEventListener('visibilitychange',()=>{ult=Date.now();if(document.visibilityState==='hidden'){if(mic)paraMic();escribe()}else if(U.hoy!==iso())pinta()});addEventListener('pagehide',escribe);
(async()=>{await carga();const d=S.ing.dias[iso()];if(S.ing.ini&&!(d&&d.listo))U.tab='ing';pinta();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
