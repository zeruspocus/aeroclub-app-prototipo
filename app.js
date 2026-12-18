// Prototipo navegable: todo en memoria, sin backend. Rutas por #hash.
// Dos sistemas separados:
//  - Libro de vuelo: solo los aviones del club (#aeronaves, #avion-…, #vuelo).
//  - Combustible / surtidor: cualquier persona, cualquier matrícula (#resumen, #combustible, #reposicion).
// El único cruce es un enlace en la hoja de un avión del club a sus cargas de combustible.
{
  const { ico, esc } = DIB;
  const D = DATOS;
  let clubId = 'las-flores';
  try { clubId = localStorage.getItem('club') || clubId; } catch (e) {}
  let club = CLUBES[clubId] || CLUBES['las-flores'];

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fecha = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dm = (s) => s.slice(8, 10) + '/' + s.slice(5, 7);
  const larga = (s) => { const f = fecha(s); return `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`; };
  const dec = (n) => Number(n).toFixed(1).replace('.', ',');
  const miles = (n) => Math.round(n).toLocaleString('es-AR');
  const lec = (n) => String(n).padStart(6, '0');
  const persona = (id) => D.personas.find((p) => p.id === id);
  const nombre = (id) => persona(id)?.nombre || '—';
  const avion = (id) => D.aviones.find((a) => a.id === id);
  const tipo = (id) => club.tiposVuelo.find((t) => t.id === id) || { id, nombre: id };
  const mesDe = (s) => s.slice(0, 7);
  const nomMes = (m) => MESES[Number(m.slice(5, 7)) - 1];
  const Mayus = (s) => s.replace(/^./, (x) => x.toUpperCase());

  // Combustible
  const quien = (d) => d.visitante ? `${d.visitante.nombre} (visitante)` : nombre(d.persona);
  const destino = (d) => d.matricula || d.detalle || 'Sin avión';
  const slug = (m) => m.toLowerCase();
  const normMat = (s) => { s = String(s || '').toUpperCase().replace(/\s+/g, ''); return /^LV[A-Z0-9]{3,4}$/.test(s) ? 'LV-' + s.slice(2) : s; };
  const stock = () => D.stockInicial + D.recargas.reduce((a, r) => a + r.litros, 0)
    - D.despachos.reduce((a, d) => a + d.litros + (d.sinRegistrar || 0), 0);
  const ultimo = () => D.despachos[D.despachos.length - 1];
  const matriculas = () => [...new Set([...D.despachos.map((d) => d.matricula).filter(Boolean).reverse(), ...D.aviones.map((a) => a.matricula)])];
  const vuelosOrd = () => [...D.vuelos].sort((a, b) => (b.fecha + b.salida).localeCompare(a.fecha + a.salida));

  // ---------- Estado de los formularios ----------
  const nuevoVuelo = (av) => ({ avion: av || 'lv-ncu', fecha: D.hoy, tipo: 'ENT', piloto: D.usuario, instructor: '', desde: club.aerodromo.codigo, hasta: club.aerodromo.codigo, salida: '09:30', llegada: '10:20', tiempo: '0,8', manual: false, aterrizajes: 1, toques: 0, obs: '', err: '' });
  // Carga de combustible. modo: 'foto' (sacar foto del contador) o 'mano' (escribir las lecturas).
  // fotoAntes / fotoDespues: '' (sin foto), 'ejemplo' (dibujo) o la URL de la foto elegida.
  // leidaAntes / leidaDespues: lo que "leyó la IA" de la foto, para saber si después se corrigió a mano.
  const nuevaCarga = (modo = 'foto') => ({ modo, antes: '', despues: '', fotoAntes: '', fotoDespues: '', leidaAntes: '', leidaDespues: '', leyendo: '', matricula: '', sinAvion: false, detalle: 'Bidón', visitante: false, visNombre: '', visTel: '', visOrigen: '', err: '', difDemo: false });
  const nuevaRepo = () => ({ proveedor: club.proveedores[0], fecha: D.hoy, litros: '500', remito: '', foto: '', recibio: 'quiroga', err: '' });
  const S = { vf: nuevoVuelo(), cf: nuevaCarga(), rp: nuevaRepo(), mes: mesDe(D.hoy), planilla: false, fotoAvion: {} };

  // Fotos de una carga ya registrada: '' = sin foto, 'ejemplo' = dibujo, o la URL de la foto.
  // En los datos de ejemplo, foto: false quiere decir que las lecturas se escribieron a mano.
  const fotosDe = (d) => d.foto === false ? { antes: '', despues: '' }
    : { antes: d.fotoAntes ?? 'ejemplo', despues: d.fotoDespues ?? 'ejemplo' };
  const sinFoto = (d) => { const f = fotosDe(d); return !f.antes && !f.despues; };
  // Foto del avión: la que se subió en esta sesión o el dibujo de ejemplo.
  const fotoAv = (a) => S.fotoAvion[a.id] ? `<img class="foto-avion" src="${esc(S.fotoAvion[a.id])}" alt="Foto de ${esc(a.matricula)}">` : DIB.avion(a);
  const marcaAv = (a) => S.fotoAvion[a.id] ? '' : '<span class="marca">Foto de ejemplo</span>';
  // Selector de foto: un input de archivo (en el celular ofrece la cámara o la galería).
  const elegirFoto = (attr, contenido, cls = 'toma') => `<label class="${cls}">${contenido}<input type="file" accept="image/*" ${attr} hidden></label>`;

  // ---------- Tema del club ----------
  function aplicarTema() {
    const r = document.documentElement.style;
    r.setProperty('--azul', club.tema.primario);
    r.setProperty('--cel', club.tema.celeste);
    r.setProperty('--oro', club.tema.dorado);
    r.setProperty('--rojo', club.tema.rojo);
    document.querySelector('meta[name=theme-color]').content = club.tema.primario;
  }
  const escudo = (cual) => {
    const src = cual === 'icono' ? club.icono : club.escudo;
    return src ? `<img src="${esc(src)}" alt="Escudo de ${esc(club.nombre)}">` : DIB.escudoGenerico(club);
  };

  // ---------- Piezas comunes ----------
  const barra = (titulo, volver, sis) => `<header class="barra ${sis || ''}">
    ${volver ? `<a class="volver" href="#${volver}" aria-label="Volver">${ico('atras')}</a>` : ''}
    <span class="escudo-mini">${escudo('icono')}</span>
    <span class="tit"><small>${esc(sis === 'vuelos' ? 'Libro de vuelo' : sis === 'comb' ? `Combustible · surtidor ${club.aerodromo.codigo}` : `${club.corto} · ${club.aerodromo.codigo}`)}</small><b>${esc(titulo)}</b></span>
  </header>`;

  const NAV = [['inicio', 'inicio', 'inicio', 'Inicio'], ['vuelos', 'aeronaves', 'avion', 'Libro de vuelo'], ['comb', 'resumen', 'surtidor', 'Combustible']];
  const nav = (act) => `<nav class="nav" aria-label="Secciones">${NAV.map(([k, r, i, t]) =>
    `<a href="#${r}" ${k === act ? 'aria-current="page"' : ''}>${ico(i)}${t}</a>`).join('')}</nav>`;

  const filaVuelo = (v) => {
    const t = tipo(v.tipo);
    const ruta = v.desde === v.hasta ? v.desde : `${v.desde} → ${v.hasta}`;
    return `<li><span class="princ"><b><span class="mat">${esc(avion(v.avion).matricula)}</span> ${esc(nombre(v.piloto))}</b>
      <span>${esc(t.nombre)} · ${esc(ruta)} · ${dm(v.fecha)} ${esc(v.salida)}</span></span>
      <span class="der"><b class="num">${dec(v.tiempo)} h</b><span>${v.aterrizajes + v.toques} aterr.</span></span></li>`;
  };
  const revisar = (d) => d.visitante || d.sinRegistrar || d.diferencia;
  const filaCarga = (d) => {
    const sf = sinFoto(d);
    return `<li><button class="fila" data-act="fotos" data-id="${d.id}" aria-label="Ver ${sf ? 'el detalle' : 'las fotos'} de la carga">
      <span class="princ"><b><span class="mat ${d.matricula ? '' : 'otro'}">${esc(destino(d))}</span> ${esc(quien(d))}</b>
      <span class="num">${dm(d.fecha)} · ${lec(d.antes)} → ${lec(d.despues)} ${sf ? '<span class="etq sinfoto">sin foto</span>' : ''} ${revisar(d) ? '<span class="etq revisar">revisar</span>' : ''}</span></span>
      <span class="der"><b class="num">${d.litros} L</b><span>${ico(sf ? 'lapiz' : 'foto')}</span></span></button></li>`;
  };

  const tanqueCard = (conBotones) => {
    const st = stock(), cap = club.combustible.capacidad, min = club.combustible.minimo;
    const ultRec = D.recargas[D.recargas.length - 1];
    return `<section class="card">
      <h3>Tanque del surtidor <span>${esc(club.combustible.tipo)}</span></h3>
      <div class="stock"><b class="num">${miles(st)} L</b><span>de ${miles(cap)} L · ${Math.round(st / cap * 100)} %</span></div>
      ${DIB.tanque(st, cap, min)}
      ${st < min ? `<div class="aviso err">${ico('alerta')}<span><b>Stock bajo.</b> Quedan menos de ${min}&nbsp;L: hay que pedir una reposición.</span></div>`
        : `<div class="aviso info">${ico('camion')}<span>Última reposición: ${esc(ultRec.proveedor)}, ${miles(ultRec.litros)}&nbsp;L el ${dm(ultRec.fecha)}. Aviso automático por debajo de ${min}&nbsp;L.</span></div>`}
      ${conBotones ? `<div class="botones apilados"><a class="btn oro" href="#combustible">${ico('surtidor')}Cargar combustible</a><a class="btn sec" href="#reposicion">${ico('camion')}Reposición</a></div>` : ''}
    </section>`;
  };

  // ---------- Vistas ----------
  const V = {};

  V.inicio = () => {
    const vm = D.vuelos.filter((v) => mesDe(v.fecha) === mesDe(D.hoy));
    const cm = D.despachos.filter((d) => mesDe(d.fecha) === mesDe(D.hoy));
    return {
      top: barra('Inicio') + `<section class="hero">
        <div class="escudo">${escudo('escudo')}</div>
        <div><h1>Hola, ${esc(nombre(D.usuario).split(' ')[0])}</h1><p>${esc(Mayus(larga(D.hoy)))}<br>${esc(club.aerodromo.nombre)}</p></div>
      </section>`,
      body: `<div class="sistemas">
        <a class="sistema" href="#aeronaves">${ico('avion')}<b>Libro de vuelo</b><span>Aviones del club</span><em class="num">${vm.length} vuelos en ${nomMes(D.hoy)}</em></a>
        <a class="sistema" href="#resumen">${ico('surtidor')}<b>Combustible</b><span>Surtidor ${esc(club.aerodromo.codigo)}</span><em class="num">${miles(stock())} L en el tanque</em></a>
      </div>

      <section class="bloque">
        <div class="bloque-tit">${ico('avion')}<div><h2>Libro de vuelo</h2><p>Solo los ${D.aviones.length} aviones del club</p></div></div>
        <div class="botones"><a class="btn oro" href="#vuelo">${ico('mas')}Cargar vuelo</a><a class="btn sec" href="#aeronaves">${ico('avion')}Aeronaves</a></div>
        <div class="sec-tit"><h3>Últimos vuelos</h3><a href="#aeronaves">Ver aviones</a></div>
        <ul class="lista">${vuelosOrd().slice(0, 3).map(filaVuelo).join('')}</ul>
      </section>

      <section class="bloque">
        <div class="bloque-tit">${ico('surtidor')}<div><h2>Combustible · surtidor</h2><p>Carga cualquiera, en cualquier avión · ${cm.length} cargas en ${nomMes(D.hoy)}</p></div></div>
        ${tanqueCard(true)}
        <div class="sec-tit"><h3>Últimas cargas</h3><a href="#resumen">Ver resumen</a></div>
        <ul class="lista">${[...D.despachos].reverse().slice(0, 4).map(filaCarga).join('')}</ul>
      </section>
      <p class="pie"><span class="marca-proto">Prototipo · datos de ejemplo</span><br>
        <button data-act="club">${club.id === 'las-flores' ? 'Ver la misma app con el tema de otro club' : 'Volver al tema de Las Flores'}</button></p>`,
    };
  };

  const delMes = (lista, m = S.mes) => lista.filter((x) => mesDe(x.fecha) === m);

  // ===== Libro de vuelo =====
  V.aeronaves = () => ({
    top: barra('Aeronaves', '', 'vuelos'),
    body: `<p class="intro">El libro de vuelo de cada avión del club. Reemplaza la planilla Anexo II en papel.</p>
      <a class="btn oro ancho" href="#vuelo">${ico('mas')}Cargar vuelo</a>
      <div class="sec-tit"><h2>Aviones del club</h2><span class="etq">${D.aviones.length} aviones</span></div>
      ${D.aviones.map((a) => {
        const vs = delMes(D.vuelos.filter((v) => v.avion === a.id));
        const hs = vs.reduce((s, v) => s + v.tiempo, 0);
        const at = vs.reduce((s, v) => s + v.aterrizajes + v.toques, 0);
        return `<a class="avion-card" href="#avion-${a.id}">
          <div class="foto-wrap">${fotoAv(a)}${marcaAv(a)}</div>
          <div class="datos"><div><h2>${esc(a.matricula)}</h2><p>${esc(a.modelo)}</p></div>
          <div class="mes">En ${nomMes(D.hoy)}<b class="num">${vs.length} vuelos · ${dec(hs)} h</b>${at} aterrizajes</div></div></a>`;
      }).join('')}
      <button class="btn sec ancho" style="margin-top:14px" data-act="demo" data-msg="En la app real el administrador da de alta el avión del club con su foto.">${ico('mas')}Agregar avión del club</button>`,
  });

  V.avion = (id) => {
    const a = avion(id);
    if (!a) return V.aeronaves();
    const vs = delMes(D.vuelos.filter((v) => v.avion === a.id)).sort((x, y) => (y.fecha + y.salida).localeCompare(x.fecha + x.salida));
    const hs = vs.reduce((s, v) => s + v.tiempo, 0);
    const at = vs.reduce((s, v) => s + v.aterrizajes, 0);
    const tq = vs.reduce((s, v) => s + v.toques, 0);
    const mes = nomMes(S.mes);
    const asc = [...vs].reverse();
    const hm = (n) => { const h = Math.floor(n + 1e-9); return [h, Math.round((n - h) * 10)]; };
    const tabla = `<div class="planilla-wrap">
      <div class="planilla-cab"><div><b>${esc(club.nombre.toUpperCase())}</b><br>Planilla actividad de vuelo</div>
        <div class="caja"><span>AERONAVE</span><span>${esc(a.modelo.toUpperCase())}</span><span>MATRÍCULA</span><span>${esc(a.matricula)}</span></div>
        <div><b>ANEXO II</b><br>Disposición 1248/84</div></div>
      <div class="scroll"><table class="anexo"><thead>
        <tr><th rowspan="2">Día</th><th rowspan="2">Mes</th><th rowspan="2">Año</th><th rowspan="2">Piloto / Instructor</th><th rowspan="2">Final.</th><th rowspan="2">Hora salida</th><th rowspan="2">Desde</th><th rowspan="2">Hasta</th><th rowspan="2">Hora llegada</th><th colspan="2">Tiempo de vuelo</th><th rowspan="2">Aterr.</th><th colspan="2">Doble com.</th><th colspan="2">Vuelo solo</th><th rowspan="2">Observaciones</th></tr>
        <tr><th>Hs.</th><th>Ms.</th><th>Hs.</th><th>Ms.</th><th>Hs.</th><th>Ms.</th></tr></thead><tbody>
        ${asc.map((v) => {
          const [h, m] = hm(v.tiempo); const e = tipo(v.tipo).escuela;
          const pi = nombre(v.piloto) + (v.instructor ? ' / ' + nombre(v.instructor) : '');
          return `<tr><td>${v.fecha.slice(8)}</td><td>${v.fecha.slice(5, 7)}</td><td>${v.fecha.slice(2, 4)}</td><td class="izq">${esc(pi)}</td><td>${esc(v.tipo)}</td><td>${esc(v.salida.replace(':', ''))}</td><td>${esc(v.desde)}</td><td>${esc(v.hasta)}</td><td>${esc(v.llegada.replace(':', ''))}</td><td>${h}</td><td>${m}</td><td>${v.aterrizajes + v.toques}</td><td>${e === 'doble' ? h : ''}</td><td>${e === 'doble' ? m : ''}</td><td>${e === 'solo' ? h : ''}</td><td>${e === 'solo' ? m : ''}</td><td class="izq">${esc(v.obs)}${v.toques ? `${v.obs ? ' · ' : ''}${v.toques} toques` : ''}</td></tr>`;
        }).join('')}</tbody></table></div>
      <p class="planilla-pie">Mismo formato que la planilla en papel. Ms. = décimas de hora, como se viene anotando.</p></div>`;
    const lista = vs.length ? `<div class="lista">${vs.map((v) => {
      const f = fecha(v.fecha); const t = tipo(v.tipo);
      const ruta = v.desde === v.hasta ? `${v.desde} local` : `${v.desde} → ${v.hasta}`;
      return `<div class="vuelo"><div class="dia"><b>${f.getDate()}</b><span>${MESES[f.getMonth()].slice(0, 3)}</span></div>
        <div class="q"><b>${esc(nombre(v.piloto))}${v.instructor ? ` <span class="etq">con ${esc(nombre(v.instructor))}</span>` : ''}</b>
        <span>${esc(t.nombre)} · ${esc(ruta)} · ${esc(v.salida)}–${esc(v.llegada)}</span>
        ${v.obs ? `<span>${esc(v.obs)}</span>` : ''}</div>
        <div class="t"><b class="num">${dec(v.tiempo)} h</b><span>${v.aterrizajes} aterr. + ${v.toques} toq.</span></div></div>`;
    }).join('')}</div>` : '<p class="vacio">Sin vuelos este mes.</p>';
    return {
      top: barra(`Hoja de ${a.matricula}`, 'aeronaves', 'vuelos'),
      body: `<div class="ficha-top"><div class="foto-wrap">${fotoAv(a)}${marcaAv(a)}
        ${elegirFoto(`data-foto-avion="${a.id}" aria-label="Cambiar la foto de ${esc(a.matricula)}"`, `${ico('camara')}Cambiar foto`, 'cambiar')}</div></div>
        <div class="ficha-head"><div><h1>${esc(a.matricula)}</h1><p>${esc(a.modelo)} · ${esc(a.apodo)}</p></div><span class="etq">Del club</span></div>
        <div class="kpis"><div class="kpi"><b class="num">${vs.length}</b><span>vuelos</span></div><div class="kpi"><b class="num">${dec(hs)}</b><span>horas</span></div><div class="kpi"><b class="num">${at}</b><span>aterrizajes</span></div><div class="kpi"><b class="num">${tq}</b><span>toques</span></div></div>
        <p class="muestra">Totales de ${mes} ${S.mes.slice(0, 4)}</p>
        <div class="botones"><a class="btn oro" href="#vuelo" data-act="vuelo-en" data-id="${a.id}">${ico('mas')}Cargar vuelo</a>
          <button class="btn sec" data-act="demo" data-msg="Genera el PDF con el formato Anexo II, listo para imprimir o mandar.">${ico('doc')}Exportar PDF</button></div>
        <div class="sec-tit"><h2>Vuelos de ${mes}</h2></div>
        <div class="seg" role="group" aria-label="Vista"><button data-act="planilla" data-v="0" aria-pressed="${!S.planilla}">Lista</button><button data-act="planilla" data-v="1" aria-pressed="${S.planilla}">Planilla Anexo II</button></div>
        <div style="margin-top:12px">${S.planilla ? tabla : lista}</div>
        <a class="cruce" href="#resumen-${slug(a.matricula)}">${ico('surtidor')}<span>Ver cargas de combustible de ${esc(a.matricula)}</span>${ico('atras', 'girar')}</a>`,
    };
  };

  V.vuelo = () => {
    const f = S.vf, t = tipo(f.tipo);
    const opts = (sel, vacio) => (vacio ? `<option value="">${vacio}</option>` : '') + D.personas.map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('');
    return {
      top: barra('Cargar vuelo', 'aeronaves', 'vuelos'),
      body: `<form id="form-vuelo" class="card" style="margin-top:14px" novalidate>
        <div class="campo"><span class="lbl">Avión del club</span>
          <div class="aviones-sel">${D.aviones.map((a) => `<button type="button" class="chip" data-act="set" data-k="vf.avion" data-v="${a.id}" aria-pressed="${f.avion === a.id}">${fotoAv(a)}<span>${esc(a.matricula)}</span></button>`).join('')}</div></div>
        <div class="campo"><span class="lbl">Tipo de vuelo</span>
          <div class="tipos">${club.tiposVuelo.map((x) => `<button type="button" class="chip" data-act="set" data-k="vf.tipo" data-v="${x.id}" aria-pressed="${f.tipo === x.id}">${esc(x.nombre)}<small>${esc(x.detalle)}</small></button>`).join('')}</div></div>
        <div class="fila2"><div class="campo"><label for="v-fecha">Fecha</label><input id="v-fecha" type="date" data-k="vf.fecha" value="${esc(f.fecha)}"></div>
          <div class="campo"><label for="v-piloto">Piloto</label><select id="v-piloto" data-k="vf.piloto">${opts(f.piloto)}</select></div></div>
        ${t.instructor ? `<div class="campo"><label for="v-instructor">Instructor</label><select id="v-instructor" data-k="vf.instructor">${opts(f.instructor, 'Elegí el instructor')}</select><span class="ayuda">El tiempo va a la columna doble comando.</span></div>` : ''}
        <div class="campo"><span class="lbl">Ruta</span><div class="ruta">
          <div class="campo" style="margin:0"><label for="v-desde" class="ayuda">Desde</label><input id="v-desde" class="mayus" type="text" maxlength="4" data-k="vf.desde" value="${esc(f.desde)}"></div>
          <span class="flecha">→</span>
          <div class="campo" style="margin:0"><label for="v-hasta" class="ayuda">Hasta</label><input id="v-hasta" class="mayus" type="text" maxlength="4" data-k="vf.hasta" value="${esc(f.hasta)}" placeholder="Ej.: TAN"></div></div>
          <span class="ayuda">${t.travesia ? 'Travesía: poné el aeródromo de destino.' : `Vuelo local: ${esc(club.aerodromo.codigo)} → ${esc(club.aerodromo.codigo)} por defecto.`}</span></div>
        <div class="fila2"><div class="campo"><label for="v-salida">Hora de salida</label><input id="v-salida" type="time" data-k="vf.salida" value="${esc(f.salida)}"></div>
          <div class="campo"><label for="v-llegada">Hora de llegada</label><input id="v-llegada" type="time" data-k="vf.llegada" value="${esc(f.llegada)}"></div></div>
        <div class="campo"><label for="v-tiempo">Tiempo de vuelo (horas)</label><input id="v-tiempo" type="text" inputmode="decimal" data-k="vf.tiempo" data-manual value="${esc(f.tiempo)}">
          <span class="ayuda">Se calcula con salida y llegada. Si el club anota el horómetro, se corrige acá.</span></div>
        <div class="fila2">
          <div class="campo"><span class="lbl">Aterrizajes</span><div class="paso"><div class="stepper"><button type="button" data-act="mas" data-k="aterrizajes" data-d="-1" aria-label="Menos aterrizajes">−</button><output class="num">${f.aterrizajes}</output><button type="button" data-act="mas" data-k="aterrizajes" data-d="1" aria-label="Más aterrizajes">+</button></div></div></div>
          <div class="campo"><span class="lbl">Toques</span><div class="paso"><div class="stepper"><button type="button" data-act="mas" data-k="toques" data-d="-1" aria-label="Menos toques">−</button><output class="num">${f.toques}</output><button type="button" data-act="mas" data-k="toques" data-d="1" aria-label="Más toques">+</button></div></div></div></div>
        <p class="ayuda" style="margin:6px 0 0;color:var(--muted)">En la planilla Anexo II va el total: ${f.aterrizajes + f.toques}.</p>
        <div class="campo"><label for="v-obs">Observaciones</label><textarea id="v-obs" data-k="vf.obs" placeholder="Opcional">${esc(f.obs)}</textarea></div>
        ${f.err ? `<div class="aviso err">${ico('alerta')}<span>${esc(f.err)}</span></div>` : ''}
        <div class="guardar"><button class="btn oro ancho" type="submit">${ico('ok')}Guardar en la hoja de ${esc(avion(f.avion).matricula)}</button></div>
      </form>`,
    };
  };

  // ===== Combustible / surtidor =====
  // Las lecturas del contador se pueden sacar de una foto (la "lee la IA") o escribir a mano.
  // Siempre se pueden editar. Los litros, la alerta y el botón se actualizan en el lugar, sin redibujar.
  const lect = (c) => {
    const ult = ultimo();
    const okA = c.antes.length === 6, okD = c.despues.length === 6;
    const a = Number(c.antes), b = Number(c.despues);
    const litros = okA && okD && b > a ? b - a : 0;
    return { ult, okA, okD, a, b, litros, errDesp: okA && okD && b <= a, saltoAntes: okA ? a - ult.despues : 0 };
  };
  const origen = (c, cual) => {
    const v = cual === 'antes' ? c.antes : c.despues;
    const foto = cual === 'antes' ? c.fotoAntes : c.fotoDespues;
    const leida = cual === 'antes' ? c.leidaAntes : c.leidaDespues;
    if (!v) return '';
    if (c.modo !== 'mano' && foto && leida) return v === leida ? '<span class="etq">leída por IA</span>' : '<span class="etq oro">corregida a mano</span>';
    return '<span class="etq">a mano</span>';
  };
  const alertaAntes = (c) => {
    const { ult, okA, a, saltoAntes } = lect(c);
    if (!okA) return '';
    return saltoAntes === 0
      ? `<div class="aviso ok">${ico('ok')}<span>Coincide con la última carga registrada (${lec(ult.despues)}, ${esc(destino(ult))}, ${dm(ult.fecha)}).</span></div>`
      : `<div class="aviso err">${ico('alerta')}<span><b>No coincide con la última registrada.</b> La última carga terminó en ${lec(ult.despues)} y ahora el contador marca ${lec(a)}: ${saltoAntes > 0 ? `salieron ${saltoAntes} L sin registrar` : 'el número es menor, revisá la lectura'}. Podés seguir; la carga queda marcada y se avisa al encargado.</span></div>`;
  };
  const errDespues = (c) => lect(c).errDesp ? `<div class="aviso err">${ico('alerta')}<span>La lectura después tiene que ser mayor que la de antes (${lec(Number(c.antes))}).</span></div>` : '';
  const resultadoCarga = (c) => {
    const { a, b, litros, saltoAntes } = lect(c);
    return litros
      ? `<div class="resultado"><b class="num">${litros} L</b><span>${lec(a)} → ${lec(b)} · quedan ${miles(stock() - litros - Math.max(0, saltoAntes))} L en el tanque</span></div>`
      : `<div class="resultado vacio"><span>Los litros se calculan solos con la lectura antes y la lectura después.</span></div>`;
  };
  const pasosCarga = (c) => {
    const { okA, litros } = lect(c);
    return `<span class="${okA ? 'hecho' : 'actual'}">Lectura antes</span><span class="${litros ? 'hecho' : okA ? 'actual' : ''}">Lectura después</span><span class="${litros ? 'actual' : ''}">Matrícula y quién</span>`;
  };
  // Actualiza en el lugar todo lo que depende de las lecturas (así no se pierde el foco ni un toque).
  function actualizarCarga() {
    const c = S.cf, set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('c-pasos', pasosCarga(c));
    set('c-etq-antes', origen(c, 'antes'));
    set('c-etq-despues', origen(c, 'despues'));
    set('c-alerta', alertaAntes(c));
    set('c-err-desp', errDespues(c));
    set('c-litros', resultadoCarga(c));
    const l = lect(c).litros;
    set('c-registrar', `${ico('ok')}${l ? `Registrar ${l} L` : 'Registrar la carga'}`);
    const demo = document.getElementById('c-demo'); if (demo) demo.hidden = !!c.antes;
  }

  V.combustible = () => {
    const c = S.cf, ult = ultimo(), st = stock(), mano = c.modo === 'mano';
    const { litros } = lect(c);
    const toma = (cual) => {
      const foto = cual === 'antes' ? c.fotoAntes : c.fotoDespues;
      if (c.leyendo !== cual && !foto) {
        return `${elegirFoto(`data-foto="${cual}"`, `${ico('camara')}<b>Sacar foto del contador</b><span>${cual === 'antes' ? 'Antes de cargar, con los números bien visibles' : 'Cuando terminás de cargar'}</span>`)}
          <button type="button" class="linkbtn" data-act="foto-ejemplo" data-v="${cual}">Usar una foto de ejemplo</button>`;
      }
      const leida = cual === 'antes' ? c.leidaAntes : c.leidaDespues;
      const img = foto && foto !== 'ejemplo'
        ? `<img src="${esc(foto)}" alt="Foto del contador ${cual === 'antes' ? 'antes' : 'después'} de cargar">`
        : DIB.contador(Number(leida || (cual === 'antes' ? ult.despues : Number(c.antes) + 35)), { roll: cual === 'despues' });
      return `<div class="foto-box">${img}<span class="marca">${foto === 'ejemplo' ? 'Foto de ejemplo' : 'Tu foto'}</span>
          ${c.leyendo === cual ? `<div class="leyendo"><span class="escaneo"></span>Leyendo el contador…</div>` : ''}</div>
        <div class="foto-acc">${elegirFoto(`data-foto="${cual}"`, `${ico('camara')}Otra foto`, 'btn sec chico')}
          <button type="button" class="btn sec chico" data-act="quitar-foto" data-v="${cual}">${ico('cerrar')}Quitar</button></div>`;
    };
    const lectura = (cual) => {
      const v = cual === 'antes' ? c.antes : c.despues;
      const ayuda = cual === 'antes'
        ? `La última carga registrada terminó en <b class="num">${lec(ult.despues)}</b>.`
        : 'El número que marca el contador al terminar.';
      return `<div class="lectura"><label class="lbl" for="c-${cual}">Lectura ${cual === 'antes' ? 'antes' : 'después'} <span id="c-etq-${cual}">${origen(c, cual)}</span></label>
        <input id="c-${cual}" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000" data-k="cf.${cual}" value="${esc(v)}">
        <span class="ayuda nota">${ayuda}${!mano && (cual === 'antes' ? c.fotoAntes : c.fotoDespues) ? ' Si algún número está mal leído, corregilo acá.' : ''}</span></div>`;
    };
    const recientes = matriculas().slice(0, 6);
    const nFotos = (c.fotoAntes ? 1 : 0) + (c.fotoDespues ? 1 : 0);
    return {
      top: barra('Cargar combustible', 'resumen', 'comb'),
      body: `<div class="contexto">${ico('qr')}<span>${esc(club.combustible.tipo)} · stock ${miles(st)} L · última lectura registrada <b class="num">${lec(ult.despues)}</b>. Puede cargar cualquiera, en cualquier avión. Esta pantalla se abre con el QR pegado en el surtidor.</span></div>
        <div class="campo modo"><span class="lbl">¿Cómo cargás las lecturas del contador?</span>
          <div class="seg grande" role="group" aria-label="Cómo cargar las lecturas"><button type="button" data-act="modo" data-v="foto" aria-pressed="${!mano}">${ico('camara')}Sacar foto</button><button type="button" data-act="modo" data-v="mano" aria-pressed="${mano}">${ico('lapiz')}Escribir a mano</button></div>
          <span class="ayuda nota">${mano ? 'Escribí los números del contador antes y después de cargar. La carga queda marcada «sin foto».' : 'La foto es opcional: la app lee el número y lo podés corregir. Sin señal, se guarda y se lee después.'}</span></div>
        <div class="pasos" id="c-pasos">${pasosCarga(c)}</div>
        <section class="card" style="margin-top:12px" id="sec-antes">
          <h3>Antes de cargar</h3>
          ${mano ? '' : toma('antes')}
          ${lectura('antes')}
          <div id="c-alerta">${alertaAntes(c)}</div>
          <button type="button" class="linkbtn" id="c-demo" data-act="dif-demo" ${c.antes ? 'hidden' : ''}>Probar con una lectura que no coincide (demo)</button>
        </section>
        <section class="card" id="sec-despues"><h3>Después de cargar</h3>
          ${mano ? '' : toma('despues')}
          ${lectura('despues')}
          <div id="c-err-desp">${errDespues(c)}</div>
        </section>
        <div id="c-litros">${resultadoCarga(c)}</div>
        <section class="card" id="sec-destino">
          <div class="campo"><label for="c-mat">Matrícula del avión</label>
            ${c.sinAvion
              ? `<input id="c-det" type="text" data-k="cf.detalle" value="${esc(c.detalle)}" aria-label="Para qué es la carga" placeholder="Ej.: bidón">`
              : `<input id="c-mat" class="mayus mat-input" type="text" list="lista-mat" autocomplete="off" autocapitalize="characters" data-k="cf.matricula" value="${esc(c.matricula)}" placeholder="LV-…">
                 <datalist id="lista-mat">${matriculas().map((m) => `<option value="${esc(m)}"></option>`).join('')}</datalist>
                 <span class="ayuda">Cualquier matrícula: del club, particular o de paso. Sugiere las que ya cargaron antes.</span>
                 <div class="chips" id="c-chips">${recientes.map((m) => `<button type="button" class="chip chico" data-act="set" data-k="cf.matricula" data-v="${esc(m)}" aria-pressed="${normMat(c.matricula) === m}">${esc(m)}</button>`).join('')}</div>`}
            <button type="button" class="chip ancho-chip" data-act="sin-avion" aria-pressed="${c.sinAvion}">Sin avión<small>bidón u otro uso</small></button></div>
          <div class="campo"><span class="lbl">¿Quién carga?</span>
            <div class="seg" role="group" aria-label="Quién carga"><button type="button" data-act="set" data-k="cf.visitante" data-v="0" aria-pressed="${!c.visitante}">Tengo cuenta</button><button type="button" data-act="set" data-k="cf.visitante" data-v="1" aria-pressed="${c.visitante}">Visitante</button></div>
            ${c.visitante
              ? `<div class="fila2"><div class="campo"><label for="c-vis-nom">Nombre</label><input id="c-vis-nom" type="text" data-k="cf.visNombre" value="${esc(c.visNombre)}"></div><div class="campo"><label for="c-vis-tel">Teléfono</label><input id="c-vis-tel" type="tel" data-k="cf.visTel" value="${esc(c.visTel)}"></div></div>
                 <div class="campo"><label for="c-vis-ori">¿De dónde venís? (opcional)</label><input id="c-vis-ori" type="text" data-k="cf.visOrigen" value="${esc(c.visOrigen)}" placeholder="Otro aeroclub, de paso, particular…"></div>
                 <p class="ayuda nota">No hace falta ser socio. La carga queda marcada para que la revise el encargado.</p>`
              : `<p class="ayuda nota">Cargando como <b>${esc(nombre(D.usuario))}</b>. Cualquier piloto puede tener cuenta, sea o no socio del club.</p>`}</div>
          ${c.err ? `<div class="aviso err">${ico('alerta')}<span>${esc(c.err)}</span></div>` : ''}
          <div class="botones"><button class="btn oro" id="c-registrar" data-act="guardar-carga">${ico('ok')}${litros ? `Registrar ${litros} L` : 'Registrar la carga'}</button></div>
          <p class="muestra">${mano || !nFotos ? 'Sin fotos: la carga queda marcada «sin foto» en los movimientos.' : nFotos === 2 ? 'Las dos fotos quedan como comprobante, en lugar de la firma.' : 'Queda una sola foto como comprobante.'}</p>
        </section>`,
    };
  };

  const avisoRepo = (r) => {
    const st = stock(), cap = club.combustible.capacidad, l = Number(r.litros) || 0, nuevo = st + l;
    return `<div class="aviso ${nuevo > cap ? 'err' : 'info'}">${ico(nuevo > cap ? 'alerta' : 'surtidor')}<span>${nuevo > cap
      ? `<b>No entra en el tanque.</b> ${miles(st)} L + ${miles(l)} L = ${miles(nuevo)} L y la capacidad es ${miles(cap)} L. Revisá los litros.`
      : `El stock pasa de <b>${miles(st)} L</b> a <b>${miles(nuevo)} L</b> (${Math.round(nuevo / cap * 100)} % del tanque).`}</span></div>`;
  };
  const fotoRemito = (r, litros) => r.foto && r.foto !== 'ejemplo'
    ? `<img src="${esc(r.foto)}" alt="Foto del remito">`
    : DIB.remito({ proveedor: r.proveedor, remito: r.remito || '0001-00046102', litros });

  V.reposicion = () => {
    const r = S.rp, l = Number(r.litros) || 0;
    const provs = [...club.proveedores, 'Otro'];
    return {
      top: barra('Reposición del tanque', 'resumen', 'comb'),
      body: `<form id="form-repo" class="card" style="margin-top:14px" novalidate>
        <div class="campo"><span class="lbl">Proveedor</span><div class="chips">${provs.map((p) => `<button type="button" class="chip" data-act="set" data-k="rp.proveedor" data-v="${esc(p)}" aria-pressed="${r.proveedor === p}">${esc(p)}</button>`).join('')}</div></div>
        <div class="fila2"><div class="campo"><label for="r-fecha">Fecha</label><input id="r-fecha" type="date" data-k="rp.fecha" value="${esc(r.fecha)}"></div>
          <div class="campo"><label for="r-litros">Litros</label><input id="r-litros" type="text" inputmode="numeric" data-k="rp.litros" value="${esc(r.litros)}"></div></div>
        <div class="fila2"><div class="campo"><label for="r-remito">N° de remito</label><input id="r-remito" type="text" data-k="rp.remito" value="${esc(r.remito)}" placeholder="0001-00046102"></div>
          <div class="campo"><label for="r-recibio">Recibió</label><select id="r-recibio" data-k="rp.recibio">${D.personas.map((p) => `<option value="${p.id}" ${p.id === r.recibio ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></div></div>
        <div class="campo"><span class="lbl">Foto del remito</span>
          ${r.foto ? `<div class="foto-box">${fotoRemito(r, l)}<span class="marca abajo">${r.foto === 'ejemplo' ? 'Foto de ejemplo' : 'Tu foto'}</span></div>
              <div class="foto-acc">${elegirFoto('data-foto="remito"', `${ico('camara')}Otra foto`, 'btn sec chico')}<button type="button" class="btn sec chico" data-act="quitar-foto" data-v="remito">${ico('cerrar')}Quitar</button></div>`
            : `${elegirFoto('data-foto="remito"', `${ico('camara')}<b>Sacar foto del remito</b><span>Queda guardada como comprobante</span>`)}
              <button type="button" class="linkbtn" data-act="foto-ejemplo" data-v="remito">Usar una foto de ejemplo</button>`}</div>
        <div id="r-aviso">${avisoRepo(r)}</div>
        ${r.err ? `<div class="aviso err">${ico('alerta')}<span>${esc(r.err)}</span></div>` : ''}
        <div class="guardar"><button class="btn oro ancho" type="submit" id="r-boton">${ico('ok')}Sumar ${miles(l)} L al stock</button></div>
      </form>
      <div class="sec-tit"><h2>Reposiciones anteriores</h2></div>
      <ul class="lista">${[...D.recargas].reverse().map((x) => `<li><button class="fila" data-act="remito" data-id="${x.id}" aria-label="Ver remito"><span class="princ"><b>${esc(x.proveedor)}</b><span>${dm(x.fecha)} · remito ${esc(x.remito)} · recibió ${esc(nombre(x.recibio))}</span></span><span class="der"><b class="num">+${miles(x.litros)} L</b><span>${ico('foto')}</span></span></button></li>`).join('')}</ul>`,
    };
  };

  // Resumen de combustible: por matrícula y por persona, de todas las aeronaves. filtro = matrícula.
  V.resumen = (filtro) => {
    const meses = [...new Set([...D.despachos, ...D.recargas].map((x) => mesDe(x.fecha)))].sort();
    const mat = filtro ? normMat(filtro) : '';
    const todos = delMes(D.despachos);
    const ds = mat ? todos.filter((d) => d.matricula === mat) : todos;
    const rs = mat ? [] : delMes(D.recargas);
    const desp = ds.reduce((s, d) => s + d.litros, 0), rep = rs.reduce((s, r) => s + r.litros, 0);
    const sinReg = ds.reduce((s, d) => s + (d.sinRegistrar || 0), 0);
    const agrupar = (fn) => { const m = new Map(); ds.forEach((d) => m.set(fn(d), (m.get(fn(d)) || 0) + d.litros)); return [...m].sort((x, y) => y[1] - x[1]); };
    const porMat = agrupar((d) => d.matricula || 'Sin avión');
    const porPersona = agrupar((d) => (d.visitante ? d.visitante.nombre + ' (vis.)' : nombre(d.persona)));
    const max = Math.max(1, ...porPersona.map((x) => x[1]), ...porMat.map((x) => x[1]));
    const fila = (k, v, cls, href) => `<${href ? `a href="${href}"` : 'div'} class="barra-fila">
      <span class="nom" title="${esc(k)}">${esc(k)}</span><span class="pista"><span class="rel ${cls}" style="width:${(v / max) * 100}%"></span></span><span class="val">${v} L</span></${href ? 'a' : 'div'}>`;
    const rev = ds.filter(revisar);
    const nm = nomMes(S.mes);
    const movs = [...ds.map((d) => ({ ...d, k: 'd' })), ...rs.map((r) => ({ ...r, k: 'r' }))].sort((x, y) => (y.fecha + (y.hora || '')).localeCompare(x.fecha + (x.hora || '')));
    return {
      top: barra(mat ? `Cargas de ${mat}` : 'Combustible', mat ? 'resumen' : '', 'comb'),
      body: `${mat ? `<div class="filtro">${ico('surtidor')}<span>Solo las cargas de <b>${esc(mat)}</b> en el surtidor.</span><a href="#resumen">Ver todo</a></div>` : tanqueCard(true)}
        <div class="meses" role="group" aria-label="Mes">${meses.map((m) => `<button class="chip" data-act="set" data-k="mes" data-v="${m}" aria-pressed="${m === S.mes}">${Mayus(nomMes(m))} ${m.slice(0, 4)}</button>`).join('')}</div>
        <div class="tres">${mat
          ? `<div class="kpi"><b class="num">${miles(desp)}</b><span>litros</span></div><div class="kpi"><b class="num">${ds.length}</b><span>cargas</span></div><div class="kpi"><b class="num">${porPersona.length}</b><span>personas</span></div>`
          : `<div class="kpi"><b class="num">${miles(desp)}</b><span>L despachados</span></div><div class="kpi"><b class="num">${miles(rep)}</b><span>L repuestos</span></div><div class="kpi"><b class="num">${ds.length}</b><span>cargas</span></div>`}</div>
        ${mat ? '' : `<section class="card" style="margin-top:14px"><h3>Por matrícula <span>todas las aeronaves</span></h3>
          <div class="barras">${porMat.map(([k, v]) => fila(k, v, k === 'Sin avión' ? 'oro' : '', k === 'Sin avión' ? '' : '#resumen-' + slug(k))).join('')}
          ${sinReg ? fila('Sin registrar', sinReg, 'err') : ''}</div>
          <p class="muestra">Tocá una matrícula para ver solo sus cargas.</p></section>`}
        <section class="card" ${mat ? 'style="margin-top:14px"' : ''}><h3>Por persona <span>${ds.length} cargas en ${nm}</span></h3>
          ${ds.length ? `<div class="barras">${porPersona.map(([k, v]) => fila(k, v, /\(vis\.\)/.test(k) ? 'oro' : '')).join('')}</div>` : '<p class="vacio">Sin cargas este mes.</p>'}</section>
        ${rev.length ? `<div class="sec-tit"><h2>Para revisar</h2><span class="etq revisar">${rev.length}</span></div>
          <ul class="lista">${rev.map((d) => `<li><button class="fila" data-act="fotos" data-id="${d.id}"><span class="princ"><b>${dm(d.fecha)} · ${esc(destino(d))} · ${d.litros} L</b><span>${d.visitante ? `Cargó un visitante: ${esc(d.visitante.nombre)}, tel. ${esc(d.visitante.tel)}` : `El contador arrancó ${d.sinRegistrar || d.diferencia} L más arriba que la carga anterior: litros sin registrar`}</span></span><span class="der">${ico('alerta')}</span></button></li>`).join('')}</ul>` : ''}
        <div class="sec-tit"><h2>Movimientos</h2>${mat ? '' : '<a href="#reposicion">Reposición</a>'}</div>
        <ul class="lista">${movs.length ? movs.map((x) => x.k === 'd' ? filaCarga(x)
          : `<li><button class="fila" data-act="remito" data-id="${x.id}"><span class="princ"><b><span class="mat">Reposición</span> ${esc(x.proveedor)}</b><span>${dm(x.fecha)} · remito ${esc(x.remito)}</span></span><span class="der"><b class="num" style="color:var(--ok)">+${miles(x.litros)} L</b><span>${ico('foto')}</span></span></button></li>`).join('') : '<li class="vacio">Sin movimientos.</li>'}</ul>
        <div class="botones"><button class="btn sec" data-act="demo" data-msg="Exporta el registro del mes a planilla de cálculo o PDF.">${ico('doc')}Exportar el mes</button></div>`,
    };
  };

  // ---------- Router ----------
  // La ruta vive en una variable; el #hash solo la refleja (para Atrás y para compartir un enlace).
  // Si el entorno no deja cambiar la URL, la navegación igual funciona.
  const deHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; } };
  let ruta = deHash() || 'inicio';
  let rutaPrevia = '';
  function render(scrollA) {
    aplicarTema();
    const h = ruta || 'inicio';
    let v = h, arg;
    if (h.startsWith('avion-')) { v = 'avion'; arg = h.slice(6); }
    if (h.startsWith('resumen-')) { v = 'resumen'; arg = h.slice(8); }
    if (!V[v]) v = 'inicio';
    const r = V[v](arg);
    const act = ['aeronaves', 'avion', 'vuelo'].includes(v) ? 'vuelos' : ['combustible', 'reposicion', 'resumen'].includes(v) ? 'comb' : 'inicio';
    document.getElementById('app').innerHTML = r.top + `<main>${r.body}</main>` + nav(act);
    const tit = { inicio: 'Inicio', aeronaves: 'Libro de vuelo', avion: arg?.toUpperCase(), vuelo: 'Cargar vuelo', combustible: 'Cargar combustible', reposicion: 'Reposición', resumen: arg ? `Combustible ${arg.toUpperCase()}` : 'Combustible' }[v];
    document.title = tit + ' · ' + club.corto;
    if (h !== rutaPrevia) { window.scrollTo(0, 0); rutaPrevia = h; }
    if (scrollA) document.getElementById(scrollA)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function ir(h) {
    ruta = h;
    try { if (deHash() !== h) history.pushState(null, '', '#' + h); } catch (e) { /* sin URL: sigue igual */ }
    render();
  }
  const desdeUrl = () => { const h = deHash() || 'inicio'; if (h !== ruta) { ruta = h; render(); } };
  addEventListener('hashchange', desdeUrl);
  addEventListener('popstate', desdeUrl);

  let tt;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = ico('ok') + '<span>' + esc(msg) + '</span>';
    t.classList.add('ver'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('ver'), 2800);
  }

  function modal(titulo, html) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><header><h2>${esc(titulo)}</h2><button class="cerrar" data-act="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></header>${html}</div>`;
    m.hidden = false; m.querySelector('.cerrar').focus();
  }

  // ---------- Estado: leer / escribir por "vf.campo" ----------
  const setK = (k, v) => { const [o, p] = k.split('.'); if (p) S[o][p] = v; else S[o] = v; };
  function recalcTiempo() {
    const f = S.vf; if (!f.salida || !f.llegada) return;
    const m = (s) => { const [h, mi] = s.split(':').map(Number); return h * 60 + mi; };
    let d = m(f.llegada) - m(f.salida); if (d < 0) d += 1440;
    f.tiempo = dec(Math.round(d / 6) / 10); f.manual = false;
    const el = document.getElementById('v-tiempo'); if (el) el.value = f.tiempo;
  }

  // Lectura simulada de una foto del contador (en la app real la lee la IA).
  function leerFoto(cual) {
    const c = S.cf;
    c.leyendo = cual; render(cual === 'antes' ? 'sec-antes' : 'sec-despues');
    setTimeout(() => {
      if (S.cf !== c) return; // se registró o se salió de la carga mientras "leía"
      const ult = ultimo();
      if (cual === 'antes') { c.antes = c.leidaAntes = lec(c.difDemo ? ult.despues + 7 : ult.despues); }
      else { c.despues = c.leidaDespues = lec((c.antes.length === 6 ? Number(c.antes) : ult.despues) + 35); }
      c.leyendo = '';
      if (ruta === 'combustible') render(cual === 'antes' ? 'sec-antes' : 'sec-despues');
    }, 1300);
  }
  function ponerFoto(cual, src) {
    if (cual === 'remito') { S.rp.foto = src; return render(); }
    const c = S.cf;
    if (cual === 'antes') c.fotoAntes = src; else c.fotoDespues = src;
    leerFoto(cual);
  }

  document.addEventListener('input', (e) => {
    const k = e.target.dataset?.k; if (!k) return;
    let v = e.target.value;
    if (k === 'cf.antes' || k === 'cf.despues') { v = v.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; }
    if (k === 'vf.desde' || k === 'vf.hasta' || k === 'cf.matricula') v = v.toUpperCase();
    setK(k, v);
    if ('manual' in e.target.dataset) S.vf.manual = true;
    if (k === 'vf.salida' || k === 'vf.llegada') recalcTiempo();
    if (k === 'cf.antes' || k === 'cf.despues') actualizarCarga();
    if (k === 'cf.matricula') document.querySelectorAll('#c-chips .chip').forEach((b) => b.setAttribute('aria-pressed', String(normMat(v) === b.dataset.v)));
    if (k === 'rp.litros') {
      document.getElementById('r-aviso').innerHTML = avisoRepo(S.rp);
      document.getElementById('r-boton').innerHTML = `${ico('ok')}Sumar ${miles(Number(S.rp.litros) || 0)} L al stock`;
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    // Fotos elegidas con el input de archivo (cámara o galería del celular)
    if (t.type === 'file') {
      const f = t.files?.[0]; if (!f) return;
      const src = URL.createObjectURL(f);
      if (t.dataset.fotoAvion) { S.fotoAvion[t.dataset.fotoAvion] = src; toast('Foto del avión cambiada'); return render(); }
      if (t.dataset.foto) return ponerFoto(t.dataset.foto, src);
      return;
    }
    const k = t.dataset?.k; if (!k) return;
    // Lecturas: el contador tiene 6 dígitos; si escribís menos, se completan con ceros adelante.
    if ((k === 'cf.antes' || k === 'cf.despues') && t.value) { const v = lec(t.value.slice(0, 6)); setK(k, v); t.value = v; actualizarCarga(); }
    if (k === 'cf.matricula') { S.cf.matricula = normMat(S.cf.matricula); t.value = S.cf.matricula; }
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'form-vuelo') guardarVuelo();
    if (e.target.id === 'form-repo') guardarRepo();
  });

  function guardarVuelo() {
    const f = S.vf, t = tipo(f.tipo);
    const tiempo = Number(String(f.tiempo).replace(',', '.'));
    f.err = !f.piloto ? 'Falta el piloto.'
      : t.instructor && !f.instructor ? 'En instrucción hay que elegir el instructor.'
      : !f.hasta ? 'Falta el aeródromo de destino.'
      : t.travesia && f.hasta === f.desde ? 'En una travesía el destino tiene que ser otro aeródromo.'
      : !(tiempo > 0) ? 'Revisá el tiempo de vuelo.' : '';
    if (f.err) return render();
    D.vuelos.push({ avion: f.avion, fecha: f.fecha, piloto: f.piloto, instructor: t.instructor ? f.instructor : undefined, tipo: f.tipo, salida: f.salida, llegada: f.llegada, desde: f.desde, hasta: f.hasta, tiempo, aterrizajes: f.aterrizajes, toques: f.toques, obs: f.obs });
    const av = f.avion; S.vf = nuevoVuelo(av); S.mes = mesDe(f.fecha); S.planilla = false;
    toast(`Vuelo guardado en la hoja de ${avion(av).matricula}`);
    ir('avion-' + av);
  }

  function guardarRepo() {
    const r = S.rp, l = Number(r.litros);
    r.err = !(l > 0) ? 'Poné los litros del remito.' : stock() + l > club.combustible.capacidad ? 'Esos litros no entran en el tanque.' : !r.foto ? 'Falta la foto del remito.' : '';
    if (r.err) return render();
    D.recargas.push({ id: 'r' + Date.now(), fecha: r.fecha, proveedor: r.proveedor, litros: l, remito: r.remito || 's/n', recibio: r.recibio, foto: r.foto });
    S.rp = nuevaRepo(); S.mes = mesDe(r.fecha);
    toast(`Se sumaron ${miles(l)} L al tanque`);
    ir('resumen');
  }

  function guardarCarga() {
    const c = S.cf, { okA, okD, a, b, litros, saltoAntes } = lect(c);
    const mat = normMat(c.matricula), mano = c.modo === 'mano';
    c.err = c.leyendo ? 'Esperá a que termine de leer la foto.'
      : !okA ? 'Falta la lectura antes: los 6 números del contador antes de cargar.'
      : !okD ? 'Falta la lectura después: los 6 números del contador al terminar.'
      : !litros ? 'La lectura después tiene que ser mayor que la de antes.'
      : !c.sinAvion && !/^[A-Z0-9]{1,3}-?[A-Z0-9]{2,5}$/.test(mat) ? 'Escribí la matrícula del avión (por ejemplo LV-NCU), o marcá "Sin avión".'
      : c.sinAvion && !c.detalle.trim() ? 'Contá para qué es la carga.'
      : c.visitante && (!c.visNombre.trim() || !c.visTel.trim()) ? 'Como visitante, dejá tu nombre y teléfono.' : '';
    if (c.err) return render(c.leyendo || !okA ? 'sec-antes' : !okD || !litros ? 'sec-despues' : 'sec-destino');
    const fa = mano ? '' : c.fotoAntes, fd = mano ? '' : c.fotoDespues;
    const corregida = (fa && c.leidaAntes && c.antes !== c.leidaAntes) || (fd && c.leidaDespues && c.despues !== c.leidaDespues);
    D.despachos.push({ id: 'd' + Date.now(), fecha: D.hoy, hora: new Date().toTimeString().slice(0, 5), matricula: c.sinAvion ? null : mat, detalle: c.sinAvion ? c.detalle.trim() : undefined,
      litros, antes: a, despues: b, persona: c.visitante ? null : D.usuario, visitante: c.visitante ? { nombre: c.visNombre.trim(), tel: c.visTel.trim(), origen: c.visOrigen.trim() } : undefined,
      sinRegistrar: saltoAntes > 0 ? saltoAntes : 0, diferencia: saltoAntes < 0 ? -saltoAntes : 0,
      foto: !!(fa || fd), fotoAntes: fa, fotoDespues: fd, corregida: !!corregida });
    const modo = c.modo; S.cf = nuevaCarga(modo); S.mes = mesDe(D.hoy);
    toast(`Carga de ${litros} L registrada${c.sinAvion ? '' : ' para ' + mat}${fa || fd ? '' : ' (sin foto)'}`);
    ir('resumen');
  }

  const punto = (t) => /\.$/.test(t) ? t : t + '.';
  // Foto de una lectura en el detalle de una carga: la foto, el dibujo de ejemplo o "sin foto".
  const fotoLectura = (src, valor, cual) => {
    const t = `${cual === 'antes' ? 'Antes' : 'Después'} · ${lec(valor)}`;
    if (!src) return `<div class="sin-foto-box">${ico('lapiz')}<b class="num">${lec(valor)}</b><span>Lectura ${cual === 'antes' ? 'antes' : 'después'}, escrita a mano. Sin foto.</span></div>`;
    if (src === 'ejemplo') return `<div class="foto-box">${DIB.contador(valor, { roll: cual === 'despues' })}<span class="marca">${t}</span></div>`;
    return `<div class="foto-box"><img src="${esc(src)}" alt="Foto del contador ${cual === 'antes' ? 'antes' : 'después'}"><span class="marca">${t}</span></div>`;
  };

  document.addEventListener('click', (e) => {
    // Enlaces internos (#ruta): se navega con la variable, aunque no se pueda tocar la URL.
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.dataset.act) { e.preventDefault(); return ir(a.getAttribute('href').slice(1) || 'inicio'); }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, c = S.cf;
    e.preventDefault();
    switch (act) {
      case 'set': {
        let v = el.dataset.v; if (el.dataset.k === 'cf.visitante') v = v === '1';
        setK(el.dataset.k, v);
        if (el.dataset.k === 'vf.tipo') { const t = tipo(v); if (t.travesia && S.vf.hasta === S.vf.desde) S.vf.hasta = ''; if (!t.travesia && !S.vf.hasta) S.vf.hasta = S.vf.desde; }
        return render();
      }
      case 'modo': c.modo = el.dataset.v; c.err = ''; return render();
      case 'sin-avion': c.sinAvion = !c.sinAvion; return render();
      case 'mas': { const k = el.dataset.k; S.vf[k] = Math.max(0, S.vf[k] + Number(el.dataset.d)); return render(); }
      case 'vuelo-en': S.vf = nuevoVuelo(el.dataset.id); return ir('vuelo');
      case 'planilla': S.planilla = el.dataset.v === '1'; return render();
      case 'dif-demo':
        c.difDemo = true;
        if (c.modo === 'mano') { c.antes = lec(ultimo().despues + 7); return render('sec-antes'); }
        return ponerFoto('antes', 'ejemplo');
      case 'foto-ejemplo': return ponerFoto(el.dataset.v, 'ejemplo');
      case 'quitar-foto': {
        const cual = el.dataset.v;
        if (cual === 'remito') S.rp.foto = '';
        else if (cual === 'antes') { c.fotoAntes = ''; c.leidaAntes = ''; } else { c.fotoDespues = ''; c.leidaDespues = ''; }
        return render(); // la lectura escrita queda; pasa a contar como "a mano"
      }
      case 'guardar-carga': return guardarCarga();
      case 'fotos': {
        const d = D.despachos.find((x) => x.id === el.dataset.id); if (!d) return;
        const f = fotosDe(d), sf = !f.antes && !f.despues;
        const ejemplo = f.antes === 'ejemplo' || f.despues === 'ejemplo';
        return modal(`${destino(d)} · ${d.litros} L`, `${sf ? `<p class="etq-linea"><span class="etq sinfoto">sin foto</span> Cargada a mano, sin fotos del contador.</p>` : ''}
          ${fotoLectura(f.antes, d.antes, 'antes')}
          ${fotoLectura(f.despues, d.despues, 'despues')}
          <p class="pie-foto">${punto(`${esc(Mayus(larga(d.fecha)))}${d.hora ? ', ' + esc(d.hora) : ''} · cargó ${esc(quien(d))}${d.visitante ? ` · tel. ${esc(d.visitante.tel)}${d.visitante.origen ? ' · ' + esc(d.visitante.origen) : ''}` : ''}`)}${d.corregida ? ' La lectura de la foto se corrigió a mano.' : ''}${ejemplo ? ' Fotos de ejemplo: en la app quedan las fotos reales como comprobante.' : ''}</p>
          ${d.sinRegistrar ? `<div class="aviso err">${ico('alerta')}<span>Antes de esta carga el contador ya había avanzado ${d.sinRegistrar} L desde la carga anterior.</span></div>` : ''}`);
      }
      case 'remito': {
        const r = D.recargas.find((x) => x.id === el.dataset.id); if (!r) return;
        const real = r.foto && r.foto !== 'ejemplo';
        return modal(`${r.proveedor} · ${miles(r.litros)} L`, `<div class="foto-box">${real ? `<img src="${esc(r.foto)}" alt="Foto del remito">` : DIB.remito(r)}<span class="marca abajo">${real ? 'Foto del remito' : 'Foto de ejemplo'}</span></div><p class="pie-foto">${esc(Mayus(larga(r.fecha)))} · remito ${esc(r.remito)} · recibió ${esc(nombre(r.recibio))}.</p>`);
      }
      case 'cerrar': document.getElementById('modal').hidden = true; return;
      case 'demo': return toast(el.dataset.msg);
      case 'club': {
        clubId = club.id === 'las-flores' ? 'demo' : 'las-flores'; club = CLUBES[clubId];
        try { localStorage.setItem('club', clubId); } catch (err) {}
        S.vf = nuevoVuelo(); S.rp = nuevaRepo();
        toast(`Tema: ${club.nombre}`); return render();
      }
    }
  });
  document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') e.target.hidden = true; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') document.getElementById('modal').hidden = true; });

  render();
}
