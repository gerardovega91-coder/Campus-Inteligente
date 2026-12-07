const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],sl=ms=>new Promise(r=>setTimeout(r,ms)),R=(a,b)=>a+Math.random()*(b-a);
const nz=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

/* ===== Intro: video de monitoreo a distancia ===== */
let done=false;const iv=$("#iv"),iv2=$("#iv2");
[iv,iv2].forEach(v=>v.play().catch(()=>{}));
$("#enter").onclick=entrar;
addEventListener("keydown",e=>{if(!done&&(e.code==="Space"||e.code==="Enter")){e.preventDefault();entrar()}});
$("#snd").onclick=()=>{iv.muted=!iv.muted;$("#snd").textContent=iv.muted?"🔇 Activar sonido":"🔊 Sonido activado";iv.play().catch(()=>{})};
const hudT=setInterval(()=>{if(done)return;const o=(S.nd||[]).filter(n=>n.on).length;$("#h1").textContent=o+"/"+(S.nd||[]).length;$("#h2").textContent=Math.round(R(28,64))+" ms";$("#h3").textContent=f(kwT())+" kW";
  $("#clk").textContent="CAM-01 · "+new Date().toLocaleTimeString("es-MX")},900);
function entrar(){if(done)return;done=true;clearInterval(hudT);$("#intro").classList.add("out");$("#app").hidden=false;go("dash");setTimeout(()=>{$("#intro").hidden=true;iv.pause();iv2.pause()},950);
  setTimeout(()=>{bot("¡Campus en línea! Pregúntame por consumo, alertas, nodos o servicios. Escribe “ayuda” para ver todo lo que sé, o toca 🎙 y habla.")},900)}

/* ===== Datos simulados ===== */
const S={hoy:812,mes:18420,kw:Array.from({length:24},()=>R(190,240)),ed:[{n:"Aulas A",kw:64,u:110},{n:"Laboratorios",kw:96,u:130},{n:"Biblioteca",kw:48,u:90},{n:"Administración",kw:36,u:70}],
 sv:[["💡","Iluminación","kW",42,20,70],["❄️","Climatización","kW",88,50,130],["💧","Agua","L/min",120,60,200],["🖥️","Cómputo","kW",31,15,50],["🛗","Elevadores","kW",9,3,18],["🚗","Estacionamiento EV","kW",12,4,20],["🌱","Riego","L/min",35,0,90],["📹","Seguridad","cámaras",62,58,64]].map(a=>({i:a[0],n:a[1],u:a[2],v:a[3],lo:a[4],hi:a[5],on:1})),
 al:[{t:"09:12",m:"Aula 204: luces encendidas sin presencia",ok:0}],tar:2.1};
const MSG=["Laboratorios: consumo sobre el umbral","Nodo ESP32-07 sin conexión por 15 min","Climatización: temperatura fuera de rango","Biblioteca: consumo nocturno inusual"];
const hora=()=>new Date().toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"});
const kwT=()=>S.ed.reduce((a,e)=>a+e.kw,0),abiertas=()=>S.al.filter(a=>!a.ok).length;
function alerta(m){S.al.unshift({t:hora(),m,ok:0});}
function tick(){
  S.ed.forEach(e=>{e.kw=Math.max(15,Math.min(e.u+40,e.kw+R(-6,6)+(e.kw>e.u?-8:0)))});
  S.sv.forEach(s=>{s.v=s.on?Math.max(s.lo,Math.min(s.hi,s.v+R(-.06,.06)*(s.hi-s.lo))):0});
  const k=kwT();S.kw.push(k);S.kw.shift();S.hoy+=k*2.5/3600*30;S.mes+=k*2.5/3600*30;
  if(Math.random()<.04)alerta(MSG[Math.floor(R(0,MSG.length))]);
  S.ed.forEach(e=>{if(e.kw>e.u&&!e._a){e._a=1;alerta(e.n+": consumo sobre el umbral ("+Math.round(e.kw)+" kW)")}if(e.kw<=e.u)e._a=0});
  nodosTick();draw();
}
setInterval(()=>{if(done)tick()},2500);

