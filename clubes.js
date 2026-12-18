// Configuración por club (multi-club).
// Todo lo que cambia de un aeroclub a otro sale de acá: nombre, aeródromo,
// escudo, colores, tipos de vuelo, tanque y proveedores. La app no tiene
// nada de Las Flores escrito en el código.
window.CLUBES = {
  'las-flores': {
    id: 'las-flores',
    nombre: 'Aero Club Las Flores',
    corto: 'AC Las Flores',
    aerodromo: { codigo: 'FLO', nombre: 'Las Flores, Buenos Aires' },
    escudo: 'clubes/las-flores/escudo-con-cinta.png',
    icono: 'clubes/las-flores/escudo-redondo.png',
    // Paleta sacada del escudo
    tema: {
      primario: '#0d2c6c', // azul marino de las estrellas
      celeste: '#97c7f7',  // cinta y escarapela
      dorado: '#f6c400',   // hélice: para destacar
      rojo: '#d81e5b',     // cinta del lema: solo errores
    },
    combustible: { tipo: 'AVGAS 100LL', capacidad: 1500, minimo: 250 },
    tiposVuelo: [
      { id: 'INS', nombre: 'Instrucción', detalle: 'doble comando', escuela: 'doble', instructor: true },
      { id: 'SOL', nombre: 'Solo', detalle: 'alumno solo', escuela: 'solo' },
      { id: 'ENT', nombre: 'Entrenamiento', detalle: 'piloto habilitado' },
      { id: 'TRA', nombre: 'Travesía', detalle: 'otro destino', travesia: true },
      { id: 'BAU', nombre: 'Bautismo', detalle: 'con pasajero' },
      { id: 'PRU', nombre: 'Prueba', detalle: 'mantenimiento' },
    ],
    proveedores: ['AeroGalvez', 'YPF (camión)'],
  },

  // Club de muestra, solo para mostrar que la misma app toma otro escudo y otros colores.
  'demo': {
    id: 'demo',
    nombre: 'Aeroclub de Ejemplo',
    corto: 'AC Ejemplo',
    aerodromo: { codigo: 'EJM', nombre: 'Aeródromo de ejemplo' },
    escudo: null,
    icono: null,
    tema: { primario: '#1f3d2b', celeste: '#cfe3c8', dorado: '#e07a1f', rojo: '#c62828' },
    combustible: { tipo: 'AVGAS 100LL', capacidad: 1000, minimo: 150 },
    tiposVuelo: [
      { id: 'INS', nombre: 'Instrucción', detalle: 'doble comando', escuela: 'doble', instructor: true },
      { id: 'SOL', nombre: 'Solo', detalle: 'alumno solo', escuela: 'solo' },
      { id: 'ENT', nombre: 'Entrenamiento', detalle: 'piloto habilitado' },
      { id: 'TRA', nombre: 'Travesía', detalle: 'otro destino', travesia: true },
      { id: 'REM', nombre: 'Remolque', detalle: 'planeadores' },
    ],
    proveedores: ['YPF (camión)'],
  },
};
