export const secLabel = (v) => {
  if (v === 'si' || v === 'Sí' || v === 'sí' || v === 'SI') return 'Sí'
  if (v === 'no' || v === 'No' || v === 'NO') return 'No'
  if (v === 'parcial' || v === 'Parcial') return 'Parcial / Algunos'
  return v || 'No especificado'
}

export const arrStr = (arr) => {
  if (Array.isArray(arr)) return arr.length > 0 ? arr.filter(Boolean).join(', ') : '—'
  return arr || '—'
}

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

export const formatRisk = (r) =>
  r
    ? r
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ')
    : ''

export const riskColorFor = (nivel) => {
  const n = (nivel || '').toLowerCase()
  if (n === 'muy alto') return '#b91c1c'
  if (n === 'alto') return '#ff7b00'
  if (n === 'medio') return '#d97706'
  if (n === 'en cumplimiento') return '#16a34a'
  return '#16a34a'
}

export const objetivoGeneral =
  'Evaluar y verificar políticas, controles, procedimientos y seguridad en los recursos dedicados al manejo de la información en las estaciones de trabajo; su utilización, eficiencia y seguridad de la institución, a fin de que por medio del señalamiento de cursos alternativos se logre una utilización más eficiente y segura de la información que servirá para una adecuada toma de decisiones.'

export const alcancesPredeterminados = [
  'Sistemas Operativos y Licencias: Versiones de Windows/Linux instaladas y el estado de sus actualizaciones.',
  'Formación del personal: Capacitación sobre el uso correcto de los sistemas de información.',
  'Sistemas de Información: Bases de datos de producción, el software central y las estaciones de trabajo de los usuarios.',
  'Infraestructura y Redes: Servidores, firewalls, normativas de seguridad ambiental.'
]

// ── INVENTARIO POR LOTES/GRUPOS (SECCIÓN 3) PARA PDF Y VISTA PREVIA ──
export const buildInventarioRows = (d3 = {}) => {
  if (Array.isArray(d3.grupos) && d3.grupos.length > 0) {
    const rows = []
    d3.grupos.forEach((g, i) => {
      const p = `Lote ${i + 1}: `
      if (g.cantidad || g.tipoEquipo) {
        const cant = g.cantidad ? `${g.cantidad}x ` : ''
        rows.push([`${p}Cantidad y Tipo`, `${cant}${g.tipoEquipo || 'No especificado'}`])
      }
      if (g.marcaEquipo) rows.push([`${p}Marca`, arrStr(g.marcaEquipo)])

      const soText = g.sistemasOperativos
        ? `${g.soChips || ''} (${g.sistemasOperativos})`.trim()
        : g.soChips
      if (soText) rows.push([`${p}Sistema Operativo`, soText])

      const procRam = [arrStr(g.procesador), arrStr(g.ram)]
        .filter((x) => x && x !== '—')
        .join(' | ')
      if (procRam) rows.push([`${p}Procesador / RAM`, procRam])

      if (g.discoDuro) rows.push([`${p}Almacenamiento`, arrStr(g.discoDuro)])
      if (g.anoFabricacion) rows.push([`${p}Año de fabricación`, String(g.anoFabricacion)])
      if (g.tipoRed) rows.push([`${p}Tipo de conexión`, arrStr(g.tipoRed)])
      if (g.estadoEquipos) rows.push([`${p}Estado general`, g.estadoEquipos])
    })

    return rows.filter(([, v]) => v && v !== '—')
  }

  // Respaldo para estructura plana heredada
  return [
    ['Total de equipos', d3.totalEquipos],
    ['Tipo de equipo', d3.tipoEquipo],
    ['Marca(s)', arrStr(d3.marcaEquipo)],
    ['Sistema Operativo', d3.sistemasOperativos || arrStr(d3.soChips)],
    ['Memoria RAM', arrStr(d3.ram)],
    ['Almacenamiento', arrStr(d3.discoDuro)],
    ['Procesador(es)', arrStr(d3.procesador)],
    ['Año de fabricación', d3.anoFabricacion],
    ['Tipo de conexión', arrStr(d3.tipoRed)],
    ['Estado general', d3.estadoEquipos]
  ].filter(([, v]) => v && v !== '—')
}