/* ===== Vistas ===== */
const TIT={dash:"Panel",serv:"Servicios",alert:"Alertas",demo:"Demo y simulador",mon:"Monitoreo remoto"};let vista="dash";
function go(v){vista=v;$("#tit").textContent=TIT[v];$$(".v").forEach(x=>x.hidden=x.id!=="v-"+v);$$("nav a").forEach(a=>a.classList.toggle("on",a.dataset.v===v));draw()}
$$("nav a").forEach(a=>{a.onclick=()=>go(a.dataset.v);a.onkeydown=e=>e.key==="Enter"&&go(a.dataset.v)});
const f=(n,d=0)=>n.toLocaleString("es-MX",{maximumFractionDigits:d});
function line(c,a){const x=c.getContext("2d"),w=c.width=c.clientWidth*devicePixelRatio,h=c.height=c.clientHeight*devicePixelRatio,mn=Math.min(...a)-10,mx=Math.max(...a)+10;
  const px=i=>i/(a.length-1)*w,py=v=>h-(v-mn)/(mx-mn)*h*.9-h*.05;const cs=getComputedStyle(document.documentElement);
  x.clearRect(0,0,w,h);x.beginPath();a.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));x.strokeStyle=cs.getPropertyValue("--cu");x.lineWidth=3*devicePixelRatio;x.lineJoin="round";x.stroke();
  x.lineTo(w,h);x.lineTo(0,h);x.fillStyle=cs.getPropertyValue("--cu")+"22";x.fill()}
function draw(){
  if(vista==="mon")dibujaMon();
  if(vista==="dash"){const el=$("#v-dash");
    if(!el.dataset.ok){el.dataset.ok=1;el.innerHTML=`<div class="k" id="kp"></div><div class="gr"><div class="pn"><h3>Potencia del campus (últimas lecturas)</h3><canvas class="ch" id="cl"></canvas></div><div class="pn"><h3>Potencia por edificio</h3><div id="eb"></div></div><div class="pn"><h3>Recomendaciones de ahorro</h3><ul class="l"><li>Apaga la iluminación tras 15 min sin presencia.</li><li>Revisa el consumo nocturno de Biblioteca.</li><li>Concentra los laboratorios en bloques de horario.</li></ul></div></div>`}
    const k=kwT();$("#kp").innerHTML=[["Consumo hoy",f(S.hoy)+" kWh"],["Consumo del mes",f(S.mes)+" kWh"],["Costo del mes","$"+f(S.mes*S.tar)],["Potencia actual",f(k)+" kW"],["Alertas abiertas",abiertas()],["CO₂ del mes",f(S.mes*.435/1000,1)+" t"]].map(a=>`<div><span>${a[0]}</span><b>${a[1]}</b></div>`).join("");
    $("#eb").innerHTML=S.ed.map(e=>`<div class="bar ${e.kw>e.u?"hot":""}"><span>${e.n}</span><i style="width:${Math.min(100,e.kw/(e.u+40)*100)}%"></i><b>${f(e.kw)}</b></div>`).join("");line($("#cl"),S.kw)}
  if(vista==="serv")$("#v-serv").innerHTML=`<p style="color:var(--mu);margin:0">Cada tarjeta representa un sensor o nodo. Pulsa el botón para apagar o encender el servicio.</p><div class="sv">${S.sv.map((s,i)=>`<div class="sc ${s.on?"":"off"}"><span class="ic">${s.i}</span><strong>${s.n}</strong><b>${f(s.v)} <small>${s.u}</small></b><button class="${s.on?"g":""}" data-i="${i}">${s.on?"Apagar":"Encender"}</button></div>`).join("")}</div>`,
    $$("#v-serv button").forEach(b=>b.onclick=()=>{S.sv[b.dataset.i].on^=1;draw()});
  if(vista==="alert")$("#v-alert").innerHTML=`<div class="pn"><h3>Alertas</h3><ul class="l">${S.al.length?S.al.map((a,i)=>`<li><span>${a.t} · ${a.m}</span>${a.ok?"✔":`<button class="g" data-i="${i}">Atender</button>`}</li>`).join(""):"<li>Sin alertas</li>"}</ul></div>`,
    $$("#v-alert button").forEach(b=>b.onclick=()=>{S.al[b.dataset.i].ok=1;draw()});
}
const log=t=>{const l=$("#log");l.textContent=`[${new Date().toLocaleTimeString("es-MX")}] ${t}\n`+(l.textContent.startsWith("Esperando")?"":l.textContent)};
function nodo(){const e=S.ed[Math.floor(R(0,4))],v=Math.round(R(1,10))*10;log(`POST /ingest  {"nodo":"ESP32-0${Math.ceil(R(1,9))}","espacio":"${e.n}","kw":${f(e.kw,1)},"presencia":${Math.random()<.6?1:0},"temp":${f(R(21,27),1)}}\n   → 200 OK, lectura guardada`);tick()}
$("#bNodo").onclick=nodo;
$("#bPico").onclick=()=>{const e=S.ed[1];e.kw=e.u+35;log(`PICO simulado en ${e.n}: ${f(e.kw)} kW (umbral ${e.u})\n   → alerta creada`);tick()};
let au;$("#bAuto").onclick=()=>{if(au){clearInterval(au);au=0}else{nodo();au=setInterval(nodo,3000)}$("#bAuto").textContent="⏱ Auto: "+(au?"ENCENDIDO":"apagado")};
$("#bDemo").onclick=demo;

