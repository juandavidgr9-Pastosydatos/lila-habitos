/* Conexión Bluetooth con caminadoras Domyos.
   1) Si la caminadora ofrece el estándar FTMS, solo lee.
   2) Si no (T900C), usa el protocolo propio de Domyos, según lo documentado por el proyecto QZ (qdomyos-zwift).
   Esta app nunca arranca la banda ni cambia su velocidad o inclinación. Solo reenvía la orden de PARAR. */
const FTMS=0x1826,TDATA=0x2acd,
 D_SRV='49535343-fe7d-4ae5-8fa9-9fafd205e455',D_W='49535343-8841-43f4-a8d4-ecbe34729bb3',D_N='49535343-1e4d-4bd9-ba61-23c647249616';
function leeFTMS(v){ // Treadmill Data (0x2ACD)
  const f=v.getUint16(0,true);let p=2;const o={};
  if(!(f&1)){o.kmh=v.getUint16(p,true)/100;p+=2}
  if(f&2)p+=2;
  if(f&4){o.km=(v.getUint16(p,true)+(v.getUint8(p+2)<<16))/1000;p+=3}
  if(f&8){o.inc=v.getInt16(p,true)/10;p+=4}
  return o}
function leeDomyos(b){ // paquete de estado de 26 bytes
  if(b.length!==26||b[0]!==0xf0||b[1]!==0xbc)return null;
  const i=(b[2]<<8)|b[3];
  return{kmh:b[7]/10,km:((b[12]<<8)|b[13])/10,inc:Math.max(0,i>10000?(i-65512)/10:(i-1000)/10),boton:b[22]}}
class Caminadora{
  constructor(on){this.on=on;this.km=0;this.kmh=0;this.inc=0;this.seg=0;this.t=0;this.estado='';this.buf=null;this.vivo=false;this.dato=false}
  static hay(){return !!navigator.bluetooth}
  _s(e){this.estado=e;this.on(this)}
  async conectar(){
    this._s('Buscando la caminadora…');
    this.dev=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'Domyos'},{namePrefix:'DOMYOS'},{services:[FTMS]}],optionalServices:[D_SRV,FTMS]});
    this.dev.addEventListener('gattserverdisconnected',()=>{this.vivo=false;this.kmh=0;this._s('Se desconectó. Lo caminado sigue aquí.')});
    this._s('Conectando…');
    const g=await this.dev.gatt.connect();
    let s=null;try{s=await g.getPrimaryService(FTMS)}catch(e){}
    if(s){const c=await s.getCharacteristic(TDATA);
      c.addEventListener('characteristicvaluechanged',e=>this._dato(leeFTMS(e.target.value)));
      await c.startNotifications();this.vivo=true;this._s('Conectada. Esperando datos…');return}
    s=await g.getPrimaryService(D_SRV);
    this.w=await s.getCharacteristic(D_W);const n=await s.getCharacteristic(D_N);
    n.addEventListener('characteristicvaluechanged',e=>this._trozo(new Uint8Array(e.target.value.buffer,e.target.value.byteOffset,e.target.value.byteLength)));
    await n.startNotifications();this.vivo=true;this._s('Conectada. Esperando datos…');
    for(const c of[[0xf0,0xa3,0x93],[0xf0,0xa4,0x94],[0xf0,0xa5,0x95],[0xf0,0xab,0x9b]]){await this._w(c);await this._esp(400)}
    this._ciclo()}
  _w(a){const d=new Uint8Array(a);this.cola=(this.cola||Promise.resolve()).catch(()=>{}).then(()=>
    this.w.properties&&this.w.properties.writeWithoutResponse&&this.w.writeValueWithoutResponse?this.w.writeValueWithoutResponse(d):this.w.writeValue(d));return this.cola}
  _esp(ms){return new Promise(r=>setTimeout(r,ms))}
  async _ciclo(){let n=0;
    while(this.vivo){try{await this._w([0xf0,0xac,0x9c]);if(!this.dato&&++n===8)await this._w([0xf0,0xc4,0x03,0xb7])}
      catch(e){if(!this.vivo)break}
      if(!this.dato&&n===20)this._s('Conectada, pero no llegan datos. Anota los km a mano al terminar.');
      await this._esp(500)}}
  _trozo(b){ // la T900 parte el paquete en 20 + 6 bytes
    if(b.length===20&&b[0]===0xf0){this.buf=b;return}
    if(this.buf&&b.length<20){const j=new Uint8Array(this.buf.length+b.length);j.set(this.buf);j.set(b,this.buf.length);b=j}
    this.buf=null;const o=leeDomyos(b);if(!o)return;
    if(o.boton===7)this._w([0xf0,0xc8,0x00,0xb8]).catch(()=>{});
    this._dato(o)}
  _dato(o,ahora=Date.now()){
    if(o.kmh!=null)this.kmh=o.kmh;if(o.inc!=null)this.inc=o.inc;
    const dt=this.t?Math.min((ahora-this.t)/1000,5):0;this.t=ahora;
    if(this.kmh>0){this.seg+=dt;this.km+=this.kmh*dt/3600}
    // El tablero manda si se aleja de lo calculado
    if(o.km!=null){if(this.tab==null?this.km>0&&o.km<this.km-.15:o.km<this.tab-.05)this.off=this.km-o.km; // el tablero volvió a cero: se suma
      this.tab=o.km;const k=o.km+(this.off||0);if(k>0&&Math.abs(k-this.km)>.1)this.km=k}
    this.dato=true;this._s(this.kmh>0?'Caminando':'Conectada. La banda está quieta.')}
  soltar(){this.vivo=false;try{this.dev&&this.dev.gatt.disconnect()}catch(e){}}
}
const codigoCam=c=>`LILA-${c.km.toFixed(2)}-${Math.round(c.seg/60)}-${Math.floor(Date.now()/60000).toString(36)}`;
const leeCodigo=t=>{const m=/LILA-(\d+(?:\.\d+)?)-(\d+)-([0-9a-z]+)/i.exec(t||'');return m?{km:+m[1],min:+m[2],ts:parseInt(m[3],36)*60000}:null};
