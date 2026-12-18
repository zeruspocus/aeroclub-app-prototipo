// Dibujos SVG del prototipo: fotos de ejemplo de los aviones, foto simulada del
// contador del surtidor, remito, tanque e íconos.
window.DIB = (() => {
  let n = 0;
  const uid = (p) => p + ++n;

  // "Foto" de ejemplo de un avión de ala alta con rueda de cola, de perfil.
  function avion(a) {
    const [c1, c2] = a.colores;
    const g = uid('cielo'), v = uid('vid'), s = uid('som');
    return `<svg class="foto-avion" viewBox="0 0 400 225" role="img" aria-label="Foto de ejemplo de ${a.matricula}">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa8dc"/><stop offset="1" stop-color="#d6e9f8"/></linearGradient>
        <linearGradient id="${v}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#28466e"/><stop offset="1" stop-color="#7fa6cc"/></linearGradient>
        <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#${g})"/>
      <ellipse cx="300" cy="52" rx="46" ry="12" fill="#fff" opacity=".7"/><ellipse cx="270" cy="58" rx="30" ry="9" fill="#fff" opacity=".6"/>
      <path d="M0 160 Q40 146 80 154 T170 150 T260 152 T400 148 V176 H0Z" fill="#5d7f5a" opacity=".55"/>
      <path d="M0 170 Q60 160 120 166 T260 162 T400 164 V182 H0Z" fill="#4c6e45"/>
      <rect y="176" width="400" height="49" fill="#7da35a"/>
      <rect y="186" width="400" height="39" fill="#8fb466"/>
      <ellipse cx="225" cy="184" rx="125" ry="6" fill="#2d4a22" opacity=".35"/>
      <g transform="rotate(8 132 170)">
        <path d="M322 106 L336 66 Q340 62 348 64 L352 70 L346 110Z" fill="${c1}" stroke="#0003"/>
        <path d="M322 106 L336 66 Q340 62 348 64 L352 70 L346 110Z" fill="url(#${s})"/>
        <path d="M96 112 Q94 98 114 96 L190 90 L216 92 L340 104 L346 112 L214 134 Q150 142 116 136 Q96 130 96 112Z" fill="${c1}" stroke="#0003"/>
        <path d="M112 120 L214 116 L344 110 L344 113 L214 124 L112 128Z" fill="${c2}"/>
        <path d="M96 112 Q94 98 114 96 L190 90 L216 92 L340 104 L346 112 L214 134 Q150 142 116 136 Q96 130 96 112Z" fill="url(#${s})"/>
        <path d="M96 112 Q94 100 112 97 L118 97 L118 136 Q98 130 96 112Z" fill="#3a3a3a" opacity=".55"/>
        <path d="M150 99 L198 93 L204 112 L153 115Z" fill="url(#${v})" stroke="#0004"/>
        <path d="M206 94 L232 96 L232 112 L208 112Z" fill="url(#${v})" stroke="#0004"/>
        <rect x="128" y="82" width="132" height="9" rx="4" fill="${c1}" stroke="#0003"/>
        <rect x="128" y="82" width="132" height="4" rx="2" fill="#fff" opacity=".35"/>
        <path d="M168 128 L150 91 M186 126 L222 91" stroke="#555" stroke-width="2.5"/>
        <path d="M318 108 L364 106 L366 110 L320 113Z" fill="${c1}" stroke="#0003"/>
        <text x="238" y="114" font-family="Barlow, Arial, sans-serif" font-weight="800" font-size="13" fill="${c2}" transform="rotate(5 238 114)">${a.matricula}</text>
        <path d="M138 134 L128 166 M150 134 L134 166" stroke="#333" stroke-width="3"/>
        <ellipse cx="90" cy="112" rx="3" ry="27" fill="#555" opacity=".45"/>
        <path d="M90 106 Q84 112 90 118Z" fill="#444"/>
      </g>
      <path d="M337 140 L339 172" stroke="#333" stroke-width="2.5"/>
      <circle cx="339" cy="176" r="5" fill="#222"/>
      <circle cx="130" cy="170" r="11" fill="#222"/><circle cx="130" cy="170" r="4" fill="#999"/>
    </svg>`;
  }

  // Foto simulada del contador mecánico del surtidor. roll = el último rodillo a medio girar.
  function contador(lectura, { roll = false } = {}) {
    const dig = String(lectura).padStart(6, '0').split('');
    const m = uid('met'), r = uid('rod'), c = uid('clip'), vg = uid('vig');
    const celdas = dig.map((d, i) => {
      const x = 58 + i * 42;
      const sig = (Number(d) + 1) % 10;
      const ultimo = i === 5 && roll;
      return `<g clip-path="url(#${c}${i})">
        <rect x="${x}" y="92" width="36" height="58" fill="url(#${r})"/>
        ${ultimo
          ? `<text x="${x + 18}" y="114" text-anchor="middle" font-size="40" font-weight="700" fill="#f3f3ee">${d}</text><text x="${x + 18}" y="164" text-anchor="middle" font-size="40" font-weight="700" fill="#f3f3ee">${sig}</text>`
          : `<text x="${x + 18}" y="136" text-anchor="middle" font-size="40" font-weight="700" fill="#f3f3ee">${d}</text>`}
        <rect x="${x}" y="92" width="36" height="58" fill="url(#${r})" opacity=".55"/>
      </g>`;
    }).join('');
    const clips = dig.map((_, i) => `<clipPath id="${c}${i}"><rect x="${58 + i * 42}" y="92" width="36" height="58" rx="3"/></clipPath>`).join('');
    return `<svg class="foto-contador" viewBox="0 0 370 230" role="img" aria-label="Foto simulada del contador: ${dig.join('')}">
      <defs>
        <linearGradient id="${m}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9bdc2"/><stop offset=".5" stop-color="#8d939a"/><stop offset="1" stop-color="#6d737a"/></linearGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".22" stop-color="#1c1c1c" stop-opacity="0"/><stop offset=".78" stop-color="#1c1c1c" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>
        <radialGradient id="${vg}" cx=".5" cy=".5" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
        ${clips}
      </defs>
      <rect width="370" height="230" fill="#4a4f55"/>
      <g transform="rotate(-2.5 185 115)">
        <rect x="18" y="22" width="334" height="186" rx="10" fill="url(#${m})"/>
        <rect x="26" y="30" width="318" height="170" rx="6" fill="none" stroke="#ffffff55"/>
        <circle cx="34" cy="38" r="4" fill="#5b6066"/><circle cx="336" cy="38" r="4" fill="#5b6066"/><circle cx="34" cy="192" r="4" fill="#5b6066"/><circle cx="336" cy="192" r="4" fill="#5b6066"/>
        <text x="185" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="17" fill="#2a2e33" letter-spacing="3">LITROS</text>
        <rect x="48" y="84" width="274" height="74" rx="5" fill="#111"/>
        <g font-family="Arial, sans-serif">${celdas}</g>
        <rect x="48" y="84" width="274" height="74" rx="5" fill="none" stroke="#000" stroke-width="3"/>
        <text x="185" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#30353b">TOTALIZADOR</text>
        <path d="M60 86 L140 86 L80 156 L56 156Z" fill="#fff" opacity=".12"/>
      </g>
      <rect width="370" height="230" fill="url(#${vg})"/>
    </svg>`;
  }

  function remito(r) {
    return `<svg class="foto-remito" viewBox="0 0 300 220" role="img" aria-label="Foto simulada del remito">
      <rect width="300" height="220" fill="#6b5844"/>
      <g transform="rotate(2 150 110)">
        <rect x="40" y="14" width="220" height="196" fill="#fbfaf5"/>
        <text x="56" y="40" font-family="Arial" font-weight="700" font-size="14" fill="#223">${esc(r.proveedor)}</text>
        <text x="244" y="40" text-anchor="end" font-family="Arial" font-size="10" fill="#223">REMITO</text>
        <text x="56" y="58" font-family="Arial" font-size="10" fill="#445">N° ${esc(r.remito || '—')}</text>
        <line x1="56" y1="70" x2="244" y2="70" stroke="#99a"/>
        <text x="56" y="90" font-family="Arial" font-size="11" fill="#223">AVGAS 100LL</text>
        <text x="244" y="90" text-anchor="end" font-family="Arial" font-weight="700" font-size="12" fill="#223">${esc(r.litros || '')} L</text>
        ${[108, 122, 136, 150].map((y) => `<line x1="56" y1="${y}" x2="${170 + (y % 50)}" y2="${y}" stroke="#ccd" stroke-width="5"/>`).join('')}
        <path d="M150 186 q10 -20 22 -4 t24 -6 t20 8" fill="none" stroke="#2b3d8f" stroke-width="2"/>
        <line x1="140" y1="194" x2="244" y2="194" stroke="#99a"/>
      </g>
    </svg>`;
  }

  // Tanque horizontal con el nivel de combustible (AVGAS 100LL es azul).
  function tanque(stock, cap, min) {
    const p = Math.max(0, Math.min(1, stock / cap));
    const pm = min / cap;
    const top = 18, h = 104, y = top + h * (1 - p), ym = top + h * (1 - pm);
    const cl = uid('tq'), lq = uid('liq'), mt = uid('met');
    return `<svg class="tanque" viewBox="0 0 300 150" role="img" aria-label="Tanque al ${Math.round(p * 100)} %">
      <defs>
        <clipPath id="${cl}"><rect x="20" y="${top}" width="260" height="${h}" rx="52"/></clipPath>
        <linearGradient id="${lq}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa6f0"/><stop offset="1" stop-color="#1d5fb8"/></linearGradient>
        <linearGradient id="${mt}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfdbe8"/></linearGradient>
      </defs>
      <rect x="60" y="122" width="12" height="22" fill="#8a96a8"/><rect x="228" y="122" width="12" height="22" fill="#8a96a8"/>
      <rect x="20" y="${top}" width="260" height="${h}" rx="52" fill="url(#${mt})"/>
      <g clip-path="url(#${cl})">
        <rect x="20" y="${y}" width="260" height="${top + h - y}" fill="url(#${lq})"/>
        <path d="M20 ${y} Q90 ${y - 4} 150 ${y} T280 ${y}" fill="none" stroke="#bfe0ff" stroke-width="2"/>
        <line x1="20" y1="${ym}" x2="280" y2="${ym}" stroke="var(--rojo)" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="20" y="${top}" width="260" height="22" fill="#fff" opacity=".25"/>
      </g>
      <rect x="20" y="${top}" width="260" height="${h}" rx="52" fill="none" stroke="#7d8ea6" stroke-width="2"/>
      <rect x="136" y="6" width="28" height="12" rx="2" fill="#8a96a8"/>
      <text x="270" y="${ym - 5}" text-anchor="end" font-size="11" font-weight="700" fill="var(--rojo)">mínimo</text>
    </svg>`;
  }

  // Escudo genérico para un club sin logo cargado.
  function escudoGenerico(club) {
    const ini = club.nombre.replace(/aero ?club( de)?/i, '').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(club.nombre)}"><circle cx="50" cy="50" r="47" fill="#fff" stroke="${club.tema.dorado}" stroke-width="5"/><circle cx="50" cy="50" r="38" fill="${club.tema.primario}"/><text x="50" y="62" text-anchor="middle" font-family="Barlow, Arial" font-weight="800" font-size="32" fill="${club.tema.celeste}">${esc(ini)}</text></svg>`;
  }

  const P = {
    inicio: '<path d="M3 11 12 3l9 8"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
    avion: '<path d="M12 2.5c.9 0 1.4.9 1.4 2.3v4.6l7.1 4.1v2l-7.1-2.1v4.4l2 1.5v1.6L12 20l-3.4.9v-1.6l2-1.5v-4.4l-7.1 2.1v-2l7.1-4.1V4.8c0-1.4.5-2.3 1.4-2.3z"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    surtidor: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 7h4v4H7z"/><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    resumen: '<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
    camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 3 2 20.5h20z"/><path d="M12 10v4.5M12 17.5v.5"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    camion: '<path d="M2 6h11v10H2zM13 10h5l3 3.5V16h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
    foto: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
    qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 21h3"/>',
    nube: '<path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 18z"/><path d="M3 3l18 18"/>',
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  };
  const ico = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return { avion, contador, remito, tanque, escudoGenerico, ico, esc };
})();