/* ===== Cerebro del asistente (chat y voz) ===== */
function resp(t){
  const n=nz(t),h=(...w)=>w.some(x=>n.includes(x));
  const X=extra(n,h);if(X)return X;
  const sv=[["ilumin",0],["luz",0],["luces",0],["climat",1],["agua",2],["comput",3],["elevad",4],["estacion",5],["rieg",6],["segur",7]];
  if(h("apaga","desactiva","enciende","prende","activa")){const m=sv.find(x=>n.includes(x[0]));if(m){const s=S.sv[m[1]],on=h("enciende","prende")||(h("activa")&&!h("desactiva"));s.on=on?1:0;draw();return `Listo, ${on?"encendí":"apagué"} ${s.n}.`}return "Dime qué servicio: iluminación, climatización, agua, cómputo, elevadores, estacionamiento, riego o seguridad."}
  if(h("hola","buenas"))return "Hola, soy el asistente del campus. Pregúntame por consumo, alertas, servicios o recomendaciones.";
  if(h("hoy"))return `Hoy el campus lleva ${f(S.hoy)} kilovatios hora, unos ${f(S.hoy*S.tar)} pesos.`;
  if(h("mes","mensual","costo"))return `En el mes van ${f(S.mes)} kilovatios hora, cerca de ${f(S.mes*S.tar)} pesos.`;
  if(h("edificio","laboratorio","aula","biblioteca","administracion")){const m=[...S.ed].sort((a,b)=>b.kw-a.kw);return `Ahora mismo ${m[0].n} consume más, con ${f(m[0].kw)} kilovatios. Le siguen ${m[1].n} con ${f(m[1].kw)} y ${m[2].n} con ${f(m[2].kw)}.`}
  if(h("alerta","falla","incidencia")){go("alert");const a=S.al.filter(x=>!x.ok);return a.length?`Hay ${a.length} alertas abiertas. La más reciente: ${a[0].m}.`:"No hay alertas abiertas."}
  if(h("servicio")){go("serv");return `Hay ${S.sv.filter(s=>s.on).length} de ${S.sv.length} servicios activos. Te los muestro.`}
  if(h("sensor","dispositivo","estado","nodo"))return "Los 24 nodos ESP32 reportan en línea, salvo uno que está en revisión.";
  if(h("recomend","ahorr"))return "Apaga la iluminación tras quince minutos sin presencia, revisa el consumo nocturno y agrupa los laboratorios por horario.";
  if(h("predic","manana","semana","pronostico"))return `Se esperan unos ${f(S.hoy*1.04+300)} kilovatios hora mañana, con un pico entre la una y las cuatro de la tarde.`;
  if(h("panel","inicio")){go("dash");return "Aquí está el panel general."}
  if(h("demo","simul")){go("demo");return "Abro el simulador para que generes lecturas."}
  if(h("ayuda","puedes"))return "Prueba: consumo de hoy, consumo por edificio, alertas, apaga la climatización, recomendaciones o predicción.";
  return "No lo entendí. Prueba con: estado de nodos, consumo de hoy, temperatura, alertas, apaga la iluminación o escribe ayuda.";
}

