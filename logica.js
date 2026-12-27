// Fechas y cálculos (sin pantalla), para poder probarlos aparte
const iso=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const aF=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)};
const mas=(s,n)=>{const d=aF(s);d.setDate(d.getDate()+n);return iso(d)};
const dif=(a,b)=>Math.round((aF(b)-aF(a))/864e5);
const SANGRA=['Ligero','Medio','Abundante'];
// Periodos a partir de los días con sangrado + inicios escritos a mano
function periodos(S,hoy){
  const dd=Object.keys(S.dias).filter(f=>f<=hoy&&S.dias[f].c&&SANGRA.includes(S.dias[f].c.flujo)).sort();
  const ep=[];for(const f of dd){const u=ep[ep.length-1];if(u&&dif(u.fin,f)<=2){u.fin=f}else ep.push({ini:f,fin:f,reg:true})}
  for(const f of S.cfg.inicios||[])if(f<=hoy&&!ep.some(e=>Math.abs(dif(e.ini,f))<=10))ep.push({ini:f,fin:mas(f,S.cfg.dura-1),reg:false});
  ep.sort((a,b)=>a.ini<b.ini?-1:1);
  const ok=[],entre=[];for(const e of ep){const u=ok[ok.length-1];if(u&&dif(u.ini,e.ini)<15)entre.push(e);else ok.push(e)}
  return{ok,entre}}
function resumenCiclo(S,hoy){
  const{ok,entre}=periodos(S,hoy);const largos=[];
  for(let i=1;i<ok.length;i++)largos.push({ini:ok[i-1].ini,n:dif(ok[i-1].ini,ok[i].ini)});
  const val=largos.map(l=>l.n).filter(n=>n>=15&&n<=90).slice(-6);
  const L=val.length?Math.round(val.reduce((a,b)=>a+b)/val.length):S.cfg.ciclo;
  const cerr=ok.filter(e=>e.reg&&dif(e.fin,hoy)>2).map(e=>dif(e.ini,e.fin)+1).slice(-6);
  const D=cerr.length?Math.round(cerr.reduce((a,b)=>a+b)/cerr.length):S.cfg.dura;
  const varia=val.length>1?Math.max(...val)-Math.min(...val):null;
  const ult=ok[ok.length-1]||null;
  return{ok,entre,largos,val,L,D,varia,ult,prox:ult?mas(ult.ini,L):null}}
function faseDe(S,f,R,hoy){
  if(!R.ult)return null;
  let i=R.ok.length-1;while(i>=0&&R.ok[i].ini>f)i--;
  if(i<0)return null;
  let ini=R.ok[i].ini,L=R.L,futuro=false,sig=R.ok[i+1];
  if(sig)L=dif(ini,sig.ini);
  let n=dif(ini,f)+1;
  if(!sig&&n===L+1&&f===hoy)return{k:S.cfg.horm?'hor':'lut',n,L,ov:L-14};
  if(!sig&&n>L){ if(f<=hoy)return{k:S.cfg.horm?'hor':'ret',n,L,tarde:n-L-1};
    // Proyección: si hay retraso, el siguiente ciclo arranca hoy como pronto
    const base=mas(ini,L)<hoy?hoy:mas(ini,L);const m=dif(base,f);if(m<0)return{k:'ret',n,L};ini=mas(base,Math.floor(m/L)*L);n=dif(ini,f)+1;futuro=true}
  const dur=sig||futuro||!R.ok[i].reg?R.D:Math.max(R.D,dif(R.ok[i].ini,R.ok[i].fin)+1);
  const real=!futuro&&R.ok[i].reg&&dif(R.ok[i].fin,hoy)>2?dif(R.ok[i].ini,R.ok[i].fin)+1:dur;
  const ov=Math.max(real+2,L-14);
  const o={n,L,ov,fut:futuro||f>hoy,fertil:!S.cfg.horm&&n>=ov-5&&n<=ov};
  o.k=n<=real?'men':S.cfg.horm?'hor':n<ov-1?'fol':n<=ov+1?'ovu':'lut';return o}