// ── RESUMEN DE INVENTARIO CONSOLIDADO PARA WORD (.DOCX) ──
export const buildInventarioWordSummary = (d3 = {}) => {
  if (Array.isArray(d3.grupos) && d3.grupos.length > 0) {
    const grupos = d3.grupos
    const totalNum = grupos.reduce((acc, g) => acc + (parseInt(g.cantidad, 10) || 0), 0)

    const consolidarCampo = (getter) => {
      const valoresPorLote = grupos
        .map((g, i) => {
          const val = getter(g)
          if (!val || val === '—') return null
          return grupos.length > 1 ? `Lote ${i + 1}: ${val}` : String(val)
        })
        .filter(Boolean)
      return valoresPorLote.length > 0 ? valoresPorLote.join(' | ') : 'No especificado'
    }

    return {
      totalEquipos: String(totalNum),
      tipoEquipos: consolidarCampo((g) =>
        g.tipoEquipo ? `${g.tipoEquipo}${g.cantidad ? ` (${g.cantidad})` : ''}` : ''
      ),
      marca: consolidarCampo((g) => arrStr(g.marcaEquipo)),
      so: consolidarCampo((g) =>
        g.sistemasOperativos
          ? `${g.soChips || ''} (${g.sistemasOperativos})`.trim()
          : arrStr(g.soChips)
      ),
      ram: consolidarCampo((g) => arrStr(g.ram)),
      disco: consolidarCampo((g) => arrStr(g.discoDuro)),
      procesador: consolidarCampo((g) => arrStr(g.procesador)),
      anoFabricacion: consolidarCampo((g) => g.anoFabricacion),
      tipoRed: consolidarCampo((g) => arrStr(g.tipoRed)),
      estadoEquipos: consolidarCampo((g) => g.estadoEquipos)
    }
  }

  return {
    totalEquipos: d3.totalEquipos || '0',
    tipoEquipos: d3.tipoEquipo || 'No especificado',
    marca: arrStr(d3.marcaEquipo) !== '—' ? arrStr(d3.marcaEquipo) : 'No especificado',
    so:
      d3.sistemasOperativos ||
      (arrStr(d3.soChips) !== '—' ? arrStr(d3.soChips) : 'No especificado'),
    ram: arrStr(d3.ram) !== '—' ? arrStr(d3.ram) : 'No especificado',
    disco: arrStr(d3.discoDuro) !== '—' ? arrStr(d3.discoDuro) : 'No especificado',
    procesador: arrStr(d3.procesador) !== '—' ? arrStr(d3.procesador) : 'No especificado',
    anoFabricacion: d3.anoFabricacion || 'No especificado',
    tipoRed: arrStr(d3.tipoRed) !== '—' ? arrStr(d3.tipoRed) : 'No especificado',
    estadoEquipos: d3.estadoEquipos || 'No especificado'
  }
}

// ── ESTADO FÍSICO Y DAÑOS POR LOTE (SECCIÓN 4) ──
export const buildDanosList = (d4 = {}) => {
  const equiposDanados = []
  if (d4?.danosPorGrupo && typeof d4.danosPorGrupo === 'object') {
    Object.keys(d4.danosPorGrupo).forEach((loteIdx) => {
      const lote = d4.danosPorGrupo[loteIdx]
      if (lote && Array.isArray(lote.equipos)) {
        lote.equipos.forEach((eq, eqIdx) => {
          if (eq && (eq.descripcion || eq.fotoPath)) {
            equiposDanados.push({
              key: `${loteIdx}-${eqIdx}`,
              loteIdx: Number(loteIdx),
              loteName: `Lote ${parseInt(loteIdx, 10) + 1}`,
              eqNum: eqIdx + 1,
              descripcion: eq.descripcion || 'Sin descripción registrada.',
              fotoPath: eq.fotoPath || ''
            })
          }
        })
      }
    })
  }

  const observacionesGenerales = (d4?.observacionesGenerales || '').trim()
  const tieneDanos = d4?.tieneDanos === 'si' || equiposDanados.length > 0

  return {
    tieneDanos,
    equiposDanados,
    observacionesGenerales
  }
}

export const buildResumen = (alto, medio, muyAlto, enCumplimiento, totalAreas) => {
  const conVerbo = (n, texto) => `${n} ${n === 1 ? 'tiene' : 'tienen'} ${texto}`
  const parts = []
  if (muyAlto > 0) parts.push(`${muyAlto} en estado crítico`)
  if (alto > 0) parts.push(conVerbo(alto, 'violaciones de riesgo alto'))
  if (medio > 0) parts.push(conVerbo(medio, 'violaciones de riesgo medio'))
  const cola = parts.length ? `, ${parts.join(', ')}` : ''
  return `De ${totalAreas} áreas evaluadas, ${enCumplimiento} están en cumplimiento normativo${cola}.`
}

export const buildResumenRiesgosWord = (alto, medio, muyAlto) => {
  const conVerbo = (n, texto) => `${n} ${n === 1 ? 'presenta' : 'presentan'} ${texto}`
  const parts = []
  if (muyAlto > 0) parts.push(`${muyAlto} ${muyAlto === 1 ? 'está' : 'están'} en estado crítico`)
  if (alto > 0) parts.push(conVerbo(alto, 'violaciones de riesgo alto'))
  if (medio > 0) parts.push(conVerbo(medio, 'violaciones de riesgo medio'))
  return parts.length > 0
    ? parts.join(', ')
    : 'sin hallazgos de riesgo ni incumplimientos registrados'
}

// ── SOFTWARE INSTALADO Y LICENCIAS (SECCIÓN 5) ──
export const buildSoftwareRows = (d5 = {}) => {
  if (!d5 || Object.keys(d5).length === 0) return []

  const sinLicencia =
    (d5.licenciasValidas === 'No' || d5.licenciasValidas === 'no') &&
    Array.isArray(d5.programasSinLicencia) &&
    d5.programasSinLicencia.length > 0
      ? arrStr(d5.programasSinLicencia)
      : null

  return [
    ['Lector y Editor de PDF', d5.pdf],
    ['Compresor de archivos', d5.compresor],
    ['Ofimática', d5.ofimatica],
    ['Antivirus', d5.antivirus],
    ['VPN', d5.vpn],
    ['Navegadores', arrStr(d5.navegadores)],
    ['Mensajería y reuniones', arrStr(d5.mensajeria)],
    ['Nube y respaldo', arrStr(d5.nube)],
    ['Asistencia remota', arrStr(d5.remota)],
    ['¿Licencias válidas en todo?', secLabel(d5.licenciasValidas || d5.tieneLicencias)],
    ['Programas sin licencia válida', sinLicencia]
  ].filter(([, v]) => v && v !== '—' && v !== 'No especificado')
}