/* ===== Chat ===== */
const ms=$("#ms");const add=(t,c)=>{const d=document.createElement("div");d.className="m "+c;d.textContent=t;ms.appendChild(d);ms.scrollTop=ms.scrollHeight};
const bot=t=>add(t,"b");
function enviar(t){t=t.trim();if(!t)return;add(t,"u");$("#ct").value="";setTimeout(()=>bot(resp(t)),350)}
$("#fChat").onclick=()=>$("#chat").hidden=!$("#chat").hidden;$("#cX").onclick=()=>$("#chat").hidden=true;
$("#cs").onclick=()=>enviar($("#ct").value);$("#ct").onkeydown=e=>e.key==="Enter"&&enviar($("#ct").value);
async function escribe(t){$("#chat").hidden=false;const i=$("#ct");i.value="";for(const ch of t){i.value+=ch;await sl(45)}await sl(300);enviar(t)}

/* ===== Voz: esfera interactiva ===== */
const oc=$("#orb"),ox=oc.getContext("2d");let mode="idle",amp=0,run=false,rec=null;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const CH=["¿Cuánto consumo hoy?","Estado de los nodos","Apaga la climatización","¿Cuánto puedo ahorrar?","Repite"];
$("#chips").innerHTML=CH.map(c=>`<button>${c}</button>`).join("");$$("#chips button").forEach(b=>b.onclick=()=>simVoz(b.textContent));
function orb(t){
  if(!run)return;const tg=mode==="listen"?R(.35,1):mode==="speak"?.45+.4*Math.abs(Math.sin(t/140)):.12+.06*Math.sin(t/600);amp+=(tg-amp)*.18;
  const w=640,c=w/2;ox.clearRect(0,0,w,w);const g=ox.createRadialGradient(c,c,20,c,c,200+amp*70);g.addColorStop(0,"#ffd9a8");g.addColorStop(.5,"#ffa24a");g.addColorStop(1,"#ffa24a00");
  ox.fillStyle=g;ox.beginPath();ox.arc(c,c,120+amp*60,0,7);ox.fill();
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2,l=14+amp*90*(.4+.6*Math.abs(Math.sin(i*1.7+t/220)));ox.strokeStyle=mode==="speak"?"#4fd1b0":"#ffe2bd";ox.lineWidth=6;ox.lineCap="round";
    ox.beginPath();ox.moveTo(c+Math.cos(a)*215,c+Math.sin(a)*215);ox.lineTo(c+Math.cos(a)*(215+l),c+Math.sin(a)*(215+l));ox.stroke()}
  requestAnimationFrame(orb)}
