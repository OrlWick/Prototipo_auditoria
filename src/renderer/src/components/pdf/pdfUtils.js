export const secLabel = (v) => {
  if (v === 'si') return 'Sí'
  if (v === 'no') return 'No'
  if (v === 'parcial') return 'Parcial / Algunos'
  return v || 'No especificado'
}

export const arrStr = (arr) => (Array.isArray(arr) ? arr.join(', ') : arr || '—')

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

export const riskColorFor = (nivel) => {
  if (nivel === 'Muy Alto' || nivel === 'muy alto') return '#b91c1c'
  if (nivel === 'Alto' || nivel === 'alto') return '#ff7b00'
  if (nivel === 'Medio' || nivel === 'medio') return '#d97706'
  if (nivel === 'En Cumplimiento' || nivel === 'en cumplimiento') return '#16a34a'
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

// ── LÓGICA MODIFICADA PARA SOPORTAR LOTES/GRUPOS DE INVENTARIO ──
export const buildInventarioRows = (d3) => {
  if (!d3.grupos || !Array.isArray(d3.grupos)) return []
  
  const rows = []
  d3.grupos.forEach((g, i) => {
    const p = `Lote ${i + 1}: `
    if (g.cantidad) rows.push([`${p}Cantidad y Tipo`, `${g.cantidad}x ${g.tipoEquipo || 'No especificado'}`])
    if (g.marcaEquipo) rows.push([`${p}Marca`, arrStr(g.marcaEquipo)])
    
    // Combinamos el SO principal con la subversión
    const soText = g.sistemasOperativos ? `${g.soChips} (${g.sistemasOperativos})` : g.soChips
    if (soText) rows.push([`${p}Sistema Operativo`, soText])
    
    if (g.procesador) rows.push([`${p}Procesador / RAM`, `${arrStr(g.procesador)} | ${arrStr(g.ram)}`])
    if (g.discoDuro) rows.push([`${p}Almacenamiento`, arrStr(g.discoDuro)])
    if (g.estadoEquipos) rows.push([`${p}Estado`, g.estadoEquipos])
  })
  
  return rows.filter(([, v]) => v && v !== '—')
}

export const buildResumen = (alto, medio, muyAlto, enCumplimiento, totalAreas) => {
  const conVerbo = (n, texto) => `${n} ${n === 1 ? 'tiene' : 'tienen'} ${texto}`
  const parts = []
  if (alto > 0) parts.push(conVerbo(alto, 'violaciones de riesgo alto'))
  if (medio > 0) parts.push(conVerbo(medio, 'violaciones de riesgo medio'))
  if (muyAlto > 0) parts.push(`${muyAlto} en estado crítico`)
  const cola = parts.length ? `, ${parts.join(', ')}` : ''
  return `De ${totalAreas} áreas evaluadas, ${enCumplimiento} están en cumplimiento normativo${cola}.`
}

// Añadir al final de pdfUtils.js

export const buildSoftwareRows = (d5) => {
  if (!d5 || Object.keys(d5).length === 0) return []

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
    ['¿Licencias válidas en todo?', secLabel(d5.licenciasValidas)]
  ].filter(([, v]) => v && v !== '—' && v !== 'No especificado')
}