function alertas(S,hoy){
  const R=resumenCiclo(S,hoy),A=[];const add=(nivel,t,x)=>A.push({nivel,t,x});
  const ult=[];for(let i=0;i<4;i++){const c=S.dias[mas(hoy,-i)]&&S.dias[mas(hoy,-i)].c;if(c)ult.push([i,c])}
  const h=ult.filter(u=>u[0]<=1).map(u=>u[1]);const sin=c=>c.sint||[];
  if(h.some(c=>c.cambio==='1h'))add('urgente','Empapar una toalla o tampón cada hora','Si pasa varias horas seguidas, o te sientes débil o mareada, ve a urgencias hoy.');
  if(h.some(c=>sin(c).includes('Fiebre')&&['Tampón','Copa'].includes(c.prod)&&(['Brote en la piel','Mareo o debilidad','Desmayo','Náuseas','Diarrea'].some(x=>sin(c).includes(x)))))
    add('urgente','Fiebre usando tampón o copa','Con brote, vómito, diarrea o mareo puede ser síndrome de choque tóxico. Retira el tampón o la copa y ve a urgencias ya.');
  if(h.some(c=>sin(c).includes('Desmayo')))add('urgente','Tuviste un desmayo','Si hay sangrado fuerte, dolor intenso o posible embarazo, ve a urgencias.');
  if(h.some(c=>c.dolor>=8&&(sin(c).includes('Fiebre')||sin(c).includes('Dolor a un lado'))))add('urgente','Dolor muy fuerte','Un dolor intenso a un lado o con fiebre necesita valoración hoy, sobre todo si hay posibilidad de embarazo.');
  if(ult.some(u=>(u[1].animo||[]).includes('Sin esperanza')))add('consulta','Te has sentido sin esperanza','No tienes que esperar a que pase el ciclo. Habla hoy con alguien de confianza o con un profesional. Si sientes que estás en peligro, llama al 123.');
  if(h.some(c=>c.cambio==='2h'))add('consulta','Sangrado abundante','Cambiar toalla o tampón antes de 2 horas es señal de sangrado abundante. Coméntalo en consulta y pregunta por un examen de hierro.');
  if(ult.some(u=>u[1].coag==='Grandes'))add('consulta','Coágulos grandes','Coágulos del tamaño de una moneda de unos 2,5 cm o más merecen consulta.');
  if(ult.some(u=>u[1].dolor>=7||u[1].impide))add('consulta','El dolor te está frenando','Un dolor que impide tus actividades no es algo que haya que aguantar. Pide cita.');
  if(ult.some(u=>sin(u[1]).includes('Dolor al orinar')||sin(u[1]).includes('Mal olor o picazón')))add('consulta','Posible infección','Dolor al orinar, mal olor o picazón conviene revisarlos en consulta.');
  if(R.ult){const e=R.ult,dur=dif(e.ini,e.fin)+1;
    if(e.reg&&dur>7&&dif(e.fin,hoy)<=5)add('consulta','El periodo pasó de 7 días','Va en '+dur+' días. Consulta si se repite o si pasa de 8.');
    const n=dif(e.ini,hoy);
    if(!S.cfg.horm){
      if(n>=90)add('consulta','90 días sin periodo','Si no hay embarazo ni lactancia, pide cita.');
      else if(n-R.L>=7)add('ojo','Retraso de '+(n-R.L)+' días','Si hay posibilidad de embarazo, haz una prueba. Si es negativa y no llega, repítela en una semana.');
      const fu=R.largos.slice(-3).filter(l=>l.n<24||l.n>38);
      if(fu.length)add('consulta','Ciclos fuera de lo usual','Lo usual es de 24 a 38 días y registraste '+fu.map(l=>l.n).join(', ')+'. Coméntalo en consulta.');
      if(R.varia>9)add('ojo','Tus ciclos varían '+R.varia+' días','Las fechas estimadas son poco confiables por ahora.')}}
  if(R.entre.some(e=>dif(e.ini,hoy)<=30))add('consulta','Sangrado entre periodos','Anota cuándo y cuánto. Si se repite, consulta.');
  const pre=R.ult&&!S.cfg.horm?dif(hoy,R.prox):null;
  if(pre!==null&&pre>=0&&pre<=3)add('ojo',pre===0?'El periodo se espera hoy':'El periodo se espera en '+pre+(pre===1?' día':' días'),'Lleva contigo lo que usas.');
  return A}