function abrirVoz(){$("#voz").hidden=false;$("#tr").textContent="";$("#an").textContent="";$("#st").textContent="Toca la esfera para hablar";mode="idle";if(!run){run=true;requestAnimationFrame(orb)}}
function cerrarVoz(){$("#voz").hidden=true;run=false;mode="idle";speechSynthesis.cancel();try{rec&&rec.abort()}catch(e){}}
$("#fVoz").onclick=$("#bVoz").onclick=()=>{abrirVoz();escuchar()};$("#vX").onclick=cerrarVoz;oc.onclick=escuchar;
function escuchar(){
  if(!SR){$("#st").textContent="Tu navegador no tiene reconocimiento de voz";$("#an").textContent="Usa Chrome o Edge, o toca uno de los comandos de abajo para ver cómo funciona.";return}
  try{speechSynthesis.cancel();rec=new SR();rec.lang="es-MX";rec.interimResults=true;rec.maxAlternatives=1;mode="listen";$("#st").textContent="Escuchando…";$("#an").textContent="";
    rec.onresult=e=>{const r=e.results[e.results.length-1];$("#tr").textContent="“"+r[0].transcript+"”";if(r.isFinal)procesa(r[0].transcript)};
    rec.onerror=()=>{mode="idle";$("#st").textContent="No pude escucharte. Toca la esfera o elige un comando."};rec.onend=()=>{if(mode==="listen"){mode="idle";if(ml&&run)setTimeout(escuchar,300)}};rec.start()}catch(e){}}
async function simVoz(t){abrirVoz();mode="listen";$("#st").textContent="Escuchando (simulado)…";$("#an").textContent="";$("#tr").textContent="";
  let s="";for(const ch of t){s+=ch;$("#tr").textContent="“"+s+"”";await sl(55)}await sl(250);procesa(t)}
function procesa(t){t=t.replace(/^(oye|hey|hola)?\s*campus[,.\s]*/i,"");const n=nz(t);
  if(/^(para|silencio|callate|detente)/.test(n)){speechSynthesis.cancel();mode="idle";$("#st").textContent="Silencio";return}
  if(/^(cierra|salir|adios)/.test(n)){cerrarVoz();return}
  const r=/repite/.test(n)&&lastR?lastR:resp(t);lastR=r;add(t,"u");add(r,"b");$("#st").textContent="Respondiendo…";$("#an").textContent=r;hablar(r)}
function hablar(t){mode="speak";if(!("speechSynthesis" in window)){setTimeout(()=>{mode="idle";$("#st").textContent="Toca la esfera para hablar"},2500);return}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-MX";const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith("es"));if(v)u.voice=v;
  u.onend=u.onerror=()=>{mode="idle";$("#st").textContent=ml?"Escuchando…":"Toca la esfera para hablar";if(ml&&run)setTimeout(escuchar,400)};speechSynthesis.speak(u)}

/* ===== Demo guiada ===== */
async function demo(){
  const t=$("#tour"),say=async(x,ms=2800)=>{t.hidden=false;t.textContent=x;await sl(ms)};
  cerrarVoz();$("#chat").hidden=true;
  go("dash");await say("1 de 5 · El panel recibe lecturas de los nodos cada pocos segundos");
  go("serv");await say("2 de 5 · Cada servicio es un sensor; aquí apago la iluminación");S.sv[0].on=0;draw();await sl(1200);S.sv[0].on=1;
  S.ed[1].kw=S.ed[1].u+30;tick();go("alert");await say("3 de 5 · Un pico de consumo genera una alerta automática");
  $("#tour").textContent="4 de 5 · Pregunta al chat en lenguaje natural";await escribe("¿cuánto consumo hoy?");await sl(2200);$("#chat").hidden=true;
  t.textContent="5 de 5 · O dilo en voz alta";await simVoz("apaga la climatización");await sl(6000);cerrarVoz();go("dash");
  await say("Listo. Ahora pruébalo tú: toca 🎙 o escribe en el chat.",3000);t.hidden=true}

