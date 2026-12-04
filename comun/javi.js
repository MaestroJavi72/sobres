/* ============================================================
   JAVIFICACIÓN · pieza común para todos los módulos
   ------------------------------------------------------------
   - DATOS: dónde se guarda todo. Hoy: Formulario de Google (escribir)
     + Hoja publicada como CSV (leer). Si algún día se cambia de sistema
     (Firebase…), solo hay que cambiar este archivo.
   - ALUMNOS: lista base en data/alumnos.json + cambios del panel del profe
     (altas, bajas, nombre, aspecto), que se guardan en la Hoja.
   - TEMAS: Harry Potter / Vengadores / Pokémon, según el trimestre o
     elegido en el panel del profe.
   - MODO PRUEBA: en el ordenador (localhost) o con ?prueba en la dirección
     no se envía nada a la Hoja.
   Uso en un módulo:  <script src="../comun/javi.js"></script>
                      JAVI.listo(function(){ ... });
   ============================================================ */
(function(){
'use strict';

var REGISTRO = {
  formAction: 'https://docs.google.com/forms/d/e/1FAIpQLSd_kTfsYHYK8F3jv0WmYJpsMfw1rYLVOrZiIHzH6Mb-4JuAaw/formResponse',
  entradas: { alumno:'entry.1643177071', accion:'entry.1324105340', cartaId:'entry.2081350872', tipo:'entry.1036866207', carta:'entry.704758731' },
  csvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTfXYmi9evsMT7EtFrDVG3xALHoudOA2v299Yhgm4vEffLMs5KtcLnBO-jckirvRU7ogMaHCOZe_PNQ/pub?gid=326777813&single=true&output=csv'
};

/* Palabras de cada mundo (para que los módulos hablen el idioma del tema).
   moneda/moneda1: plural/singular · simbolo: lo que lleva la moneda dibujada
   boveda: el tesoro de la clase · lugar: «¡FIESTA EN …!» */
var TEMAS = {
  hp:         { n:'Harry Potter', mundo:'Mundo mágico',       trimestre:1, icono:'🔮',
                moneda:'galeones', moneda1:'galeón',  simbolo:'G', boveda:'Bóveda de Gringotts',        lugar:'Gringotts',
                ef:'El Campo de Quidditch', efIc:'🧹' },
  vengadores: { n:'Vengadores',   mundo:'Mundo de héroes',    trimestre:2, icono:'🛡️',
                moneda:'créditos', moneda1:'crédito', simbolo:'★', boveda:'Cámara acorazada del Cuartel', lugar:'el Cuartel',
                ef:'El Cuartel de los Héroes', efIc:'🛡️' },
  pokemon:    { n:'Pokémon',      mundo:'Mundo de criaturas', trimestre:3, icono:'⚡',
                moneda:'monedas',  moneda1:'moneda',  simbolo:'⚡', boveda:'Hucha del Gimnasio',          lugar:'el Gimnasio',
                ef:'El Gimnasio de Entrenadores', efIc:'⚡' }
};

/* ---------- dónde está la web (para encontrar data/ y los módulos) ---------- */
var yo = document.currentScript && document.currentScript.src || '';
var BASE = yo ? yo.replace(/comun\/javi\.js.*$/, '') : '../';

/* MODO PRUEBA fijo: en el ordenador (localhost) o con ?prueba */
var PRUEBA_FIJA = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:' || /[?&]prueba/.test(location.search);
/* CÓDIGO PARA ACTUAR: todo se ve, pero solo se guarda en la Hoja con el código.
   Al escribirlo, sirve 30 minutos en este aparato (todas las páginas); luego se vuelve a pedir.
   Sin código, la página funciona como DEMOSTRACIÓN: se puede tocar todo, pero no se guarda nada. */
var LLAVE = 'javi-llave', DURACION_LLAVE = 30*60*1000;
function llave(){ var t = +(leerLocal(LLAVE)||0); return t && Date.now()-t >= 0 && Date.now()-t < DURACION_LLAVE ? t : 0; }
var PRUEBA = PRUEBA_FIJA || !llave();
/* 30/10/2026: si el código se escribe en otra pestaña después de abrir esta, esta página tiene PRUEBA = true desde el principio.
   Para no perder nada sin avisar (le pasó a Javi con una misión de La Copa), al enviar se mira la llave en ese momento. */
function enviarDeVerdad(){ return !PRUEBA_FIJA && !!llave(); }
/* ?candado en el ordenador: enseña el candado para probarlo, sin enviar nada nunca */
var PROBAR_CANDADO = PRUEBA_FIJA && /[?&]candado/.test(location.search);
var DEMO = PROBAR_CANDADO ? !llave() : (!PRUEBA_FIJA && PRUEBA);
var ES_PROFE = true;   /* todo se ve para todos; para guardar hace falta el código */

/* ---------- utilidades ---------- */
function normal(n){ return String(n||'').trim().toLowerCase(); }
function pad(n){ return n<10 ? '0'+n : ''+n; }
function clave(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function rnd(){ try{ var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]/4294967296; }catch(e){ return Math.random(); } }
function idMov(){ return '#g'+Date.now().toString(36)+Math.floor(rnd()*1e8).toString(36); }
function leerLocal(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function guardarLocal(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function fechaFila(t){
  var m = String(t||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if(m) return m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]);
  m = String(t||'').match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[0] : '';
}
function leerCSV(texto){
  var filas=[], fila=[], cur='', q=false, i, c;
  for(i=0;i<texto.length;i++){
    c=texto[i];
    if(q){ if(c==='"'){ if(texto[i+1]==='"'){ cur+='"'; i++; } else q=false; } else cur+=c; }
    else if(c==='"'){ q=true; }
    else if(c===','){ fila.push(cur); cur=''; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&texto[i+1]==='\n') i++; fila.push(cur); cur=''; filas.push(fila); fila=[]; }
    else cur+=c;
  }
  if(cur!==''||fila.length){ fila.push(cur); filas.push(fila); }
  return filas;
}

/* ============================================================
   DATOS
   Cada fila: { alumno, accion, cartaId, tipo, carta, dia, id, nuevo }
   ============================================================ */
var CLAVE_PEND = PRUEBA ? 'javi-prueba-pendientes' : 'javi-pendientes';
var pendientes = [];
try{ pendientes = JSON.parse(leerLocal(CLAVE_PEND)||'[]') || []; }catch(e){ pendientes = []; }
function guardarPend(){ guardarLocal(CLAVE_PEND, JSON.stringify(pendientes)); }

var filasCSV = [], horaCSV = null, promesaCSV = null;

/* 30/10/2026: Google sirve a veces una copia ANTIGUA de la Hoja publicada (una misión de La Copa aparecía y desaparecía).
   Si llega una copia con menos filas que la mejor vista en este aparato, se vuelve a pedir (hasta 4 veces) y nunca se cambia
   lo que ya se tiene por algo más viejo (localStorage javi-hoja-filas). */
function pedirCSV(intento){
  return fetch(REGISTRO.csvUrl+'&t='+Date.now()+'-'+intento, { cache:'no-store' })
    .then(function(r){ if(!r.ok) throw new Error('Hoja '+r.status); return r.text(); })
    .then(function(t){
      var f = leerCSV(t).slice(1), max = Math.max(filasCSV.length, +(leerLocal('javi-hoja-filas')||0));
      if(f.length < max && intento < 4) return new Promise(function(ok){ setTimeout(ok, 700); }).then(function(){ return pedirCSV(intento+1); });
      if(f.length < filasCSV.length) return null;   /* sigue siendo vieja: nos quedamos con la que había */
      if(f.length > +(leerLocal('javi-hoja-filas')||0)) guardarLocal('javi-hoja-filas', String(f.length));
      return f;
    });
}
function leerHoja(){
  promesaCSV = pedirCSV(0)
    .then(function(f){
      if(!f) return filasCSV;
      filasCSV = f; horaCSV = new Date();
      var vistos = {};
      filasCSV.forEach(function(f){ var m = String(f[5]||'').match(/#g[a-z0-9]+/); if(m) vistos[m[0]] = 1; });
      var ahora = Date.now();
      pendientes = pendientes.filter(function(p){ return !vistos[p.id] && (ahora-p.t) < 48*3600*1000; });
      guardarPend();
      return filasCSV;
    });
  return promesaCSV;
}

function filas(){
  var out = [], vistos = {};
  filasCSV.forEach(function(f){
    var m = String(f[5]||'').match(/#g[a-z0-9]+/), id = m ? m[0] : '';
    if(id) vistos[id] = 1;
    out.push({ alumno:f[1]||'', accion:f[2]||'', cartaId:String(f[3]||'').trim(), tipo:f[4]||'', carta:String(f[5]||''), dia:fechaFila(f[0]), marca:f[0]||'', id:id });
  });
  pendientes.forEach(function(p){
    if(vistos[p.id]) return;
    out.push({ alumno:p.alumno, accion:p.accion, cartaId:String(p.cartaId), tipo:p.tipo||'', carta:p.id+(p.carta?' · '+p.carta:''), dia:clave(new Date(p.t)), marca:'', id:p.id, nuevo:true });
  });
  return out;
}

/* escribir una fila: { alumno, accion, cartaId, tipo, carta } → devuelve el id (#g…) */
function escribir(d, opc){
  var p = { id:idMov(), alumno:d.alumno, accion:d.accion, cartaId:d.cartaId==null ? '' : String(d.cartaId), tipo:d.tipo||'', carta:d.carta||'', t:Date.now() };
  pendientes.push(p); guardarPend();
  /* opc.libre: se guarda aunque no se haya escrito el código (el farol del baño); nunca en el ordenador de pruebas */
  if(enviarDeVerdad() || (opc && opc.libre && !PRUEBA_FIJA)){
    var e = REGISTRO.entradas, body = new URLSearchParams();
    body.set(e.alumno, p.alumno); body.set(e.accion, p.accion); body.set(e.cartaId, p.cartaId); body.set(e.tipo, p.tipo);
    body.set(e.carta, p.id+(p.carta ? ' · '+p.carta : ''));
    fetch(REGISTRO.formAction, { method:'POST', mode:'no-cors', body:body }).catch(function(){});
  }
  return p.id;
}

/* ============================================================
   ALUMNOS
   Los cambios del panel se guardan como filas
     Alumno «ALUMNOS · 4ºA», Acción «Alumnos», CartaId = alta | baja | vuelve | nombre | aspecto,
     Tipo = nombre del alumno, Carta = #id · {datos en JSON}
   ============================================================ */
var BASE_ALUMNOS = null;
var ASPECTO = ['chica','pelo','colorPelo','piel','gafas','mecha','ropa'];

function cargarBase(){
  return fetch(BASE+'data/alumnos.json', { cache:'no-store' })
    .then(function(r){ if(!r.ok) throw new Error('alumnos.json '+r.status); return r.json(); })
    .then(function(j){ BASE_ALUMNOS = j.grupos || {}; return BASE_ALUMNOS; });
}
function jsonDe(carta){
  var i = String(carta||'').indexOf('{'); if(i<0) return {};
  try{ return JSON.parse(String(carta).slice(i)); }catch(e){ return {}; }
}
function grupoCompleto(g){
  if(!BASE_ALUMNOS || !BASE_ALUMNOS[g]) return null;
  var base = BASE_ALUMNOS[g], lista = base.alumnos.map(function(a){ var o = {}; for(var k in a) o[k] = a[k]; o.activo = true; return o; });
  var alias = {}, k = normal('ALUMNOS · '+g);
  lista.forEach(function(a){ (a.antes||[]).forEach(function(v){ alias[normal(v)] = a.n; }); delete a.antes; });   /* nombres anteriores (data/alumnos.json) */
  function busca(n){ var x = normal(n); for(var i=0;i<lista.length;i++) if(normal(lista[i].n)===x) return lista[i]; return null; }
  filas().forEach(function(f){
    if(normal(f.alumno)!==k || normal(f.accion)!=='alumnos') return;
    var op = normal(f.cartaId), d = jsonDe(f.carta), a = busca(f.tipo), i;
    if(op==='alta'){
      if(a){ a.activo = true; }
      else { var nu = { n:String(d.n||f.tipo).trim(), activo:true }; ASPECTO.forEach(function(c){ if(d[c]!=null) nu[c] = d[c]; }); if(nu.n) lista.push(nu); }
    } else if(op==='baja' && a){ a.activo = false; }
    else if(op==='vuelve' && a){ a.activo = true; }
    else if(op==='nombre' && a && d.a && !busca(d.a)){
      var viejo = a.n; a.n = String(d.a).trim();
      for(i in alias) if(normal(alias[i])===normal(viejo)) alias[i] = a.n;
      alias[normal(viejo)] = a.n;
    } else if(op==='aspecto' && a){ ASPECTO.forEach(function(c){ if(c in d){ if(d[c]===null || d[c]==='') delete a[c]; else a[c] = d[c]; } }); }
  });
  return { grupo:g, sistema:base.sistema, tema:base.tema||null, asignaturas:base.asignaturas||[], tutoria:!!base.tutoria, todos:lista, alias:alias };
}
/* lo que necesitan los módulos: nombres activos, chicas, aspecto y nombres antiguos */
function grupo(g){
  var c = grupoCompleto(g); if(!c) return null;
  var act = c.todos.filter(function(a){ return a.activo; });
  var pers = {};
  act.forEach(function(a){ var o = {}, hay = false; ['pelo','colorPelo','piel','gafas','mecha','ropa'].forEach(function(k){ if(a[k]!=null){ o[k] = a[k]; hay = true; } }); if(hay) pers[a.n] = o; });
  return {
    grupo:g, sistema:c.sistema, tema:c.tema, asignaturas:c.asignaturas, tutoria:c.tutoria,
    nombres: act.map(function(a){ return a.n; }),
    chicas: act.filter(function(a){ return a.chica; }).map(function(a){ return a.n; }),
    personajes: pers, alias: c.alias, todos: c.todos
  };
}
function grupos(){ return BASE_ALUMNOS ? Object.keys(BASE_ALUMNOS) : []; }
/* ÁMBITO: los módulos abiertos desde una sección de la portada solo muestran sus clases
   ?ambito=tutoria → 4ºA (la tutoría) · ?ambito=ef → 3ºA, 3ºB y 4ºB */
var AMBITO = (location.search.match(/[?&]ambito=(tutoria|ef)\b/)||[])[1] || null;
function gruposVisibles(){
  var gs = grupos();
  if(AMBITO==='tutoria') return gs.filter(function(g){ return BASE_ALUMNOS[g].tutoria; });
  if(AMBITO==='ef') return gs.filter(function(g){ var b = BASE_ALUMNOS[g]; return b.sistema==='ef' || (b.asignaturas||[]).indexOf('EF')>=0; });   /* 4ºA también tiene EF con Javi */
  return gs;
}
function conAmbito(url){ if(!AMBITO) return url; var p = url.split('#'); return p[0]+(p[0].indexOf('?')>=0 ? '&' : '?')+'ambito='+AMBITO+(p[1] ? '#'+p[1] : ''); }
/* VOLVER: a la pantalla anterior; si no la hay (entrada directa o desde Google Sites), a la sección de la portada */
function destinoVolver(){ return BASE+(ES_PROFE ? '?profe' : '')+(AMBITO==='ef' ? '#ef' : AMBITO==='tutoria' ? '#tutoria' : ''); }
function volver(destino){
  try{
    if(document.referrer && new URL(document.referrer).origin===location.origin && history.length>1){ history.back(); return; }
  }catch(e){}
  location.href = destino || destinoVolver();
}
/* cualquier enlace con data-volver se comporta como «← Volver» */
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('[data-volver]'); if(!a) return;
  e.preventDefault(); volver(a.getAttribute('data-volver') || a.getAttribute('href'));
});
function cambiarAlumno(g, op, nombre, datos){
  return escribir({ alumno:'ALUMNOS · '+g, accion:'Alumnos', cartaId:op, tipo:nombre, carta: datos ? JSON.stringify(datos) : '' });
}

/* ============================================================
   PUNTOS DE ALUMNOS (para la Ruleta, el Duelo de tablas…)
   Escribe con el mismo formato que la página de cada clase:
     4ºA (hogwarts): Alumno «Nombre»,      Acción «Galeones», CartaId = puntos
     EF:             Alumno «3ºA · Nombre», Acción «Galeones», CartaId = puntos
   y lo deja también en los «pendientes» de esa página para que se vea al momento.
   En EF aplica las cartas Duplex (×2) y Triplex (×3) usadas ese día.
   ============================================================ */
var PEND_APP = { hogwarts:'gringotts-pendientes', ef:'ef-pendientes' };
var CARTAS_MULT_EF = { '10':2, '11':3 };   /* nº de carta de EF → multiplicador */
function sistemaDe(g){ var b = BASE_ALUMNOS && BASE_ALUMNOS[g]; return b && b.sistema || 'ef'; }
function claveAlumno(g, nombre){ return sistemaDe(g)==='hogwarts' ? nombre : g+' · '+nombre; }
function multiplicadorEF(g, nombre){
  if(sistemaDe(g)!=='ef') return 1;
  var k = normal(g+' · '+nombre), hoy = clave(new Date()), m = 1;
  filas().forEach(function(f){
    if(normal(f.alumno)!==k || f.dia!==hoy || normal(f.accion).indexOf('uso')!==0) return;
    var x = CARTAS_MULT_EF[String(f.cartaId).replace(/\D/g,'')]; if(x) m = Math.max(m, x);
  });
  return m;
}
function darPuntos(g, nombre, n, motivo, detalle){
  var sis = sistemaDe(g), mult = sis==='ef' && n>0 ? multiplicadorEF(g, nombre) : 1;
  var p = { id:idMov(), alumno:claveAlumno(g, nombre), accion:'Galeones', n:n*mult, motivo:(motivo||'')+(mult>1 ? ' (×'+mult+')' : ''), extra:detalle||'', cartaId:'', t:Date.now() };
  var real = enviarDeVerdad(), key = (real ? '' : 'prueba-')+PEND_APP[sis], lista = [];
  try{ lista = JSON.parse(leerLocal(key)||'[]') || []; }catch(e){ lista = []; }
  lista.push(p); guardarLocal(key, JSON.stringify(lista));
  if(real){
    var e = REGISTRO.entradas, body = new URLSearchParams();
    body.set(e.alumno, p.alumno); body.set(e.accion, p.accion); body.set(e.cartaId, String(p.n)); body.set(e.tipo, p.motivo);
    body.set(e.carta, p.id+(p.extra ? ' · '+p.extra : ''));
    fetch(REGISTRO.formAction, { method:'POST', mode:'no-cors', body:body }).catch(function(){});
  } else console.info('[modo prueba] no se envía', p);
  return { id:p.id, n:p.n, mult:mult };
}
/* SONIDO AL DAR O QUITAR PUNTOS (pedido por Javi, 21/10/2026): sintetizado, sin archivos.
   Positivo: campanitas mágicas que suben (más notas cuantos más puntos). Negativo: «uooo» que baja. */
var sonCtx = null, CLAVE_SON_PUNTOS = 'javi-sonido-puntos';
/* 🔔/🔕: se guarda en este dispositivo y vale para Hogwarts y EF a la vez */
function sonidoPuntosActivo(){ return leerLocal(CLAVE_SON_PUNTOS)!=='no'; }
function botonSonidoPuntos(clase){
  var b = document.createElement('button'); b.type = 'button'; b.className = clase||'';
  function pintar(){ var on = sonidoPuntosActivo(); b.textContent = on ? '🔔' : '🔕'; b.title = on ? 'Silenciar el sonido de los puntos' : 'Activar el sonido de los puntos'; b.setAttribute('aria-pressed', String(!on)); b.setAttribute('aria-label', b.title); }
  b.addEventListener('click', function(){
    guardarLocal(CLAVE_SON_PUNTOS, sonidoPuntosActivo() ? 'no' : 'si');
    Array.prototype.forEach.call(document.querySelectorAll('[data-son-puntos]'), function(x){ x.pintar(); });
    if(sonidoPuntosActivo()) sonarPuntos(1);
  });
  b.setAttribute('data-son-puntos', ''); b.pintar = pintar; pintar();
  return b;
}
function sonarPuntos(n){
  if(!n || !sonidoPuntosActivo()) return;
  try{
    sonCtx = sonCtx || new (window.AudioContext||window.webkitAudioContext)(); if(sonCtx.state==='suspended') sonCtx.resume();
    var c = sonCtx, t0 = c.currentTime;
    function nota(f, t, dur, tipo, vol, fFin){
      var o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0+t);
      if(fFin) o.frequency.exponentialRampToValueAtTime(fFin, t0+t+dur);
      g.gain.setValueAtTime(0.0001, t0+t); g.gain.exponentialRampToValueAtTime(vol, t0+t+0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0+t+dur);
      o.connect(g); g.connect(c.destination); o.start(t0+t); o.stop(t0+t+dur+0.05);
    }
    /* 🎃 HALLOWEEN (comun/fiesta.js, 30/10/2026): sumar = órgano encantado + fantasma que sube; restar = puerta que cruje */
    if(document.documentElement.classList.contains('fiesta-halloween')){
      var vib = function(o, t, hz, cuanto){ var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = hz; lg.gain.value = cuanto; l.connect(lg); lg.connect(o.frequency); l.start(t0+t); l.stop(t0+t+2); };
      if(n>0){
        var men = [440, 523.25, 659.25, 880, 1046.5], km = Math.min(men.length, 2+Math.min(3, Math.abs(n)-1));
        for(var j=0;j<km;j++){ nota(men[j], j*0.11, 0.5, 'triangle', 0.13); nota(men[j]/2, j*0.11, 0.5, 'sine', 0.06); }
        var fa = c.createOscillator(), fg = c.createGain(), tf = t0 + km*0.11;   /* «uuuuh» del fantasma */
        fa.type = 'sine'; fa.frequency.setValueAtTime(700, tf); fa.frequency.exponentialRampToValueAtTime(1250, tf+0.9);
        fg.gain.setValueAtTime(0.0001, tf); fg.gain.exponentialRampToValueAtTime(0.09, tf+0.15); fg.gain.exponentialRampToValueAtTime(0.0001, tf+1);
        fa.connect(fg); fg.connect(c.destination); vib(fa, km*0.11, 6, 18); fa.start(tf); fa.stop(tf+1.05);
      } else {
        var pu = c.createOscillator(), pf = c.createBiquadFilter(), pg = c.createGain(), am = c.createOscillator(), amg = c.createGain();   /* puerta que cruje */
        pu.type = 'sawtooth'; pu.frequency.setValueAtTime(140, t0); pu.frequency.linearRampToValueAtTime(95, t0+0.8);
        pf.type = 'bandpass'; pf.frequency.value = 900; pf.Q.value = 4;
        am.frequency.value = 22; amg.gain.value = 0.05; am.connect(amg); amg.connect(pg.gain);
        pg.gain.setValueAtTime(0.06, t0); pg.gain.linearRampToValueAtTime(0.0001, t0+0.85);
        pu.connect(pf); pf.connect(pg); pg.connect(c.destination); pu.start(t0); am.start(t0); pu.stop(t0+0.9); am.stop(t0+0.9);
        nota(70, 0.82, 0.5, 'sine', 0.35, 40);   /* ¡pum! */
      }
      return;
    }
    if(n>0){
      var esc = [784, 988, 1175, 1568, 1976], k = Math.min(esc.length, 2+Math.min(3, Math.abs(n)-1));
      for(var i=0;i<k;i++){ nota(esc[i], i*0.07, 0.35, 'triangle', 0.16); nota(esc[i]*2, i*0.07+0.02, 0.25, 'sine', 0.05); }
      nota(2637, k*0.07, 0.5, 'sine', 0.06);   /* destello final */
    } else {
      nota(392, 0, 0.28, 'sawtooth', 0.07, 330); nota(311, 0.26, 0.55, 'sawtooth', 0.07, 220);
    }
  }catch(e){}
}
/* deshacer: el movimiento contrario (nunca se borra nada) */
function quitarPuntos(g, nombre, mov, motivo){
  return darPuntos(g, nombre, -mov.n, 'Anulado: '+(motivo||''), 'anula '+mov.id);
}

/* ============================================================
   MOVIMIENTOS DE UNA CLASE (para los logros y el resumen de la semana)
   Galeones de la Hoja + los que aún están solo en este aparato (pendientes de Hogwarts / EF).
   Quita los anulados («anula #g…») y las correcciones de Hogwarts («Corrección: …») con su original.
   Devuelve [{ nombre, n, motivo, extra, dia, id }] ordenados por día.
   ============================================================ */
function movimientosDe(g){
  var gr = grupo(g); if(!gr) return [];
  var hog = sistemaDe(g)==='hogwarts', pre = normal(g+' · '), set = {};
  gr.todos.forEach(function(a){ set[normal(a.n)] = a.n; });
  for(var k in gr.alias) set[k] = gr.alias[k];
  function nombreDe(al){
    var a = normal(al);
    if(hog) return a.indexOf(' · ')<0 ? set[a] || null : null;
    return a.indexOf(pre)===0 ? set[a.slice(pre.length).trim()] || null : null;
  }
  var out = [], vistos = {};
  filasCSV.forEach(function(f){
    if(normal(f[2]).indexOf('galeon')!==0) return;
    var m = String(f[5]||'').match(/#g[a-z0-9]+/), id = m ? m[0] : '', n = nombreDe(f[1]);
    if(id) vistos[id] = 1;
    if(n) out.push({ nombre:n, n:parseInt(f[3], 10) || 0, motivo:f[4]||'', extra:String(f[5]||''), dia:fechaFila(f[0]), id:id });
  });
  var lp = []; try{ lp = JSON.parse(leerLocal((PRUEBA ? 'prueba-' : '')+PEND_APP[hog ? 'hogwarts' : 'ef'])||'[]') || []; }catch(e){}
  lp.forEach(function(p){
    if(!p || vistos[p.id] || normal(p.accion).indexOf('galeon')!==0) return; vistos[p.id] = 1;
    var n = nombreDe(p.alumno); if(n) out.push({ nombre:n, n:+p.n || 0, motivo:p.motivo||'', extra:p.id+(p.extra ? ' · '+p.extra : ''), dia:clave(new Date(p.t)), id:p.id });
  });
  var fuera = {};
  out.forEach(function(m){ var x = m.extra.match(/anula (#g[a-z0-9]+)/); if(x){ fuera[x[1]] = 1; fuera[m.id] = 1; } });
  out.forEach(function(m, i){
    if(!/^corrección: /i.test(m.motivo) || fuera[m.id]) return;
    var mot = m.motivo.replace(/^corrección: /i, '');
    for(var j=i-1;j>=0;j--){ var o = out[j]; if(!fuera[o.id] && o.nombre===m.nombre && o.n===-m.n && o.motivo===mot){ fuera[o.id] = 1; fuera[m.id] = 1; return; } }
  });
  return out.filter(function(m){ return !fuera[m.id] && m.n; }).sort(function(a, b){ return a.dia<b.dia ? -1 : a.dia>b.dia ? 1 : 0; });
}

/* ============================================================
   LOGROS AUTOMÁTICOS (pedido por Javi, 21/10/2026)
   Se calculan solos con los movimientos de cada alumno; no se guardan en la Hoja.
   opc.extra(nombre) → logros que añade una página (p. ej. la casa campeona del mes en Hogwarts).
   Devuelve { nombre: [{ id, ic, n, d, ok, fecha, prog }] }
   ============================================================ */
var LOGROS = [
  { id:'racha5',  ic:'🔥', n:'Racha de 5',        d:'5 días de clase sumando puntos sin ningún negativo entre medias', meta:5,  tipo:'racha' },
  { id:'racha10', ic:'☄️', n:'Racha de 10',       d:'10 días de clase sumando puntos sin ningún negativo entre medias', meta:10, tipo:'racha' },
  { id:'gran',    ic:'💥', n:'Gran día',          d:'+10 o más en un solo día', meta:10, tipo:'dia' },
  { id:'acierto10', ic:'🎯', n:'Buena puntería',  d:'10 aciertos en juegos, ruletas y duelos', meta:10, tipo:'acierto' },
  { id:'acierto25', ic:'🏹', n:'Puntería de élite', d:'25 aciertos en juegos, ruletas y duelos', meta:25, tipo:'acierto' },
  { id:'compi3',  ic:'🤝', n:'Compi de confianza', d:'Compi del día 3 veces', meta:3, tipo:'compi' },
  { id:'fichas10', ic:'🦉', n:'Buen compañero',   d:'10 fichas de los compañeros en la coevaluación', meta:10, tipo:'ficha' }
];
function sinTilde(s){ return normal(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function logrosDe(g, opc){
  opc = opc || {};
  var gr = grupo(g); if(!gr) return {};
  var ms = movimientosDe(g), dias = [], porAl = {};
  ms.forEach(function(m){ if(dias.indexOf(m.dia)<0) dias.push(m.dia); (porAl[m.nombre] = porAl[m.nombre] || []).push(m); });
  var res = {};
  gr.nombres.forEach(function(nom){
    var l = porAl[nom] || [], porDia = {}, cuenta = { acierto:0, compi:0, ficha:0 }, hitos = { acierto:[], compi:[], ficha:[] };
    l.forEach(function(m){
      var d = porDia[m.dia] = porDia[m.dia] || { pos:0, neg:0 };
      if(m.n>0) d.pos += m.n; else d.neg += m.n;
      var mot = sinTilde(m.motivo), t = null;
      if(m.n>0 && mot.indexOf('acierto')===0) t = 'acierto';
      else if(m.n>0 && mot.indexOf('compi del dia')===0) t = 'compi';
      else if(m.n>0 && /coevaluacion/.test(sinTilde(m.extra))) t = 'ficha';
      if(t){ cuenta[t]++; hitos[t].push(m.dia); }
    });
    var racha = 0, mejor = 0, fRacha = {}, fGran = null, maxDia = 0;
    dias.forEach(function(d){
      var x = porDia[d]; if(!x) return;   /* un día sin nada suyo ni suma ni corta */
      if(x.neg<0){ racha = 0; return; }
      if(x.pos>0){ racha++; if(racha>mejor) mejor = racha; [5,10].forEach(function(r){ if(racha>=r && !fRacha[r]) fRacha[r] = d; }); }
      if(x.pos>=10 && !fGran) fGran = d;
      if(x.pos>maxDia) maxDia = x.pos;
    });
    res[nom] = LOGROS.filter(function(L){ return !(L.tipo==='compi' && sistemaDe(g)==='hogwarts'); }).map(function(L){   /* en 4ºA no hay Compi del día */
      var o = { id:L.id, ic:L.ic, n:L.n, d:L.d, ok:false, fecha:null, prog:'' };
      if(L.tipo==='racha'){ o.fecha = fRacha[L.meta] || null; o.prog = Math.min(racha, L.meta)+'/'+L.meta; }
      else if(L.tipo==='dia'){ o.fecha = fGran; o.prog = 'mejor día +'+maxDia; }
      else { o.fecha = hitos[L.tipo][L.meta-1] || null; o.prog = Math.min(cuenta[L.tipo], L.meta)+'/'+L.meta; }
      o.ok = !!o.fecha; return o;
    }).concat(opc.extra ? opc.extra(nom) || [] : []);
  });
  return res;
}
/* los logros conseguidos ahora: se compara con una foto tomada antes de dar los puntos */
function fotoLogros(g, opc){ var r = logrosDe(g, opc), f = {}; Object.keys(r).forEach(function(n){ f[n] = r[n].filter(function(o){ return o.ok; }).map(function(o){ return o.id; }); }); return f; }
function logrosNuevos(g, antes, opc){
  var r = logrosDe(g, opc), out = [];
  Object.keys(r).forEach(function(n){ r[n].forEach(function(o){ if(o.ok && (antes[n]||[]).indexOf(o.id)<0) out.push({ nombre:n, logro:o }); }); });
  return out;
}
var CSS_LOGRO =
  '.jv-logro{position:fixed;inset:0;z-index:9995;display:flex;align-items:center;justify-content:center;gap:2vw;flex-wrap:wrap;padding:20px;pointer-events:none;background:rgba(5,8,16,.5);animation:jvLgF 3.4s ease forwards}'+
  '@keyframes jvLgF{0%{opacity:0}8%{opacity:1}85%{opacity:1}100%{opacity:0}}'+
  '.jv-logro .tj{display:flex;flex-direction:column;align-items:center;gap:.3em;padding:.7em 1.4em;border-radius:26px;background:radial-gradient(circle at 50% 20%,#3b2a63,#1a1230);border:5px solid #f3d27a;color:#fff;text-align:center;box-shadow:0 0 60px rgba(243,210,122,.6);font:700 clamp(16px,2.6vw,30px)/1.2 Georgia,serif;animation:jvLgS .7s cubic-bezier(.2,1.6,.4,1) both;max-width:min(90vw,520px)}'+
  '@keyframes jvLgS{0%{transform:scale(.3) rotate(-10deg);opacity:0}100%{transform:none;opacity:1}}'+
  '.jv-logro .tj .ic{font-size:2.6em;line-height:1}'+
  '.jv-logro .tj .t{font:900 .7em/1 system-ui,sans-serif;letter-spacing:.2em;color:#f3d27a}'+
  '.jv-logro .tj .nm{font:900 1.15em/1.1 Cinzel,Georgia,serif}'+
  '.jv-logro .tj small{font:600 .6em/1.3 Georgia,serif;opacity:.9}';
function anunciarLogros(lista){
  if(!lista || !lista.length) return;
  if(!document.getElementById('jvCssLogro')){ var c = document.createElement('style'); c.id = 'jvCssLogro'; c.textContent = CSS_LOGRO; document.head.appendChild(c); }
  var v = document.querySelector('.jv-logro'); if(v) v.remove();
  v = document.createElement('div'); v.className = 'jv-logro'; v.setAttribute('aria-hidden', 'true');
  lista.slice(0, 4).forEach(function(x){
    var t = document.createElement('div'); t.className = 'tj';
    t.innerHTML = '<span class="t">¡NUEVO LOGRO!</span><span class="ic"></span><span class="nm"></span><span></span><small></small>';
    t.children[1].textContent = x.logro.ic; t.children[2].textContent = x.nombre; t.children[3].textContent = x.logro.n; t.children[4].textContent = x.logro.d;
    v.appendChild(t);
  });
  setTimeout(function(){ document.body.appendChild(v); if(sonidoPuntosActivo()) fanfarriaLogro(); }, 900);   /* después del aviso de la casa */
  setTimeout(function(){ v.remove(); }, 4400);
}
function fanfarriaLogro(){
  try{
    sonCtx = sonCtx || new (window.AudioContext||window.webkitAudioContext)(); if(sonCtx.state==='suspended') sonCtx.resume();
    var c = sonCtx, t0 = c.currentTime;
    [[523,0],[659,.12],[784,.24],[1047,.36],[784,.52],[1047,.64]].forEach(function(x){
      var o = c.createOscillator(), gn = c.createGain(); o.type = 'square'; o.frequency.value = x[0];
      gn.gain.setValueAtTime(0.0001, t0+x[1]); gn.gain.exponentialRampToValueAtTime(0.07, t0+x[1]+0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0+x[1]+(x[1]>.6 ? .6 : .2));
      o.connect(gn); gn.connect(c.destination); o.start(t0+x[1]); o.stop(t0+x[1]+.7);
    });
  }catch(e){}
}
/* chips de logros para un perfil (HTML); los que faltan salen apagados con lo que llevan */
function logrosHTML(l){
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  return '<div class="jv-logros">'+(l||[]).map(function(o){
    var f = o.fecha ? o.fecha.split('-') : null;
    return '<span class="lg'+(o.ok ? ' ok' : '')+'" title="'+esc(o.n+': '+o.d+(o.ok ? ' · conseguido el '+(+f[2])+'/'+(+f[1]) : ' · lleva '+o.prog))+'"><b>'+o.ic+'</b>'+esc(o.n)+(o.ok ? '' : '<small>'+esc(o.prog)+'</small>')+'</span>';
  }).join('')+'</div>';
}
var CSS_LOGROS_CHIPS =
  '.jv-logros{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}'+
  '.jv-logros .lg{display:inline-flex;align-items:center;gap:5px;padding:4px 10px 4px 6px;border-radius:999px;font:700 13px/1.2 Georgia,serif;border:1px dashed rgba(160,140,100,.6);opacity:.55;filter:grayscale(1)}'+
  '.jv-logros .lg b{font-size:17px}'+
  '.jv-logros .lg small{font:600 11px system-ui,sans-serif;opacity:.85}'+
  '.jv-logros .lg.ok{opacity:1;filter:none;border:1px solid #c9a34a;background:linear-gradient(180deg,rgba(243,210,122,.35),rgba(201,151,46,.25))}';
(function(){ var c = document.createElement('style'); c.textContent = CSS_LOGROS_CHIPS; (document.head||document.documentElement).appendChild(c); })();

/* ============================================================
   DIARIO DE CLASE (pedido por Javi, 21/10/2026)
   Fila: Alumno «DIARIO · 3ºA», Acción «Diario», CartaId «2026-10-22 · EF», Tipo «si» | «no» (¿se dio la sesión?),
         Carta = JSON { dado, hecho, pendiente, deberes }. Manda la última.
   «No se ha dado» (dado:false): la sesión de la SA de ese día y las siguientes se corren a las próximas clases.
   ============================================================ */
function diarios(g, asig){
  var k = normal('DIARIO · '+g), out = {};
  filas().forEach(function(f){
    if(normal(f.alumno)!==k || normal(f.accion)!=='diario') return;
    var p = f.cartaId.split(' · '); if(asig && (p[1]||'EF')!==asig) return;
    var j = jsonDeFila(f); if(!j) return;
    j.fecha = p[0]; j.asig = p[1]||'EF'; j.grupo = g; out[f.cartaId] = j;
  });
  return Object.keys(out).map(function(c){ return out[c]; }).sort(function(a, b){ return a.fecha<b.fecha ? -1 : a.fecha>b.fecha ? 1 : 0; });
}
function diarioDe(g, fecha, asig){ var l = diarios(g, asig).filter(function(d){ return d.fecha===fecha; }); return l[l.length-1] || null; }
/* el último diario anterior a una fecha (lo que quedó pendiente y los deberes) */
function diarioAnterior(g, fecha, asig){ var l = diarios(g, asig).filter(function(d){ return d.fecha<fecha; }); return l[l.length-1] || null; }
function guardarDiario(g, fecha, asig, d){
  return escribir({ alumno:'DIARIO · '+g, accion:'Diario', cartaId:claveSesion(fecha, asig), tipo:d.dado===false ? 'no' : 'si', carta:JSON.stringify({ dado:d.dado!==false, hecho:d.hecho||'', pendiente:d.pendiente||'', deberes:d.deberes||'' }) });
}
/* corre las sesiones de una SA desde el primer día «no se ha dado» a las siguientes clases de su horario */
function correrSesiones(s, saltar){
  if(!saltar.length || !HORARIO || !s.grupo) return;
  var k = -1;
  s.sesiones.forEach(function(x, i){ if(k<0 && x.fecha && saltar.indexOf(x.fecha)>=0) k = i; });
  if(k<0) return;
  var fes = festivos(), f = s.sesiones[k].fecha, i = k, v = 0, asig = s.asig||'EF';
  while(i < s.sesiones.length && v < 400){
    if(fes.indexOf(f)<0 && saltar.indexOf(f)<0){
      sesionesDelDia(f).filter(function(h){ return h.grupo===s.grupo && h.asig===asig; }).sort(function(a, b){ return a.ini.localeCompare(b.ini); }).forEach(function(h){
        if(i >= s.sesiones.length) return;
        var x = s.sesiones[i], a = h.ini.split(':'), b = h.fin.split(':');
        if(x.fecha!==f){ x.movida = x.fecha; x.fecha = f; x.ini = h.ini; x.duracion = ((+b[0]*60 + +b[1]) - (+a[0]*60 + +a[1]))+"'"; }
        i++;
      });
    }
    f = sumarDias(f, 1); v++;
  }
}
function fechaCorta(f){ var p = f.split('-'); return ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][diaSemana(f)]+' '+(+p[2])+'/'+(+p[1]); }
var CSS_DIARIO =
  '.jv-diario textarea{width:100%;min-height:58px;font:15px/1.35 Georgia,serif;padding:8px 10px;border-radius:10px;border:2px solid #b8934f;background:#fffaf0;color:#3a2a16;margin:2px 0 8px;resize:vertical}'+
  '.jv-diario label{display:block;text-align:left;font:800 13px/1.2 system-ui,sans-serif;color:#7a2030;margin-top:4px}'+
  '.jv-diario .dado{display:flex;gap:6px;margin:6px 0 10px}'+
  '.jv-diario .dado button{flex:1;font:800 14px/1.2 system-ui,sans-serif;padding:10px 8px;border-radius:12px;border:2px solid #b8934f;background:#fffaf0;color:#3a2a16;cursor:pointer}'+
  '.jv-diario .dado button[aria-pressed="true"]{background:#1c4d31;color:#fff;border-color:#1c4d31}'+
  '.jv-diario .dado button.no[aria-pressed="true"]{background:#7a2a22;border-color:#7a2a22}'+
  '.jv-diario .ses{font:600 14px/1.3 Georgia,serif;margin:0 0 4px;color:#3a2a16}'+
  '.jv-diario .avisoNo{font:600 13px/1.35 Georgia,serif;color:#7a2a22;background:rgba(122,42,34,.08);border-radius:10px;padding:6px 8px;margin:0 0 6px}'+
  '.jv-diario .caja{width:min(100%,520px);max-height:calc(100vh - 32px);overflow:auto;text-align:left}'+
  '.jv-diario .caja h2{text-align:center}';
/* ventana del diario. o = { grupo, fecha, asig, titulo, alGuardar } */
function abrirDiario(o){
  if(!document.getElementById('jvCssDiario')){ var c = document.createElement('style'); c.id = 'jvCssDiario'; c.textContent = CSS_LLAVE+CSS_DIARIO; document.head.appendChild(c); }
  var kb = 'javi-diario-borrador|'+o.grupo+'|'+o.fecha+'|'+o.asig, d = null;
  try{ d = JSON.parse(leerLocal(kb)); }catch(e){}
  d = d || diarioDe(o.grupo, o.fecha, o.asig) || { dado:true, hecho:'', pendiente:'', deberes:'' };
  var sd = sdaDeSesion(o.grupo, o.fecha, o.asig), tit = o.titulo || sd && sd.sesion.titulo || '';
  var velo = document.createElement('div'); velo.className = 'jv-velo jv-diario';
  velo.innerHTML = '<div class="jv-caja caja" role="dialog" aria-modal="true" aria-labelledby="jvDT"><h2 id="jvDT"></h2><p class="ses"></p>'+
    '<div class="dado"><button type="button" class="si" data-d="1">✅ Se ha dado</button><button type="button" class="no" data-d="0">⛔ No se ha dado</button></div>'+
    '<p class="avisoNo" hidden>Esta sesión y las siguientes de la situación de aprendizaje se correrán a las próximas clases.</p>'+
    '<label for="jvDh">Qué se ha hecho</label><textarea id="jvDh"></textarea>'+
    '<label for="jvDp">Queda pendiente</label><textarea id="jvDp"></textarea>'+
    '<label for="jvDd">Deberes</label><textarea id="jvDd"></textarea>'+
    '<div class="bts"><button type="button" class="no" data-x="cancelar">Cancelar</button><button type="button" class="si" data-x="guardar">💾 Guardar</button></div></div>';
  velo.querySelector('h2').textContent = '📓 Diario · '+o.grupo+' · '+(o.asig==='LCL' ? 'Lengua' : o.asig)+' · '+fechaCorta(o.fecha);
  velo.querySelector('.ses').textContent = tit ? (sd ? 'Sesión '+(sd.sesion.n||sd.i+1)+': ' : '')+tit : '';
  var dado = d.dado!==false;
  velo.querySelector('#jvDh').value = d.hecho||''; velo.querySelector('#jvDp').value = d.pendiente||''; velo.querySelector('#jvDd').value = d.deberes||'';
  function pintarDado(){
    velo.querySelector('[data-d="1"]').setAttribute('aria-pressed', String(dado));
    velo.querySelector('[data-d="0"]').setAttribute('aria-pressed', String(!dado));
    velo.querySelector('.avisoNo').hidden = dado || !sd;
    velo.querySelector('label[for="jvDh"]').textContent = dado ? 'Qué se ha hecho' : 'Qué se ha hecho en su lugar';
  }
  function datos(){ return { dado:dado, hecho:velo.querySelector('#jvDh').value.trim(), pendiente:velo.querySelector('#jvDp').value.trim(), deberes:velo.querySelector('#jvDd').value.trim() }; }
  velo.addEventListener('input', function(){ guardarLocal(kb, JSON.stringify(datos())); });
  velo.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    if(b.dataset.d){ dado = b.dataset.d==='1'; pintarDado(); guardarLocal(kb, JSON.stringify(datos())); return; }
    if(b.dataset.x==='cancelar'){ velo.remove(); return; }
    if(b.dataset.x==='guardar'){
      guardarLocal(kb, JSON.stringify(datos()));   /* si hay que escribir el código, al volver sigue escrito */
      if(!(!!llave() || (PRUEBA_FIJA && !PROBAR_CANDADO))){ velo.remove(); pedirCodigo({ titulo:'🔐 Código para guardar el diario', texto:'Escribe el código y, cuando la página vuelva, abre otra vez el diario: lo que has escrito sigue ahí.' }); return; }
      guardarDiario(o.grupo, o.fecha, o.asig, datos());
      try{ localStorage.removeItem(kb); }catch(err){}
      velo.remove(); if(o.alGuardar) o.alGuardar();
    }
  });
  pintarDado(); document.body.appendChild(velo);
  setTimeout(function(){ velo.querySelector('#jvDh').focus(); }, 50);
}
/* ============================================================
   ⏳ TIEMPO PARA BAJAR A EF (regla de Javi, 23/10/2026)
   El reloj NO se para: cuenta desde la hora de inicio de la clase en el horario.
   3º: si a los 20 minutos no se ha podido bajar, no se baja (teoría). 4º: 30 minutos.
   localStorage «tiempo-perdido|3ºA|fecha» = { bajada: ms cuando bajaron, inicio: ms si se empezó a mano }.
   ============================================================ */
function limiteBajar(g){ return /^3/.test(g) ? 20 : 30; }
function tiempoClase(g, fecha){
  fecha = fecha || clave(new Date());
  var k = 'tiempo-perdido|'+g+'|'+fecha, e = {};
  try{ e = JSON.parse(leerLocal(k)) || {}; }catch(err){ e = {}; }
  var L = limiteBajar(g), ini = e.inicio || null, h = null;
  if(!ini){
    h = sesionesDelDia(fecha).filter(function(s){ return s.grupo===g && s.asig==='EF'; }).sort(function(a, b){ return a.ini.localeCompare(b.ini); })[0];
    if(h && festivos().indexOf(fecha)<0){ var p = fecha.split('-'), a = h.ini.split(':'); ini = new Date(+p[0], +p[1]-1, +p[2], +a[0], +a[1]).getTime(); }
  }
  var r = { grupo:g, fecha:fecha, clave:k, limite:L, inicio:ini, fin:ini ? ini + L*60000 : null, bajada:e.bajada || null, aMano:!!e.inicio, lluvia:e.lluvia || null };
  var ahora = Date.now();
  if(r.lluvia){ r.estado = 'lluvia'; r.perdidos = 0; r.quedan = 0; r.fraccion = 0; return r; }   /* 🌧️ día de lluvia (Javi, 9/11/2026): el reloj se para y no cuenta como tiempo perdido */
  if(!ini) r.estado = 'sinclase';
  else if(r.bajada) r.estado = r.bajada <= r.fin ? 'bajada' : 'teoria';
  else if(ahora < ini) r.estado = 'antes';
  else if(ahora < r.fin) r.estado = 'corre';
  else r.estado = 'teoria';
  r.perdidos = !ini ? 0 : Math.max(0, Math.round(((r.bajada || Math.min(ahora, r.fin)) - ini)/60000));
  r.quedan = r.estado==='corre' ? Math.max(0, (r.fin - ahora)/1000) : 0;
  r.fraccion = r.estado==='corre' ? Math.min(1, (ahora - ini)/(L*60000)) : r.estado==='teoria' ? 1 : r.estado==='bajada' ? Math.min(1, (r.bajada - ini)/(L*60000)) : 0;
  return r;
}
function guardarTiempo(g, cambio){
  var k = 'tiempo-perdido|'+g+'|'+clave(new Date()), e = {};
  try{ e = JSON.parse(leerLocal(k)) || {}; }catch(err){ e = {}; }
  for(var x in cambio){ if(cambio[x]==null) delete e[x]; else e[x] = cambio[x]; }
  delete e.s; delete e.desde;   /* formato del primer medidor (22/10/2026) */
  guardarLocal(k, JSON.stringify(e));
}
function bajamos(g){ guardarTiempo(g, { bajada:Date.now() }); }
function deshacerBajada(g){ guardarTiempo(g, { bajada:null }); }
function empezarAhora(g){ guardarTiempo(g, { inicio:Date.now(), bajada:null }); }
function inicioDelHorario(g){ guardarTiempo(g, { inicio:null, bajada:null }); }
function diaDeLluvia(g){ guardarTiempo(g, { lluvia:Date.now(), bajada:null }); }
function quitarLluvia(g){ guardarTiempo(g, { lluvia:null }); }
/* resumen de una línea de un diario (para las tarjetas) */
function textoDiario(d){
  if(!d) return '';
  var t = [];
  if(d.dado===false) t.push('⛔ No se dio la sesión');
  if(d.hecho) t.push((d.dado===false ? 'En su lugar: ' : '✅ ')+d.hecho);
  if(d.pendiente) t.push('⏳ Pendiente: '+d.pendiente);
  if(d.deberes) t.push('🏠 Deberes: '+d.deberes);
  return t.join(' · ');
}

/* ============================================================
   HORARIO, PLANES DE SESIÓN Y SITUACIONES DE APRENDIZAJE
   - data/horario.json: sesiones de la semana (día, hora, grupo, asignatura)
   - Plan de una sesión: Alumno «PLAN · 4ºA», Acción «Plan», CartaId «2026-10-08 · LCL», JSON
   - SdA: Alumno «SDA · 4ºA», Acción «SdA», CartaId = id, Tipo = título, JSON (la última versión manda)
   - Días sin clase: ajuste «festivos» (fechas separadas por comas)
   ============================================================ */
var HORARIO = null;
function cargarHorario(){
  return fetch(BASE+'data/horario.json', { cache:'no-store' })
    .then(function(r){ if(!r.ok) throw new Error('horario.json '+r.status); return r.json(); })
    .then(function(j){ HORARIO = j; return j; });
}
function horario(){ return HORARIO; }
function diaSemana(f){ var p = f.split('-'); return new Date(+p[0], +p[1]-1, +p[2], 12).getDay(); }
function sesionesDelDia(f){ var d = diaSemana(f); return HORARIO ? HORARIO.sesiones.filter(function(s){ return s.dia===d; }) : []; }
function festivos(){
  var l = String(ajuste('festivos')||'').split(/[,\s]+/).filter(function(x){ return /^\d{4}-\d{2}-\d{2}$/.test(x); });
  ((HORARIO && HORARIO.festivos) || []).forEach(function(f){ if(l.indexOf(f)<0) l.push(f); });   /* fijos de data/horario.json */
  return l;
}
function sumarDias(f, n){ var p = f.split('-'), d = new Date(+p[0], +p[1]-1, +p[2]+n, 12); return clave(d); }
function lunesDe(f){ var d = diaSemana(f); return sumarDias(f, d===0 ? -6 : 1-d); }

function jsonDeFila(f){ var i = f.carta.indexOf('{'); if(i<0) return null; try{ return JSON.parse(f.carta.slice(i)); }catch(e){ return null; } }
function claveSesion(fecha, asig){ return fecha+' · '+(asig||'EF'); }
function planDe(g, fecha, asig){
  var k = normal('PLAN · '+g), c = claveSesion(fecha, asig), res = null;
  filas().forEach(function(f){ if(normal(f.alumno)===k && normal(f.accion)==='plan' && f.cartaId===c){ var j = jsonDeFila(f); if(j) res = j; } });
  return res;
}
function guardarPlan(g, fecha, asig, plan){
  return escribir({ alumno:'PLAN · '+g, accion:'Plan', cartaId:claveSesion(fecha, asig), tipo:plan.titulo||'Sesión', carta:JSON.stringify(plan) });
}
function fechasConPlan(g, asig){
  var k = normal('PLAN · '+g), fs = {};
  filas().forEach(function(f){ if(normal(f.alumno)===k && normal(f.accion)==='plan'){ var p = f.cartaId.split(' · '); if((p[1]||'EF')===(asig||'EF')) fs[p[0]] = 1; } });
  return Object.keys(fs).sort();
}
/* SdA escritas por Javi como documento (data/sda/indice.json): se ven en la planificación y tienen su página */
var SDA_FIJAS = [];
function cargarSdaFijas(){
  return fetch(BASE+'data/sda/indice.json', { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : { sdas:[] }; })
    .then(function(j){ SDA_FIJAS = (j.sdas||[]).map(function(x){ x.pagina = BASE+'sda/?id='+encodeURIComponent(x.id); return x; }); });
}
function sdas(){
  var por = {};
  SDA_FIJAS.forEach(function(x){
    if(!(x.grupos||[]).length){ por[x.id] = JSON.parse(JSON.stringify(x)); return; }
    /* la misma SA para varias clases («grupos»): una copia por clase con sus sesiones repartidas en su horario desde «inicio» */
    x.grupos.forEach(function(g){
      var c = JSON.parse(JSON.stringify(x)); delete c.grupos;
      c.id = x.id+'|'+g; c.base = x.id; c.grupo = g; c.pagina = x.pagina+'&grupo='+encodeURIComponent(g);
      /* «partes»: en una clase, una sesión que se da en varios días ({"3ºA":{"1":2}} = la sesión 1 en 2 días); n = nº de sesión original */
      var pt = (x.partes||{})[g] || {}, ses = [];
      c.sesiones.forEach(function(s, i){
        var k = +pt[i+1] || 1;
        for(var j=1;j<=k;j++){ var s2 = JSON.parse(JSON.stringify(s)); s2.n = i+1; if(k>1){ s2.titulo += ' ('+j+'.ª parte)'; s2.parte = j; } ses.push(s2); }
      });
      c.sesiones = ses;
      /* «saltar»: días de esa clase en que no se dio la SA (p. ej. un día de teoría por lluvia): {"3ºA":["2026-10-21"]} */
      c.saltar = (x.saltar||{})[g] || [];
      if(c.inicio && HORARIO){
        repartirSda(c);
        c.sesiones.forEach(function(s){
          var h = s.fecha && sesionesDelDia(s.fecha).filter(function(k){ return k.grupo===g && k.asig===c.asig && k.ini===s.ini; })[0];
          if(h){ var a = h.ini.split(':'), b = h.fin.split(':'); s.duracion = ((+b[0]*60 + +b[1]) - (+a[0]*60 + +a[1]))+"'"; }
        });
        /* «notas»: lo que Javi ha decidido para un día concreto de una clase; va delante del objetivo */
        var nt = (x.notas||{})[g] || {};
        c.sesiones.forEach(function(s){ if(s.fecha && nt[s.fecha]) s.objetivo = 'Este día: '+nt[s.fecha]+' · '+(s.objetivo||''); });
      }
      por[c.id] = c;
    });
  });
  filas().forEach(function(f){
    if(normal(f.accion)!=='sda' || normal(f.alumno).indexOf('sda · ')!==0) return;
    var j = jsonDeFila(f); if(j && j.id){ if(por[j.id] && por[j.id].pagina && !j.pagina) j.pagina = por[j.id].pagina; por[j.id] = j; }   /* la versión editada en la web manda */
  });
  /* «No se ha dado» en el diario: esa sesión y las siguientes se corren */
  var noDadas = {};
  filas().forEach(function(f){
    if(normal(f.accion)!=='diario' || normal(f.alumno).indexOf('diario · ')!==0) return;
    var k = f.alumno.replace(/^\s*DIARIO · /i, '').trim()+'|'+(f.cartaId.split(' · ')[1]||'EF');
    var m = noDadas[k] = noDadas[k] || {}; m[f.cartaId.split(' · ')[0]] = normal(f.tipo)==='no';   /* manda la última */
  });
  Object.keys(por).forEach(function(id){
    var s = por[id], m = noDadas[s.grupo+'|'+(s.asig||'EF')]; if(!m || !s.sesiones) return;
    correrSesiones(s, Object.keys(m).filter(function(f){ return m[f]; }));
  });
  return Object.keys(por).map(function(k){ return por[k]; }).filter(function(s){ return !s.borrada; })
    .sort(function(a,b){ return (a.inicio||'').localeCompare(b.inicio||''); });
}
function guardarSda(s){ return escribir({ alumno:'SDA · '+s.grupo, accion:'SdA', cartaId:s.id, tipo:s.titulo||'', carta:JSON.stringify(s) }); }
/* reparte las sesiones de una SdA en los huecos del horario de su grupo y asignatura, desde su fecha de inicio */
function repartirSda(s){
  var fes = festivos(), f = s.inicio, i = 0, vueltas = 0;
  while(i < s.sesiones.length && vueltas < 400){
    if(fes.indexOf(f)<0 && (s.saltar||[]).indexOf(f)<0){
      sesionesDelDia(f).forEach(function(h){ if(i < s.sesiones.length && h.grupo===s.grupo && h.asig===s.asig){ s.sesiones[i].fecha = f; s.sesiones[i].ini = h.ini; i++; } });
    }
    f = sumarDias(f, 1); vueltas++;
  }
  return s;
}
function sdaDeSesion(g, fecha, asig){
  var r = null;
  sdas().forEach(function(s){
    if(s.grupo!==g || s.asig!==(asig||'EF')) return;
    (s.sesiones||[]).forEach(function(x, i){ if(x.fecha===fecha) r = { sda:s, i:i, sesion:x }; });
  });
  return r;
}

/* ============================================================
   AJUSTES (por ahora: el tema). Fila «AJUSTES», acción «Ajuste».
   ============================================================ */
function ajuste(nombre){
  var v = null;
  filas().forEach(function(f){ if(normal(f.alumno)==='ajustes' && normal(f.accion)==='ajuste' && normal(f.cartaId)===normal(nombre)) v = f.tipo; });
  return v;
}
function guardarAjuste(nombre, valor){ return escribir({ alumno:'AJUSTES', accion:'Ajuste', cartaId:nombre, tipo:valor }); }

function temaAuto(d){
  var m = (d||new Date()).getMonth();   /* 0 = enero */
  if(m>=8) return 'hp';                 /* septiembre – diciembre */
  if(m<=2) return 'vengadores';         /* enero – marzo */
  return 'pokemon';                     /* abril – junio */
}
function temaActual(){
  var q = (location.search.match(/[?&]tema=([a-z]+)/)||[])[1];
  if(q && TEMAS[q]) return q;
  var a = ajuste('tema');
  if(a && TEMAS[a]) return a;
  return temaAuto();
}
/* tema de una clase: el suyo fijo (4ºA = Harry Potter) o el del multiverso del trimestre */
function temaDe(g){
  var b = BASE_ALUMNOS && BASE_ALUMNOS[g];
  return b && b.tema && TEMAS[b.tema] ? b.tema : temaActual();
}
/* 🎃 DISFRACES DE HALLOWEEN (27/10/2026): solo el día de la fiesta (comun/fiesta.js). Cada alumno, siempre el mismo
   (según su nombre). Se dibuja encima del personaje (mismas coordenadas que personajeSVG: cabeza en 60,50 r29) sin taparle la cara.
   Uso en personajeSVG: g += JAVI.disfrazSVG(a, st) antes de cerrar el grupo. a.n = nombre (lo pone aspectoDe). */
var DISFRACES = ['vampiro','esqueleto','gato','calabaza','fantasma','bruja'];
/* fiesta.js se carga async y los personajes se dibujan antes: aquí se decide ya, con las mismas reglas que fiesta.js */
var HALLOWEEN_YA = (function(){
  var q = location.search, d = new Date(), hoy = d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(/[?&]sinfiesta/.test(q)) return false;
  var m = q.match(/[?&]fiesta=([a-z]+)/); if(m) return m[1]==='halloween';
  if(hoy==='2026-10-30') return true;
  try{ return hoy <= '2026-10-31' && localStorage.getItem('javi-fiesta-prueba')==='halloween'; }catch(e){ return false; }
})();
if(HALLOWEEN_YA) document.documentElement.classList.add('fiesta-halloween');
function hayHalloween(){ return HALLOWEEN_YA || document.documentElement.classList.contains('fiesta-halloween') || !!(window.JAVI_FIESTA && window.JAVI_FIESTA.fiesta==='halloween'); }
function disfrazDe(nombre){ var h = 0, s = normal(nombre||''); for(var i=0;i<s.length;i++) h = (h*31 + s.charCodeAt(i)) >>> 0; return DISFRACES[h % DISFRACES.length]; }
function disfrazSVG(a, st){
  if(!hayHalloween() || !a) return '';
  var d = disfrazDe(a.n || a.nombre || ((a.colorPelo||'')+(a.piel||'')+(a.pelo||''))), OL = '#2b2230';
  st = st || ' stroke="'+OL+'" stroke-width="1.6" stroke-linejoin="round"';
  /* 27/10/2026 (Javi: «hazlos más grandes»): disfraces grandes que se reconocen de lejos en la pizarra */
  if(d==='vampiro') return '<path d="M42 82 L4 136 L30 132 L40 138 L48 102Z M78 82 L116 136 L90 132 L80 138 L72 102Z" fill="#1c1426"'+st+'/>'+
    '<path d="M43 84 L10 132 L28 129 Z M77 84 L110 132 L92 129Z" fill="#b01c2e" opacity=".9"/>'+
    '<path d="M44 86 L24 54 L54 78Z M76 86 L96 54 L66 78Z" fill="#b01c2e"'+st+'/>'+
    '<path d="M55 65 L57.2 71.5 L59.4 65.3Z M60.6 65.3 L62.8 71.5 L65 65Z" fill="#fff" stroke="'+OL+'" stroke-width=".9"/>'+
    '<path d="M52 92 L60 99 L68 92 L60 104Z" fill="#e8c23a"'+st+'/>';
  if(d==='esqueleto') return '<g stroke="#1c1426" stroke-width="6.4" stroke-linecap="round" fill="none" opacity=".55"><path d="M60 84 V118"/><path d="M45 89 Q60 93 75 89"/><path d="M44 96 Q60 100 76 96"/><path d="M44 103 Q60 107 76 103"/><path d="M46 110 Q60 113 74 110"/></g>'+
    '<g stroke="#f7f3e8" stroke-width="3.8" stroke-linecap="round" fill="none"><path d="M60 84 V118"/><path d="M45 89 Q60 93 75 89"/><path d="M44 96 Q60 100 76 96"/><path d="M44 103 Q60 107 76 103"/><path d="M46 110 Q60 113 74 110"/><path d="M38 90 L33 112 M82 90 L87 112"/><path d="M52 122 V136 M68 122 V136"/></g>'+
    '<path d="M56.5 58.8 L63.5 58.8 L60 64.5Z" fill="#1c1426"/>'+
    '<path d="M50 70 L70 70" stroke="#1c1426" stroke-width="1.2"/><path d="M53 68 V72 M57 68 V72 M61 68 V72 M65 68 V72 M68 68.5 V71.5" stroke="#1c1426" stroke-width="1"/>';
  if(d==='gato') return '<path d="M33 34 L30 4 L54 22Z M87 34 L90 4 L66 22Z" fill="#2e2a3e"'+st+'/><path d="M36 28 L34 11 L48 22Z M84 28 L86 11 L72 22Z" fill="#ff9fb2"/>'+
    '<g stroke="'+OL+'" stroke-width="1.8" stroke-linecap="round"><path d="M41 61 L20 55 M41 64.5 L19 65 M41 68 L21 74 M79 61 L100 55 M79 64.5 L101 65 M79 68 L99 74"/></g>'+
    '<path d="M56.6 59 L63.4 59 L60 63.2Z" fill="#ff7f97" stroke="'+OL+'" stroke-width="1"/>'+
    '<path d="M76 116 Q108 114 106 88 Q105 76 113 72" fill="none" stroke="'+OL+'" stroke-width="10" stroke-linecap="round"/><path d="M76 116 Q108 114 106 88 Q105 76 113 72" fill="none" stroke="#3b3550" stroke-width="6.4" stroke-linecap="round"/>';
  if(d==='calabaza') return '<path d="M4 104 Q20 76 36 102" fill="none" stroke="'+OL+'" stroke-width="2.4"/>'+
    '<ellipse cx="20" cy="114" rx="18" ry="15.5" fill="#ff8a1f"'+st+'/><path d="M13 101 Q11 114 13 127 M27 101 Q29 114 27 127" fill="none" stroke="#d96a0a" stroke-width="1.4"/>'+
    '<path d="M20 99 Q21 93 26 91" fill="none" stroke="#3a6b2a" stroke-width="3.4" stroke-linecap="round"/>'+
    '<path d="M10 109 L14 104 L17 110Z M23 110 L26 104 L30 109Z M8 117 Q20 126 32 117 L28 121 L25 118 L22 122 L19 118 L16 122 L13 118 L11 120Z" fill="#3a1d00"/>';
  if(d==='fantasma') return '<path d="M34 80 Q60 70 86 80 L96 128 Q90 136 84 128 Q78 136 72 128 Q66 136 60 128 Q54 136 48 128 Q42 136 36 128 Q30 136 24 128Z" fill="#f7f7fb" opacity=".97"'+st+'/>'+
    '<ellipse cx="50" cy="98" rx="4.6" ry="6.4" fill="#1c1426"/><ellipse cx="70" cy="98" rx="4.6" ry="6.4" fill="#1c1426"/><ellipse cx="60" cy="113" rx="5.4" ry="7" fill="#1c1426"/>'+
    '<path d="M34 92 Q22 96 18 108 M86 92 Q98 96 102 108" fill="none" stroke="#f7f7fb" stroke-width="7" stroke-linecap="round"/>';
  /* bruja o brujo: escoba grande y sombrero de bruja con hebilla */
  return '<path d="M108 48 L84 132" stroke="'+OL+'" stroke-width="8" stroke-linecap="round"/><path d="M108 48 L84 132" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M77 122 L95 126 L102 146 L68 142Z" fill="#d9a54a"'+st+'/><path d="M78 130 L75 141 M85 130 L84 143 M92 131 L93 144 M98 132 L100 144" stroke="#a87a2a" stroke-width="1.6"/>'+
    '<path d="M78 124 L95 128" stroke="#7a2030" stroke-width="3.4"/>'+
    '<path d="M32 30 Q60 22 88 30 L84 34 Q60 28 36 34Z" fill="#2a1840"'+st+'/><path d="M40 30 Q48 6 60 -14 Q64 -4 74 4 Q66 6 76 29Z" fill="#3b2260"'+st+'/>'+
    '<path d="M41 27 Q60 22 77 27 L77 31 Q60 26 41 31Z" fill="#6ac14a"/><rect x="55" y="23" width="9" height="8" rx="1.5" fill="none" stroke="#e8c23a" stroke-width="2"/>';
}
/* NOMBRE DEL APARTADO DE EF (decisión de Javi, 26/10/2026): cambia con el mundo del trimestre */
function nombreEF(t){ var w = TEMAS[t || temaActual()] || TEMAS.hp; return { n:w.ef, ic:w.efIc }; }
function aplicarTema(){
  var t = temaActual();
  document.documentElement.setAttribute('data-tema', t);
  guardarLocal('javi-tema', t);
  return t;
}
/* pinta ya el último tema conocido, para que no parpadee */
(function(){ var t = leerLocal('javi-tema'); if(t && TEMAS[t]) document.documentElement.setAttribute('data-tema', t); })();

/* ============================================================
   UTILIDADES PARA LA PIZARRA
   ============================================================ */
function enMarco(){ try{ return window.self !== window.top; }catch(e){ return true; } }
function pantallaCompleta(){
  if(document.fullscreenElement){ document.exitFullscreen(); return; }
  var el = document.documentElement;
  if(el.requestFullscreen && document.fullscreenEnabled){ el.requestFullscreen().catch(function(){ window.open(location.href, '_blank'); }); }
  else window.open(location.href, '_blank');
}
/* exportar a CSV que abre bien en Excel (con BOM y punto y coma) */
function exportarCSV(nombre, filasTabla){
  var txt = '﻿'+filasTabla.map(function(f){
    return f.map(function(c){ var s = c==null ? '' : String(c); return /[";\n]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s; }).join(';');
  }).join('\r\n');
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type:'text/csv;charset=utf-8' }));
  a.download = nombre.replace(/\.csv$/i,'')+'.csv';
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* botón flotante para volver a la portada (los módulos que lo quieran) */
function botonInicio(opc){
  opc = opc || {};
  if(/[?&]solo/.test(location.search)) return;   /* ?solo = sin botón (para incrustar un módulo suelto) */
  var a = document.createElement('a');
  a.href = BASE + (ES_PROFE ? '?profe' : '');
  a.textContent = '⌂ Inicio';
  a.title = 'Volver a Javificación'; a.setAttribute('aria-label', 'Volver a Javificación');
  a.style.cssText = 'position:fixed;z-index:9999;'+(opc.abajo ? 'bottom:10px;' : 'top:10px;')+(opc.derecha ? 'right:10px;' : 'left:10px;')+
    'padding:9px 16px;border-radius:999px;display:inline-flex;align-items:center;text-decoration:none;font:700 16px/1 sans-serif;'+
    'background:linear-gradient(180deg,#f3d27a,#c9972e);color:#2b1c05;border:2px solid #fff1b8;box-shadow:0 3px 10px rgba(0,0,0,.45)';
  document.body.appendChild(a);
}
function avisoPrueba(){
  if(!PRUEBA_FIJA) return;   /* la demostración tiene su propio aviso (el candado) */
  var d = document.createElement('div');
  d.textContent = 'MODO PRUEBA · no se guarda nada en la Hoja';
  d.style.cssText = 'position:fixed;z-index:9998;left:50%;bottom:0;transform:translateX(-50%);background:#7a2a22;color:#fff;font:600 12px/1 sans-serif;padding:5px 10px;border-radius:8px 8px 0 0;pointer-events:none';
  document.body.appendChild(d);
}

/* ============================================================
   CÓDIGO PARA ACTUAR
   - El código se guarda en la Hoja como huella (SHA-256), nunca tal cual: ajuste «codigo».
   - Mientras no haya código creado, «Entrar» abre sin pedirlo (para poder crearlo en el Panel del profe).
   - Ojo: es un candado para la clase, no una caja fuerte (la web es pública).
   ============================================================ */
function huella(txt){
  var datos = new TextEncoder().encode('javificacion:'+String(txt).trim());
  return crypto.subtle.digest('SHA-256', datos).then(function(b){
    return Array.prototype.map.call(new Uint8Array(b), function(x){ return ('0'+x.toString(16)).slice(-2); }).join('');
  });
}
function codigoGuardado(){ return ajuste('codigo') || leerLocal('javi-codigo') || ''; }
function hayCodigo(){ return !!codigoGuardado(); }
function limpiarDemo(){
  ['javi-prueba-pendientes','boveda-prueba-pendientes','prueba-gringotts-pendientes','prueba-ef-pendientes'].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
}
function abrirLlave(){ guardarLocal(LLAVE, String(Date.now())); limpiarDemo(); }
function bloquear(){ try{ localStorage.removeItem(LLAVE); }catch(e){} location.reload(); }

var CSS_LLAVE =
  '.jv-pill{position:fixed;z-index:9997;right:10px;bottom:10px;display:flex;align-items:center;gap:6px;font:700 13px/1.2 system-ui,sans-serif;'+
    'padding:7px 8px 7px 12px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.45);max-width:calc(100vw - 20px)}'+
  '.jv-pill.demo{background:#3a2a16;color:#f6e3a1;border:2px solid #c9a34a}'+
  '.jv-pill.real{background:#1c4d31;color:#d9f5e1;border:2px solid #6fd39a}'+
  '.jv-pill button{font:800 13px/1 system-ui,sans-serif;border:none;border-radius:999px;padding:6px 10px;cursor:pointer}'+
  '.jv-pill.demo button{background:linear-gradient(180deg,#f3d27a,#c9972e);color:#2b1c05}'+
  '.jv-pill.real button{background:rgba(255,255,255,.15);color:#fff}'+
  '.jv-velo{position:fixed;inset:0;z-index:9999;background:rgba(5,10,16,.78);display:grid;place-items:center;padding:16px}'+
  '.jv-caja{width:min(100%,380px);background:linear-gradient(180deg,#f6ead0,#ead7a8);color:#3a2a16;border:3px solid #b8934f;border-radius:20px;padding:20px;text-align:center;font:16px/1.4 Georgia,serif;box-shadow:0 20px 50px rgba(0,0,0,.6)}'+
  '.jv-caja h2{font:800 22px/1.2 Cinzel,Georgia,serif;color:#7a2030;margin:0 0 8px}'+
  '.jv-caja p{margin:0 0 12px}'+
  '.jv-caja input{width:100%;font:700 26px/1 system-ui,sans-serif;text-align:center;letter-spacing:.3em;padding:10px;border-radius:12px;border:2px solid #b8934f;background:#fffaf0;color:#3a2a16;margin-bottom:10px}'+
  '.jv-caja .err{color:#a3392f;font-weight:700;min-height:1.4em;margin-bottom:6px}'+
  '.jv-caja .bts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}'+
  '.jv-caja button{font:800 16px/1 system-ui,sans-serif;padding:11px 16px;border-radius:12px;cursor:pointer;border:2px solid #8a6a1f}'+
  '.jv-caja .si{background:linear-gradient(180deg,#f3d27a,#c9972e);color:#2b1c05}'+
  '.jv-caja .no{background:transparent;color:#3a2a16;border-color:#b8934f}'+
  '.jv-caja.mal{animation:jvTiembla .3s}'+
  '@keyframes jvTiembla{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
  '@media print{.jv-pill,.jv-velo{display:none!important}}';
var modalAbierto = false;
/* pide el código. o = { titulo, texto, alAcertar, alCancelar, textoCancelar } */
function pedirCodigo(o){
  o = o || {};
  if(!preparado){ listo(function(){ pedirCodigo(o); }); return; }   /* espera a la Hoja para saber si hay código */
  /* Si la Hoja aún no ha llegado (conexión lenta, iPad…), NO se puede saber si hay código:
     se vuelve a leer y, si no llega, se avisa. Nunca se deja entrar sin comprobarlo. */
  if(!horaCSV && !leerLocal('javi-codigo')){
    if(o.reintentado){ avisoSinHoja(o); return; }
    o.reintentado = true;
    Promise.race([leerHoja(), new Promise(function(r, x){ setTimeout(function(){ x(new Error('tarde')); }, 15000); })])
      .then(function(){ pedirCodigo(o); }, function(){ avisoSinHoja(o); });
    return;
  }
  if(modalAbierto) return; modalAbierto = true;
  var hay = hayCodigo(), velo = document.createElement('div'); velo.className = 'jv-velo';
  velo.innerHTML = '<div class="jv-caja" role="dialog" aria-modal="true" aria-labelledby="jvT"><h2 id="jvT"></h2><p></p>'+
    (hay ? '<input type="password" inputmode="numeric" autocomplete="off" aria-label="Código"><div class="err" role="alert"></div>' : '')+
    '<div class="bts"><button type="button" class="no"></button><button type="button" class="si"></button></div></div>';
  var caja = velo.querySelector('.jv-caja'), inp = velo.querySelector('input'), err = velo.querySelector('.err');
  velo.querySelector('h2').textContent = o.titulo || '🔐 Código para guardar';
  velo.querySelector('p').textContent = hay ? (o.texto || 'Sin el código puedes mirar y probar todo, pero no se guarda nada. Con el código se guarda durante 30 minutos.')
    : 'Todavía no has creado el código. Entra y créalo en el Panel del profe → 🔐 Código.';
  velo.querySelector('.si').textContent = hay ? '🔓 Entrar' : '🔓 Entrar y crearlo';
  velo.querySelector('.no').textContent = o.textoCancelar || 'Solo mirar';
  function cerrar(){ velo.remove(); modalAbierto = false; }
  function probar(){
    if(!hay){
      if(!horaCSV){ cerrar(); avisoSinHoja(o); return; }   /* sin Hoja leída no se sabe si hay código */
      abrirLlave(); cerrar(); (o.alAcertar || function(){ location.reload(); })(); return;
    }
    var v = inp.value.trim(); if(!v){ inp.focus(); return; }
    huella(v).then(function(h){
      if(h===codigoGuardado()){ abrirLlave(); cerrar(); (o.alAcertar || function(){ location.reload(); })(); }
      else { err.textContent = 'Código incorrecto'; inp.value = ''; caja.classList.remove('mal'); void caja.offsetWidth; caja.classList.add('mal'); inp.focus(); }
    }).catch(function(){ err.textContent = 'Este navegador no puede comprobar el código.'; });
  }
  velo.querySelector('.si').addEventListener('click', probar);
  velo.querySelector('.no').addEventListener('click', function(){ cerrar(); if(o.alCancelar) o.alCancelar(); });
  if(inp) inp.addEventListener('keydown', function(e){ if(e.key==='Enter') probar(); });
  document.body.appendChild(velo);
  if(inp) setTimeout(function(){ inp.focus(); }, 50);
}
/* aviso cuando no se ha podido leer la Hoja para comprobar el código */
function avisoSinHoja(o){
  if(modalAbierto) return; modalAbierto = true;
  var velo = document.createElement('div'); velo.className = 'jv-velo';
  velo.innerHTML = '<div class="jv-caja" role="dialog" aria-modal="true"><h2>📶 Sin conexión con la Hoja</h2>'+
    '<p>No se ha podido leer la Hoja de Google para comprobar el código. Revisa la conexión a internet y vuelve a intentarlo.</p>'+
    '<div class="bts"><button type="button" class="no">Solo mirar</button><button type="button" class="si">🔄 Reintentar</button></div></div>';
  velo.querySelector('.no').addEventListener('click', function(){ velo.remove(); modalAbierto = false; if(o && o.alCancelar) o.alCancelar(); });
  velo.querySelector('.si').addEventListener('click', function(){ velo.remove(); modalAbierto = false; var n = {}; for(var k in (o||{})) if(k!=='reintentado') n[k] = o[k]; pedirCodigo(n); });
  document.body.appendChild(velo);
}
/* crea o cambia el código (desde el Panel del profe). Solo con la llave abierta o si aún no hay código. */
function fijarCodigo(nuevo){
  if(!horaCSV && !leerLocal('javi-codigo')) return Promise.reject(new Error('Todavía no se ha leído la Hoja. Espera unos segundos y vuelve a intentarlo.'));
  if(hayCodigo() && DEMO) return Promise.reject(new Error('Primero entra con el código actual.'));
  return huella(nuevo).then(function(h){
    var p = { id:idMov(), alumno:'AJUSTES', accion:'Ajuste', cartaId:'codigo', tipo:h, carta:'', t:Date.now() };
    pendientes.push(p); guardarPend(); guardarLocal('javi-codigo', h);
    if(!PRUEBA_FIJA){
      var e = REGISTRO.entradas, body = new URLSearchParams();
      body.set(e.alumno, p.alumno); body.set(e.accion, p.accion); body.set(e.cartaId, p.cartaId); body.set(e.tipo, p.tipo); body.set(e.carta, p.id);
      fetch(REGISTRO.formAction, { method:'POST', mode:'no-cors', body:body }).catch(function(){});
    }
    return h;
  });
}
/* ============================================================
   CÓDIGO DE CLASE (privacidad): para VER a los alumnos de una clase hay que escribir
   su código sencillo: el curso y la letra (4ºA → «4A», 3ºB → «3B»).
   Vale en esa pestaña del navegador hasta que se cierra (sessionStorage).
   Con la llave de guardar abierta, todas las clases están abiertas.
   Uso: JAVI.protegerClase(grupo, { alAbrir:fn, cambiar:fn(otroGrupo), otras:[grupos que ofrecer] })
   ============================================================ */
function codigoClase(g){ return String(g).replace(/[º°ª\s]/g,'').toUpperCase(); }
function claseAbierta(g){
  if(PRUEBA_FIJA && !PROBAR_CANDADO) return true;
  if(llave()) return true;
  try{ return sessionStorage.getItem('javi-clase|'+codigoClase(g))==='1'; }catch(e){ return false; }
}
var veloClase = null;
var CSS_CLASE =
  'body.jv-cerrado > *:not(.jv-velo):not(.jv-pill):not(.jv-veloClase):not(script):not(style){filter:blur(18px);pointer-events:none;user-select:none}'+
  '.jv-veloClase{position:fixed;inset:0;z-index:9990;display:grid;place-items:center;padding:16px;background:rgba(5,10,16,.35)}'+
  '.jv-veloClase .jv-caja .clases{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:12px}'+
  '.jv-veloClase .jv-caja .clases button{font:700 14px/1 system-ui,sans-serif;padding:8px 12px;border-radius:10px;border:2px solid #b8934f;background:#fffaf0;color:#3a2a16;cursor:pointer}';
function protegerClase(g, o){
  o = o || {};
  if(veloClase){ veloClase.remove(); veloClase = null; }
  if(claseAbierta(g)){ document.body.classList.remove('jv-cerrado'); if(o.alAbrir) o.alAbrir(); return true; }
  if(!document.getElementById('jvCssClase')){ var c = document.createElement('style'); c.id = 'jvCssClase'; c.textContent = CSS_LLAVE+CSS_CLASE; document.head.appendChild(c); }
  document.body.classList.add('jv-cerrado');
  var otras = o.cambiar ? (o.otras || gruposVisibles()).filter(function(x){ return x!==g; }) : [];
  veloClase = document.createElement('div'); veloClase.className = 'jv-veloClase';
  veloClase.innerHTML = '<div class="jv-caja" role="dialog" aria-modal="true" aria-labelledby="jvCT"><h2 id="jvCT"></h2>'+
    '<p>Para ver a los alumnos, escribe el código de la clase.</p>'+
    '<input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="6" aria-label="Código de la clase"><div class="err" role="alert"></div>'+
    '<div class="bts"><button type="button" class="no">← Volver</button><button type="button" class="si">🔓 Entrar</button></div>'+
    (otras.length ? '<div class="clases">'+otras.map(function(x){ return '<button type="button" data-g="'+x+'">'+x+'</button>'; }).join('')+'</div>' : '')+'</div>';
  veloClase.querySelector('h2').textContent = '🔒 '+g;
  var inp = veloClase.querySelector('input'), err = veloClase.querySelector('.err'), caja = veloClase.querySelector('.jv-caja');
  function probar(){
    if(codigoClase(inp.value)===codigoClase(g)){
      try{ sessionStorage.setItem('javi-clase|'+codigoClase(g), '1'); }catch(e){}
      veloClase.remove(); veloClase = null; document.body.classList.remove('jv-cerrado');
      if(o.alAbrir) o.alAbrir();
    } else { err.textContent = 'Ese no es el código de '+g+'.'; inp.value = ''; caja.classList.remove('mal'); void caja.offsetWidth; caja.classList.add('mal'); inp.focus(); }
  }
  veloClase.querySelector('.si').addEventListener('click', probar);
  veloClase.querySelector('.no').addEventListener('click', function(){ volver(); });
  inp.addEventListener('keydown', function(e){ if(e.key==='Enter') probar(); });
  Array.prototype.forEach.call(veloClase.querySelectorAll('[data-g]'), function(b){ b.addEventListener('click', function(){ o.cambiar(b.dataset.g); }); });
  document.body.appendChild(veloClase);
  setTimeout(function(){ inp.focus(); }, 50);
  return false;
}

/* el candado de la esquina y el aviso cada 30 minutos */
function pintarLlave(){
  if((PRUEBA_FIJA && !PROBAR_CANDADO) || /[?&]solo/.test(location.search)) return;
  var css = document.createElement('style'); css.textContent = CSS_LLAVE; document.head.appendChild(css);
  var pill = document.createElement('div'); pill.className = 'jv-pill '+(DEMO ? 'demo' : 'real');
  document.body.appendChild(pill);
  function pintar(){
    if(DEMO){ pill.innerHTML = '<span>👀 Demostración: no se guarda nada</span><button type="button">🔓 Código</button>'; return; }
    var resta = Math.max(0, Math.ceil((llave() + DURACION_LLAVE - Date.now())/60000));
    pill.innerHTML = '<span>🔓 Guardando · '+resta+' min</span><button type="button" title="Cerrar el candado">🔒</button>';
  }
  pill.addEventListener('click', function(e){
    if(!e.target.closest('button')) return;
    if(DEMO) pedirCodigo(); else bloquear();
  });
  pintar();
  if(!DEMO) setInterval(function(){
    pintar();
    if(!llave() && !modalAbierto) pedirCodigo({
      titulo:'⏰ Han pasado 30 minutos', texto:'Escribe el código para seguir guardando. Si no, la página pasa a modo demostración.',
      textoCancelar:'Pasar a demostración', alAcertar:function(){ pintar(); }, alCancelar:function(){ location.reload(); }
    });
  }, 15000);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', pintarLlave); else pintarLlave();

/* 🏠 INICIO: al lado del primer «← Volver» de cada página, un botón igual que lleva a la portada */
function ponerInicio(){
  try{ if(new URL(BASE, location.href).pathname===location.pathname) return; }catch(e){}   /* en la portada no */
  if(/[?&]solo/.test(location.search) || document.querySelector('.jv-inicio')) return;
  var v = document.querySelector('a[data-volver]') || document.querySelector('a#bVolver, a.volver'); if(!v) return;
  var a = v.cloneNode(false);
  a.removeAttribute('data-volver'); a.removeAttribute('id'); a.classList.add('jv-inicio');
  a.href = BASE; a.textContent = '🏠 Inicio'; a.title = 'Ir a la portada';
  v.parentNode.insertBefore(a, v.nextSibling);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ponerInicio); else ponerInicio();

/* 🔒 CIERRE FUERA DEL HORARIO (comun/cierre.js, 30/10/2026): L–V de 8:00 a 14:00 abierta; fuera, contraseña.
   Aquí solo se oculta la página ya (sin esperar a cierre.js) con las mismas reglas; cierre.js pone la ventana de la contraseña. */
(function(){
  var d = new Date(), q = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.search.match(/[?&]hora=(\d{1,2})/);
  if(q) d.setHours(+q[1], 0, 0, 0);
  var fq = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.search.match(/[?&]fecha=(\d{4})-(\d{2})-(\d{2})/);
  if(fq) d = new Date(+fq[1], +fq[2]-1, +fq[3], d.getHours(), d.getMinutes());
  var hoyK = d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2), fes = [];
  try{ fes = JSON.parse(localStorage.getItem('javi-festivos-cache'))||[]; }catch(e){}   /* días sin clase (los guarda cierre.js) */
  var CERRADA_HASTA_AVISO = true;   /* 4/12/2026 (Javi): cerrada hasta nuevo aviso; igual que en comun/cierre.js */
  var dentro = !CERRADA_HASTA_AVISO && d.getDay()>=1 && d.getDay()<=5 && d.getHours()>=8 && d.getHours()<14 && fes.indexOf(hoyK)<0, llave = false;
  try{ llave = Date.now() < (+localStorage.getItem('javi-cierre-hasta') || 0); }catch(e){}
  if(!dentro && !llave){
    var st = document.createElement('style'); st.textContent = 'html.jv-cerrada body{visibility:hidden}html.jv-cerrada .jv-cierre{visibility:visible}';
    document.head.appendChild(st); document.documentElement.classList.add('jv-cerrada');
  }
  var s = document.createElement('script'); s.src = BASE+'comun/cierre.js'; document.head.appendChild(s);
})();
/* 🎵 MÚSICA RELAJANTE para cuando trabajan: botón abajo a la izquierda en todas las páginas (comun/musica.js) */
(function(){ var s = document.createElement('script'); s.src = BASE+'comun/musica.js'; s.async = true; document.head.appendChild(s); })();
/* 🎃 DÍAS DE FIESTA (comun/fiesta.js): Halloween el 30/10/2026; solo ese día */
(function(){ var s = document.createElement('script'); s.src = BASE+'comun/fiesta.js'; s.async = true; document.head.appendChild(s); })();
/* 🚦 PANTALLA DIVIDIDA CON EL BAÑO en todas las páginas (comun/panel-bano.js) */
(function(){ var s = document.createElement('script'); s.src = BASE+'comun/panel-bano.js'; s.async = true; document.head.appendChild(s); })();
/* ⏳ TIEMPO PERDIDO siempre a mano en las páginas de EF (comun/medidor.js; él decide si la página es de EF) */
(function(){ var s = document.createElement('script'); s.src = BASE+'comun/medidor.js'; s.async = true; document.head.appendChild(s); })();

/* ============================================================
   ARRANQUE: JAVI.listo(fn) espera a la lista de alumnos y a la Hoja
   (como mucho 4 s; si la Hoja tarda, arranca con lo que haya).
   ============================================================ */
var esperando = [], preparado = false;
function terminar(){
  if(preparado) return; preparado = true;
  aplicarTema();
  var cod = ajuste('codigo'); if(cod) guardarLocal('javi-codigo', cod);   /* para comprobar el código aunque la Hoja tarde */
  esperando.splice(0).forEach(function(fn){ try{ fn(); }catch(e){ console.error(e); } });
}
var pBase = cargarBase().catch(function(e){ console.warn('Javificación: sin data/alumnos.json', e); });
var pHoja = leerHoja().catch(function(e){ console.warn('Javificación: sin Hoja', e); });
var pHorario = cargarHorario().catch(function(e){ console.warn('Javificación: sin horario', e); });
var pSda = cargarSdaFijas().catch(function(){});
Promise.all([pBase, pHorario, pSda, Promise.race([pHoja, new Promise(function(r){ setTimeout(r, 4000); })])]).then(terminar);
function listo(fn){
  var run = function(){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };
  if(preparado) run(); else esperando.push(run);
}

window.JAVI = {
  BASE:BASE, PRUEBA:PRUEBA, PRUEBA_FIJA:PRUEBA_FIJA, DEMO:DEMO, ES_PROFE:ES_PROFE, REGISTRO:REGISTRO, TEMAS:TEMAS,
  pedirCodigo:pedirCodigo, fijarCodigo:fijarCodigo, protegerClase:protegerClase, claseAbierta:claseAbierta, hayCodigo:hayCodigo, bloquear:bloquear, minutosLlave:function(){ var t = llave(); return t ? Math.ceil((t + DURACION_LLAVE - Date.now())/60000) : 0; },
  listo:listo, leerHoja:leerHoja, filas:filas, escribir:escribir, escribirLibre:function(d){ return escribir(d, { libre:true }); }, enviarDeVerdad:enviarDeVerdad, llaveAbierta:function(){ return !!llave() || (PRUEBA_FIJA && !PROBAR_CANDADO); }, horaHoja:function(){ return horaCSV; },
  grupo:grupo, grupos:grupos, gruposVisibles:gruposVisibles, AMBITO:AMBITO, conAmbito:conAmbito, volver:volver, destinoVolver:destinoVolver, grupoCompleto:grupoCompleto, cambiarAlumno:cambiarAlumno,
  horario:horario, sesionesDelDia:sesionesDelDia, diaSemana:diaSemana, festivos:festivos, sumarDias:sumarDias, lunesDe:lunesDe,
  planDe:planDe, guardarPlan:guardarPlan, fechasConPlan:fechasConPlan, sdas:sdas, guardarSda:guardarSda, repartirSda:repartirSda, sdaDeSesion:sdaDeSesion,
  movimientosDe:movimientosDe, logrosDe:logrosDe, fotoLogros:fotoLogros, logrosNuevos:logrosNuevos, anunciarLogros:anunciarLogros, logrosHTML:logrosHTML, LOGROS:LOGROS,
  tiempoClase:tiempoClase, limiteBajar:limiteBajar, bajamos:bajamos, deshacerBajada:deshacerBajada, empezarAhora:empezarAhora, inicioDelHorario:inicioDelHorario, diaDeLluvia:diaDeLluvia, quitarLluvia:quitarLluvia,
  diarios:diarios, diarioDe:diarioDe, diarioAnterior:diarioAnterior, guardarDiario:guardarDiario, abrirDiario:abrirDiario, textoDiario:textoDiario,
  darPuntos:darPuntos, quitarPuntos:quitarPuntos, sonarPuntos:sonarPuntos, botonSonidoPuntos:botonSonidoPuntos, sistemaDe:sistemaDe, claveAlumno:claveAlumno,
  ajuste:ajuste, guardarAjuste:guardarAjuste, nombreEF:nombreEF, disfrazSVG:disfrazSVG, disfrazDe:disfrazDe, temaActual:temaActual, temaAuto:temaAuto, temaDe:temaDe, aplicarTema:aplicarTema,
  pantallaCompleta:pantallaCompleta, enMarco:enMarco, exportarCSV:exportarCSV, botonInicio:botonInicio, avisoPrueba:avisoPrueba,
  util:{ normal:normal, pad:pad, clave:clave, rnd:rnd, idMov:idMov, fechaFila:fechaFila, leerCSV:leerCSV }
};
})();
