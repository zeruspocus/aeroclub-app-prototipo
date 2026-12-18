// Datos de ejemplo para el prototipo (no hay backend).
// Dos sistemas separados: el libro de vuelo (solo aviones del club) y el combustible del surtidor
// (cualquier persona, cualquier matrícula). Los 3 vuelos del 16 y 17/12 en LV-NCU y las lecturas del
// surtidor siguen las planillas en papel. Todos los nombres de personas son inventados (salvo el usuario,
// Martín D.). Los modelos de LV-YGE y LV-IMS, LV-ROC, LV-OSP y los visitantes son de ejemplo.
window.DATOS = (() => {
  const personas = [
    { id: 'martin', nombre: 'Martín D.', rol: 'Piloto' },
    { id: 'roldan', nombre: 'Roldán', rol: 'Instructor' },
    { id: 'quiroga', nombre: 'Quiroga', rol: 'Encargado de combustible' },
    { id: 'medina', nombre: 'Medina', rol: 'Piloto' },
    { id: 'sosa', nombre: 'Sosa', rol: 'Alumno' },
    { id: 'acosta', nombre: 'Acosta', rol: 'Alumno' },
  ];

  // ---- Libro de vuelo: solo los aviones del club ----
  const aviones = [
    { id: 'lv-ncu', matricula: 'LV-NCU', modelo: 'Piper PA-11', apodo: 'Cub Special', colores: ['#f2c230', '#1b1b1b'], horas: 3184.6 },
    { id: 'lv-yge', matricula: 'LV-YGE', modelo: 'Aero Boero AB-115', apodo: 'Escuela', colores: ['#f6f5f0', '#c8323c'], horas: 5021.3 },
    { id: 'lv-ims', matricula: 'LV-IMS', modelo: 'Cessna 150', apodo: 'Entrenamiento', colores: ['#f6f5f0', '#1f4fa0'], horas: 6410.8 },
  ];

  // aterrizajes = completos; toques = touch & go. En la planilla Anexo II va la suma.
  const vuelos = [
    { avion: 'lv-ims', fecha: '2026-12-05', piloto: 'medina', tipo: 'ENT', salida: '17:40', llegada: '18:40', desde: 'FLO', hasta: 'FLO', tiempo: 1.0, aterrizajes: 1, toques: 1, obs: '' },
    { avion: 'lv-yge', fecha: '2026-12-09', piloto: 'quiroga', tipo: 'ENT', salida: '18:00', llegada: '19:10', desde: 'FLO', hasta: 'FLO', tiempo: 1.2, aterrizajes: 1, toques: 2, obs: '' },
    { avion: 'lv-ncu', fecha: '2026-12-10', piloto: 'quiroga', tipo: 'PRU', salida: '08:30', llegada: '08:50', desde: 'FLO', hasta: 'FLO', tiempo: 0.3, aterrizajes: 1, toques: 0, obs: 'Prueba después del service de 50 h' },
    { avion: 'lv-ncu', fecha: '2026-12-12', piloto: 'roldan', tipo: 'BAU', salida: '17:00', llegada: '17:20', desde: 'FLO', hasta: 'FLO', tiempo: 0.3, aterrizajes: 1, toques: 0, obs: 'Bautismo, 1 pasajero' },
    { avion: 'lv-ncu', fecha: '2026-12-13', piloto: 'medina', tipo: 'TRA', salida: '09:00', llegada: '10:20', desde: 'FLO', hasta: 'TAN', tiempo: 1.3, aterrizajes: 1, toques: 0, obs: '' },
    { avion: 'lv-ncu', fecha: '2026-12-13', piloto: 'medina', tipo: 'TRA', salida: '15:10', llegada: '16:25', desde: 'TAN', hasta: 'FLO', tiempo: 1.3, aterrizajes: 1, toques: 0, obs: '' },
    { avion: 'lv-yge', fecha: '2026-12-14', piloto: 'acosta', instructor: 'roldan', tipo: 'INS', salida: '09:30', llegada: '10:30', desde: 'FLO', hasta: 'FLO', tiempo: 1.0, aterrizajes: 1, toques: 6, obs: 'Circuitos' },
    { avion: 'lv-ncu', fecha: '2026-12-15', piloto: 'sosa', tipo: 'SOL', salida: '10:30', llegada: '11:35', desde: 'FLO', hasta: 'FLO', tiempo: 1.1, aterrizajes: 1, toques: 5, obs: 'Primer solo de circuitos' },
    { avion: 'lv-ims', fecha: '2026-12-16', piloto: 'roldan', tipo: 'ENT', salida: '18:00', llegada: '18:40', desde: 'FLO', hasta: 'FLO', tiempo: 0.7, aterrizajes: 1, toques: 2, obs: '' },
    // Estos tres vienen de la planilla en papel de LV-NCU
    { avion: 'lv-ncu', fecha: '2026-12-16', piloto: 'martin', instructor: 'roldan', tipo: 'INS', salida: '19:10', llegada: '19:50', desde: 'FLO', hasta: 'FLO', tiempo: 0.8, aterrizajes: 1, toques: 3, obs: '' },
    { avion: 'lv-ncu', fecha: '2026-12-16', piloto: 'martin', tipo: 'ENT', salida: '20:00', llegada: '20:25', desde: 'FLO', hasta: 'FLO', tiempo: 0.4, aterrizajes: 1, toques: 2, obs: '' },
    { avion: 'lv-ncu', fecha: '2026-12-17', piloto: 'martin', tipo: 'ENT', salida: '07:00', llegada: '07:56', desde: 'FLO', hasta: 'FLO', tiempo: 0.9, aterrizajes: 2, toques: 4, obs: '' },
    { avion: 'lv-yge', fecha: '2026-12-18', piloto: 'quiroga', tipo: 'ENT', salida: '08:10', llegada: '09:05', desde: 'FLO', hasta: 'FLO', tiempo: 0.9, aterrizajes: 2, toques: 3, obs: '' },
  ];

  // ---- Combustible (sistema aparte del libro de vuelo) ----
  // Despachos del surtidor, de más viejo a más nuevo. La matrícula es texto libre:
  // carga cualquiera, en cualquier avión (del club, particulares, de paso). matricula null = bidón / sin avión.
  // persona = quien tiene cuenta; visitante = quien carga sin cuenta (nombre y teléfono).
  // foto: false = lecturas escritas a mano, sin fotos del contador.
  // sinRegistrar = litros que faltan entre el "después" anterior y el "antes" de esta carga.
  const despachos = [
    { fecha: '2026-11-25', hora: '10:05', matricula: 'LV-NCU', litros: 35, persona: 'quiroga' },
    { fecha: '2026-11-27', hora: '16:40', matricula: 'LV-YGE', litros: 40, persona: 'medina' },
    { fecha: '2026-11-28', hora: '09:15', matricula: 'LV-IMS', litros: 20, persona: 'roldan' },
    { fecha: '2026-11-29', hora: '11:00', matricula: 'LV-ALU', litros: 30, persona: 'acosta' },
    { fecha: '2026-12-01', hora: '09:20', matricula: 'LV-NCU', litros: 38, persona: 'quiroga' },
    { fecha: '2026-12-03', hora: '17:30', matricula: 'LV-YGE', litros: 40, persona: 'roldan' },
    { fecha: '2026-12-05', hora: '17:20', matricula: 'LV-IMS', litros: 25, persona: 'medina', foto: false },
    { fecha: '2026-12-06', hora: '10:10', matricula: 'LV-NCU', litros: 33, persona: 'roldan' },
    { fecha: '2026-12-07', hora: '12:45', matricula: 'LV-ROC', litros: 30, visitante: { nombre: 'Carlos Ruiz', tel: '2244 555-0142', origen: 'De paso, viene de TAN' } },
    { fecha: '2026-12-09', hora: '17:45', matricula: 'LV-YGE', litros: 35, persona: 'quiroga' },
    { fecha: '2026-12-09', hora: '18:30', matricula: null, detalle: 'Bidón', litros: 5, persona: 'roldan' },
    { fecha: '2026-12-10', hora: '08:10', matricula: 'LV-NCU', litros: 44, persona: 'quiroga' },
    { fecha: '2026-12-11', hora: '15:20', matricula: 'LV-ALU', litros: 20, persona: 'acosta', foto: false },
    { fecha: '2026-12-13', hora: '08:30', matricula: 'LV-NCU', litros: 26, persona: 'sosa', sinRegistrar: 5 },
    { fecha: '2026-12-14', hora: '09:00', matricula: 'LV-YGE', litros: 30, persona: 'medina' },
    { fecha: '2026-12-14', hora: '11:40', matricula: 'LV-OSP', litros: 25, foto: false, visitante: { nombre: 'Lucía Benítez', tel: '2244 555-0187', origen: 'Avión particular' } },
    { fecha: '2026-12-15', hora: '10:00', matricula: 'LV-NCU', litros: 40, persona: 'quiroga' },
    { fecha: '2026-12-16', hora: '17:40', matricula: 'LV-IMS', litros: 15, persona: 'roldan' },
    { fecha: '2026-12-17', hora: '18:50', matricula: 'LV-YGE', litros: 60, persona: 'quiroga' },
    { fecha: '2026-12-18', hora: '07:40', matricula: 'LV-NCU', litros: 42, persona: 'quiroga' },
  ];
  // Lecturas del contador mecánico: la última carga termina en 080712 (como en la planilla).
  let lectura = 80712;
  for (let i = despachos.length - 1; i >= 0; i--) {
    const d = despachos[i];
    d.despues = lectura;
    d.antes = lectura - d.litros;
    lectura = d.antes - (d.sinRegistrar || 0);
  }
  despachos.forEach((d, i) => (d.id = 'd' + i));

  const recargas = [
    { id: 'r1', fecha: '2026-12-03', proveedor: 'AeroGalvez', litros: 700, remito: '0001-00045821', recibio: 'roldan' },
    { id: 'r2', fecha: '2026-12-11', proveedor: 'YPF (camión)', litros: 500, remito: 'Camión 962', recibio: 'quiroga' },
  ];

  return { hoy: '2026-12-18', usuario: 'martin', stockInicial: 330, personas, aviones, vuelos, despachos, recargas };
})();