/* ===== Monitoreo remoto de nodos ===== */
S.nd=["Aulas A","Aulas A","Laboratorios","Laboratorios","Biblioteca","Biblioteca","Administración","Estacionamiento"].map((z,i)=>({id:"ESP32-0"+(i+1),z,t:R(21,27),r:-R(45,75),b:R(60,100),on:1}));
function nodosTick(){S.nd.forEach(n=>{if(!n.on)return;n.t=Math.max(18,Math.min(34,n.t+R(-.4,.4)));n.r=Math.max(-90,Math.min(-40,n.r+R(-3,3)));n.b=Math.max(5,n.b-R(0,.15));
  if(Math.random()<.015){n.on=0;alerta("Nodo "+n.id+" ("+n.z+") sin conexión")}})}
function reinicia(i){const n=S.nd[i];log("Reiniciando "+n.id+" a distancia…");n.on=0;draw();setTimeout(()=>{n.on=1;n.b=Math.max(n.b,60);log(n.id+" reconectado → 200 OK");draw()},1800)}
function csv(){const r=["nodo,zona,temp_c,senal_dbm,bateria_pct,estado",...S.nd.map(n=>[n.id,n.z,f(n.t,1),f(n.r),f(n.b),n.on?"en linea":"caido"].join(","))].join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([r],{type:"text/csv"}));a.download="informe-campus.csv";a.click()}
function dibujaMon(){const on=S.nd.filter(n=>n.on).length;
  $("#v-mon").innerHTML=`<div class="pn"><h3>Monitoreo a distancia · ${on}/${S.nd.length} nodos en línea</h3><div style="display:flex;gap:.5rem;flex-wrap:wrap"><button id="mRep">⬇ Descargar informe CSV</button><button class="g" id="mAll">🔄 Reconectar caídos</button></div></div><div class="sv">${S.nd.map((n,i)=>`<div class="sc ${n.on?"":"off"}"><span class="ic">${n.on?"🟢":"🔴"}</span><strong>${n.id} · ${n.z}</strong><span>🌡 ${f(n.t,1)}°C · 📶 ${f(n.r)} dBm · 🔋 ${f(n.b)}%</span><button class="g" data-i="${i}">${n.on?"Reiniciar":"Reconectar"}</button></div>`).join("")}</div>`;
  $$("#v-mon .sc button").forEach(b=>b.onclick=()=>reinicia(+b.dataset.i));$("#mAll").onclick=()=>S.nd.forEach((n,i)=>n.on||reinicia(i));$("#mRep").onclick=csv}