// Dictado: compara palabra por palabra
const norm=w=>w.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'%]/g,'');
function compara(obj,esc){
  const a=obj.split(/\s+/).filter(w=>norm(w)),b=esc.split(/\s+/).filter(w=>norm(w));
  const n=a.length,m=b.length,T=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=norm(a[i])===norm(b[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const r=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&norm(a[i])===norm(b[j])){r.push(['ok',a[i]]);i++;j++}
    else if(j<m&&(i>=n||T[i][j+1]>=T[i+1][j])){r.push(['sobra',b[j]]);j++}else{r.push(['falta',a[i]]);i++}}
  return{r,pct:Math.round(100*T[0][0]/Math.max(n,m,1))}}
const frases=t=>(t.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)||[]).map(s=>s.trim()).filter(Boolean);
// Inglés: meta del día con deuda del día anterior
const BLO={dic:{n:'Dictado lento',m:15,c:'#BCD7F5'},lec:{n:'Lectura C1',m:15,c:'#BFE3D0'},spk:{n:'Speaking',m:20,c:'#F5B8CB'},esc:{n:'Vocabulario y escritura',m:10,c:'#FBE0A3'}};
const VOZ_MIN=300,PAL_MIN=50;
const segI=d=>d?Object.values(d.seg||{}).reduce((a,b)=>a+b,0):0;
function metaIng(S,f){const ini=S.ing.ini;if(!ini||f<=ini)return 60;
  const ay=S.ing.dias[mas(f,-1)];const mAy=ay&&ay.meta||60;const falta=ay&&ay.listo?0:Math.max(0,mAy-Math.floor(segI(ay)/60));
  return 60+Math.min(30,falta)}
function faltaBloque(d,k){const s=(d.seg&&d.seg[k]||0),f=[];const m=Math.ceil((BLO[k].m*60-s)/60);if(m>0)f.push(m+' min');
  if(k==='dic'&&!d.dicOk)f.push('un dictado calificado');if(k==='lec'&&!d.lecOk)f.push('las preguntas');
  if(k==='spk'&&(d.voz||0)<VOZ_MIN)f.push(Math.ceil((VOZ_MIN-(d.voz||0))/60)+' min de voz real');
  if(k==='esc'&&!d.nueOk)f.push('las palabras nuevas');
  if(k==='esc'&&(d.pal||0)<PAL_MIN)f.push((PAL_MIN-(d.pal||0))+' palabras escritas');return f}
const ingListo=(d,meta)=>!!d&&Object.keys(BLO).every(k=>!faltaBloque(d,k).length)&&segI(d)>=meta*60;
function racha(S,hoy){let n=0,f=S.ing.dias[hoy]&&S.ing.dias[hoy].listo?hoy:mas(hoy,-1);while(S.ing.dias[f]&&S.ing.dias[f].listo){n++;f=mas(f,-1)}return n}
function rutinaHoy(S,hoy){
  const c=S.dias[hoy]&&S.dias[hoy].c;const fu=S.ent.filter(e=>e.tipo==='fue').sort((a,b)=>a.f<b.f?1:-1);
  if(c&&(c.dolor>=6||c.ener&&c.ener<=2))return{k:'S',por:'Hoy anotaste '+(c.dolor>=6?'dolor alto':'poca energía')+'. Muévete suave o descansa.'};
  const u=fu.filter(e=>e.rut&&e.rut!=='S')[0];const sig=u?{A:'B',B:'C',C:'A'}[u.rut]||'A':'A';
  if(u&&u.f===hoy)return{k:sig,por:'Ya hiciste fuerza hoy. Esta es la que sigue, después de un día de descanso.',hecha:true};
  if(u&&dif(u.f,hoy)===1)return{k:'S',por:'Ayer hiciste fuerza. Hoy va mejor caminar o movilidad; mañana sigue '+RUTINAS[sig].n.toLowerCase()+'.'};
  return{k:sig,por:u?'Toca por orden: la última fue '+RUTINAS[u.rut].n.toLowerCase()+'.':'Para empezar.'}}

// Palabras nuevas del día: 5 profesionales y 3 del lugar, en orden
const PRO=GLOS.filter(g=>g[0]==='pro').flatMap(g=>g[2]),LOC=GLOS.filter(g=>g[0]==='loc').flatMap(g=>g[2]);
const nuevas=n=>[...PRO.slice(n*5,n*5+5),...LOC.slice(n*3,n*3+3)];
const DIAS_NUE=Math.max(Math.ceil(PRO.length/5),Math.ceil(LOC.length/3));