/* ===== Más inteligencia para chat y voz ===== */
const prom=k=>S.nd.reduce((a,n)=>a+n[k],0)/S.nd.length;
function extra(n,h){
  const nav={servicios:"serv",alertas:"alert",panel:"dash",monitoreo:"mon",demo:"demo",simulador:"demo"};
  if(h("ve a","abre","muestrame","llevame","ir a")){const k=Object.keys(nav).find(x=>n.includes(x));if(k){go(nav[k]);return "Abriendo "+TIT[nav[k]]+"."}}
  if(h("atiende todas","resuelve","limpia alertas","borra alertas")){const c=abiertas();S.al.forEach(a=>a.ok=1);draw();return c?`Listo, atendí ${c} alertas.`:"No había alertas abiertas."}
  if(h("reinicia","reconecta")){const c=S.nd.map((x,i)=>x.on?-1:i).filter(i=>i>=0);if(!c.length)return "Todos los nodos están en línea, no hay nada que reconectar.";c.forEach(reinicia);return `Reconectando ${c.length} nodo${c.length>1?"s":""} a distancia.`}
  if(h("nodo","monitoreo","en linea","conectad")){const c=S.nd.filter(x=>!x.on);go("mon");return c.length?`${S.nd.length-c.length} de ${S.nd.length} nodos en línea. Sin conexión: ${c.map(x=>x.id).join(", ")}.`:`Los ${S.nd.length} nodos están en línea. Latencia promedio de unos 40 milisegundos.`}
  if(h("temperatura","calor","frio"))return `La temperatura promedio de los espacios es ${f(prom("t"),1)} grados. El punto más cálido es ${[...S.nd].sort((a,b)=>b.t-a.t)[0].z}.`;
  if(h("bateria"))return `Los nodos tienen ${f(prom("b"))}% de batería en promedio. La más baja es ${f(Math.min(...S.nd.map(x=>x.b)))}%.`;
  if(h("senal","wifi","rssi"))return `La señal promedio es de ${f(prom("r"))} decibeles, es una conexión estable.`;
  if(h("co2","carbono","huella","ambient"))return `Este mes el campus emitió cerca de ${f(S.mes*.435/1000,1)} toneladas de CO₂. Reducir un 10% de consumo evitaría ${f(S.mes*.435/10000,1)} toneladas.`;
  if(h("ayer","comparar","compara"))return `Hoy llevas ${f(S.hoy)} kilovatios hora; ayer cerraste en unos ${f(S.hoy*1.12)}. Vas aproximadamente 11% por debajo.`;
  if(h("cuanto puedo ahorrar","ahorro posible","potencial"))return `Con las recomendaciones activas podrías ahorrar cerca de ${f(S.mes*S.tar*.12)} pesos al mes, un 12% aproximado.`;
  if(h("agua")&&!h("apaga","enciende"))return `El consumo de agua es de ${f(S.sv[2].v)} litros por minuto.`;
  if(h("mayor consumo","que consume mas","servicio que mas")){const m=[...S.sv].filter(s=>s.u==="kW").sort((a,b)=>b.v-a.v)[0];return `El servicio que más energía usa es ${m.n}, con ${f(m.v)} kilovatios.`}
  if(h("pico","provoca"))return (()=>{const e=S.ed[1];e.kw=e.u+35;tick();return `Simulé un pico en ${e.n}; ya se generó la alerta.`})();
  if(h("informe","descarga","exporta","reporte")){csv();return "Descargué el informe de nodos en formato CSV."}
  if(h("modo oscuro","oscuro")){document.documentElement.dataset.theme="dark";return "Modo oscuro activado."}
  if(h("modo claro","claro")){document.documentElement.dataset.theme="light";return "Modo claro activado."}
  if(h("hora","fecha","dia es"))return "Son las "+hora()+" del "+new Date().toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"})+".";
  if(h("quien eres","que eres","como te llamas"))return "Soy el asistente energético del campus. Monitoreo nodos, consumo y alertas, y obedezco comandos de voz.";
  if(h("que haces","que sabes","funciones"))return "Puedo informar consumo, alertas, nodos, temperatura, batería, CO₂, ahorro y predicción; apagar o encender servicios, reiniciar nodos, atender alertas, exportar informes y cambiar de pantalla.";
  if(h("gracias"))return "¡Con gusto! Aquí sigo monitoreando el campus.";
  if(h("adios","hasta luego","nos vemos"))return "Hasta luego. El campus queda bajo vigilancia.";
  if(h("chiste"))return "¿Por qué el sensor fue al psicólogo? Porque tenía demasiadas lecturas sin resolver.";
  return null}
const sug=["Estado de nodos","Consumo de hoy","Alertas","Temperatura","¿Cuánto puedo ahorrar?","Descargar informe"];
$("#cc").innerHTML=sug.map(c=>`<button>${c}</button>`).join("");$$("#cc button").forEach(b=>b.onclick=()=>enviar(b.textContent));

/* ===== Voz: manos libres, palabra de activación y órdenes ===== */
let ml=false,lastR="";
$("#vMl").onclick=()=>{ml=!ml;$("#vMl").textContent="🎧 Manos libres: "+(ml?"encendido":"apagado");if(ml&&mode==="idle")escuchar()};
