import { useState, useEffect } from 'react'
import { Building, Target, Monitor, AlertTriangle, Code, Shield, FileCheck, X, Camera, Plus, Lightbulb, Paperclip, AlertCircle, CheckCircle, Image as ImageIcon } from 'lucide-react'
import { FormCard, Field, RadioGroup, CheckboxGroup, ChipGroup } from './WizardUI'
import { useAuditoriaStore } from '../../store/useStore'
import { evaluarAuditoria } from '../../config/reglasAuditoria'

// ─── SECCIÓN 1: Datos Generales ────────────────────────────────────────
export function Seccion1DatosGenerales({ datos, onSubmit, onBack, isLoading, historial, num }) {
  const [form, setForm] = useState({ organizacion: '', area: '', auditor: '', ...datos })
  const [errors, setErrors] = useState({})

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.organizacion) errs.organizacion = 'Requerido'
    if (!form.area) errs.area = 'Requerido'
    if (!form.auditor) errs.auditor = 'Requerido'
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSubmit(form)
  }

  return (
    <FormCard titulo="Datos Generales" subtitulo="Información básica de la auditoría" icon={Building} num={num} onSubmit={handleSubmit} onBack={onBack} isLoading={isLoading}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
        <Field label="Nombre de la organización" required error={errors.organizacion}>
          <input className="input-field" list="orgs-list" placeholder="Empresa S.A." value={form.organizacion} onChange={(e) => setForm((p) => ({ ...p, organizacion: e.target.value }))} />
          {historial && (
            <datalist id="orgs-list">
              {historial.organizaciones?.map((o) => <option key={o} value={o} />)}
            </datalist>
          )}
        </Field>
        <Field label="Área / Departamento" required error={errors.area}>
          <input className="input-field" list="areas-list" placeholder="Departamento de TI" value={form.area} onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))} />
          {historial && (
            <datalist id="areas-list">
              {historial.areas?.map((a) => <option key={a} value={a} />)}
            </datalist>
          )}
        </Field>
        <Field label="Auditor" required error={errors.auditor}>
          <input className="input-field" placeholder="Nombre completo" value={form.auditor} onChange={(e) => setForm((p) => ({ ...p, auditor: e.target.value }))} />
        </Field>
      </div>
    </FormCard>
  )
}

// ─── SECCIÓN 2: Objetivos ───────────────────
const OBJ_PREDEF = [
  'Evaluar el cumplimiento de las políticas de seguridad de la información',
  'Verificar la integridad y disponibilidad de los activos de información',
  'Identificar vulnerabilidades y riesgos en la infraestructura TI'
]

export function Seccion2Objetivos({ datos, onSubmit, onBack, isLoading, num }) {

  const [objetivos, setObjetivos] = useState(
    datos.objetivos?.length > 0 ? datos.objetivos : [...OBJ_PREDEF]
  )

  const addObj = () => setObjetivos((p) => [...p, ''])
  // Cambio 2: Permitimos borrar cualquiera, sin importar si es de los primeros 3
  const removeObj = (i) => setObjetivos((p) => p.filter((_, idx) => idx !== i))
  const updateObj = (i, val) => setObjetivos((p) => { const c = [...p]; c[i] = val; return c })

  const handleSubmit = (e) => {
    e.preventDefault()
    const validos = objetivos.filter((o) => o.trim())
    
    if (validos.length < 1) {
      alert("Debes definir al menos un objetivo para continuar.")
      return
    }
    onSubmit({ objetivos: validos })
  }

  return (
    <FormCard titulo="Objetivos de la Auditoría" subtitulo="Define los objetivos principales que guiarán el informe ejecutivo" icon={Target} num={num} onSubmit={handleSubmit} onBack={onBack} isLoading={isLoading}>
      
      {/* Texto de ayuda actualizado */}
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, padding: '12px 16px', background: 'var(--accent-soft)', border: '1px solid rgba(71,133,255,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Lightbulb size={14} color="var(--accent-secondary)" />
        Puedes editar, eliminar o añadir nuevos objetivos según las necesidades de tu auditoría.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {objetivos.map((obj, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-hover)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
              {i + 1}
            </div>
            
            {/* Todos los objetivos ahora usan textarea y tienen botón de borrar */}
            <div style={{ flex: 1, display: 'flex', gap: 10 }}>
              <textarea 
                className="input-field" 
                rows={2} 
                placeholder="Escribe el objetivo de la auditoría..." 
                value={obj} 
                onChange={(e) => updateObj(i, e.target.value)} 
                style={{ flex: 1, resize: 'vertical' }} 
              />
              <button 
                type="button" 
                onClick={() => removeObj(i)} 
                className="btn-danger" 
                style={{ padding: '0 12px', height: 'fit-content', borderRadius: 8, opacity: objetivos.length <= 1 ? 0.5 : 1 }} 
                title="Eliminar objetivo"
                disabled={objetivos.length <= 1} // Evitamos que borren absolutamente todos (debe quedar 1)
              >
                <X size={16} />
              </button>
            </div>

          </div>
        ))}
      </div>
      
      <button type="button" onClick={addObj} style={{ fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '12px', background: 'transparent', border: '1px dashed var(--accent)', borderRadius: 8, color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = 'var(--accent-glow)' }} onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}>
        <Plus size={16} /> Añadir objetivo
      </button>
    </FormCard>
  )
}

// ─── SECCIÓN 3: Inventario ────────────────────────────────────────────

const defaultGroup = {
  cantidad: '',
  tipoEquipo: '',
  marcaEquipo: '',
  sistemasOperativos: '',
  soChips: '', // Cambiado a string vacío ya que es selección única (multi={false})
  ram: '',
  discoDuro: '',
  procesador: '',
  estadoEquipos: '',
  anoFabricacion: '',
  tipoRed: '',
  tieneMonitor: ''
}

// ── DICCIONARIO DE VERSIONES DE SO ─────────────────────────────────────────
const VERSIONES_SO = {
  'Windows 7/8 (obsoleto)': [
    'Windows 7 Starter', 'Windows 7 Home Basic', 'Windows 7 Home Premium', 
    'Windows 7 Professional', 'Windows 7 Enterprise', 'Windows 7 Ultimate', 'Windows 7 Pro'
  ],
  'Windows 10': [
    'Windows 10 Home', 'Windows 10 Pro', 'Windows 10 Enterprise', 
    'Windows 10 Education', 'Windows 10 Pro Education', 'Windows 10 LTSC / LTSB (Long-Term Servicing Channel)'
  ],
  'Windows 11': [
    'Windows 11 26H2', 'Windows 11 26H1', 'Windows 11 25H2', 
    'Windows 11 24H2', 'Windows 11 23H2', 'Windows 11 22H2'
  ],
  'Ubuntu / Linux': [
    'Ubuntu', 'Linux Mint', 'Zorin OS', 'Debian', 'Kali Linux', 'Lubuntu / Puppy Linux'
  ],
  'macOS': [
    '27 Golden Gate', '26 Tahoe', '15 Sequoia', '14 Sonoma', '13 Ventura', '12 Monterey', '11 Big Sur'
  ]
}

export function Seccion3Inventario({ datos, onSubmit, onBack, isLoading, num }) {
  const [cantidadGrupos, setCantidadGrupos] = useState(datos.grupos ? datos.grupos.length : 1)
  const [grupos, setGrupos] = useState(datos.grupos?.length > 0 ? datos.grupos : [{ ...defaultGroup }])

  const handleCantidadChange = (e) => {
    const val = parseInt(e.target.value) || 1
    const numGrupos = Math.max(1, val)
    setCantidadGrupos(numGrupos)

    setGrupos((prev) => {
      if (numGrupos > prev.length) {
        const nuevos = Array(numGrupos - prev.length).fill().map(() => ({ ...defaultGroup }))
        return [...prev, ...nuevos]
      } else if (numGrupos < prev.length) {
        return prev.slice(0, numGrupos)
      }
      return prev
    })
  }

  const updateGroup = (index, key, val) => {
    setGrupos((prev) => {
      const nuevosGrupos = [...prev]
      nuevosGrupos[index] = { ...nuevosGrupos[index], [key]: val }
      return nuevosGrupos
    })
  }

  // Función especial para manejar el cambio de SO Principal y limpiar la subversión
  const handleSOChange = (index, val) => {
    setGrupos((prev) => {
      const nuevos = [...prev]
      // Actualizamos el SO principal y vaciamos la versión específica para evitar incongruencias
      nuevos[index] = { ...nuevos[index], soChips: val, sistemasOperativos: '' }
      return nuevos
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ grupos })
  }

  return (
    <FormCard titulo="Inventario de Equipos" subtitulo="Caracterización técnica fragmentada por lotes o grupos" icon={Monitor} num={num} onSubmit={handleSubmit} onBack={onBack} isLoading={isLoading}>
      
      <div style={{ marginBottom: 28, padding: 20, background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--accent)' }}>
        <Field label="¿Cuántos grupos o lotes distintos de equipos vas a auditar?" required>
          <input 
            className="input-field" 
            type="number" 
            min="1" 
            max="20"
            placeholder="Ej: 2" 
            value={cantidadGrupos} 
            onChange={handleCantidadChange} 
            required 
          />
        </Field>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {grupos.map((g, i) => (
          <div key={i} style={{ border: '1px solid var(--border)', padding: 24, borderRadius: 12, background: 'var(--bg-primary)' }}>
            
            <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{i + 1}</div>
              Características del Grupo {i + 1}
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px', marginBottom: 16 }}>
              <Field label="Cantidad de equipos en este grupo" required>
                <input className="input-field" type="number" min="1" placeholder="Ej: 5" value={g.cantidad} onChange={(e) => updateGroup(i, 'cantidad', e.target.value)} required />
              </Field>
              <Field label="Año de fabricación promedio">
                <input className="input-field" type="number" min="2000" max="2026" placeholder="Ej: 2019" value={g.anoFabricacion} onChange={(e) => updateGroup(i, 'anoFabricacion', e.target.value)} />
              </Field>
            </div>

            <ChipGroup label="Tipo de equipo" options={['PC de Escritorio', 'Laptop', 'Workstation', 'All-in-One', 'Mixto']} selected={g.tipoEquipo} onChange={(v) => updateGroup(i, 'tipoEquipo', v)} multi={false} />
            <ChipGroup label="Marca de los equipos" options={['Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'Apple', 'Toshiba', 'Samsung', 'Vit']} selected={g.marcaEquipo} onChange={(v) => updateGroup(i, 'marcaEquipo', v)} multi={false} />
            
            
            <ChipGroup label="Sistema Operativo principal" options={Object.keys(VERSIONES_SO)} selected={g.soChips} onChange={(v) => handleSOChange(i, v)} multi={false} />
            
            <div style={{ marginBottom: 16 }}>
              <Field label="Versión específica del SO (opcional)">
                <select 
                  className="input-field" 
                  value={g.sistemasOperativos} 
                  onChange={(e) => updateGroup(i, 'sistemasOperativos', e.target.value)} 
                  disabled={!g.soChips}
                  style={{ cursor: g.soChips ? 'pointer' : 'not-allowed', appearance: 'auto' }}
                >
                  <option value="">
                    {g.soChips ? "-- Selecciona la versión específica --" : "Primero selecciona un Sistema Operativo arriba"}
                  </option>
                  
                  {(VERSIONES_SO[g.soChips] || []).map(ver => (
                    <option key={ver} value={ver}>{ver}</option>
                  ))}
                </select>
              </Field>
            </div>

            <ChipGroup label="Memoria RAM" options={['2 GB', '4 GB', '8 GB', '16 GB', '32 GB', '64 GB']} selected={g.ram} onChange={(v) => updateGroup(i, 'ram', v)} multi={false} />
            <ChipGroup label="Almacenamiento interno" options={['128 GB SSD', '256 GB SSD', '512 GB SSD', '1 TB SSD', '500 GB HDD', '1 TB HDD', '2 TB HDD']} selected={g.discoDuro} onChange={(v) => updateGroup(i, 'discoDuro', v)} multi={false} />
            <ChipGroup label="Procesadores presentes" options={['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9']} selected={g.procesador} onChange={(v) => updateGroup(i, 'procesador', v)} multi={false} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px', marginTop: 16 }}>
              <ChipGroup label="Estado general" options={['Óptimo', 'Aceptable', 'Deteriorado', 'Obsoleto']} selected={g.estadoEquipos} onChange={(v) => updateGroup(i, 'estadoEquipos', v)} multi={false} />
              <ChipGroup label="Tipo de red" options={['Ethernet (IP Fija)', 'Wi-Fi (IP Dinámica)']} selected={g.tipoRed} onChange={(v) => updateGroup(i, 'tipoRed', v)} multi={false} />
            </div>
            
          </div>
        ))}
      </div>
    </FormCard>
  )
}

// ─── SECCIÓN 4: Estado Físico ─────────────────────────────────────────

export function Seccion4EstadoFisico({ datos, onSubmit, onBack, isLoading, num }) {
  // Nota: Ya no necesitamos pasar auditoriaId aquí, lo resolveremos al final del Wizard.
  const { datosWizard } = useAuditoriaStore()
  const gruposInventario = datosWizard[3]?.grupos || []

  const [danosPorGrupo, setDanosPorGrupo] = useState(datos.danosPorGrupo || {})
  const [lotesSeleccionados, setLotesSeleccionados] = useState(
    datos.danosPorGrupo ? Object.keys(datos.danosPorGrupo).map(Number) : []
  )
  const [obsGenerales, setObsGenerales] = useState(datos.observacionesGenerales || '')

  const opcionesLotes = gruposInventario.map((g, i) => {
    const procesador = g.procesador || 'Proc. no definido'
    const so = g.soChips || 'SO no definido'
    // ⚠️ Asegúrate de que esto esté en una sola línea continua, sin saltos extraños
    return `Lote ${i + 1} (${procesador} - ${so})`
  })

  const handleLotesChange = (selectedNames) => {
    const selectedIndices = selectedNames.map(name => opcionesLotes.indexOf(name))
    setLotesSeleccionados(selectedIndices)
    setDanosPorGrupo(prev => {
      const nuevo = { ...prev }
      Object.keys(nuevo).forEach(key => { if (!selectedIndices.includes(Number(key))) delete nuevo[key] })
      selectedIndices.forEach(idx => { if (!nuevo[idx]) nuevo[idx] = { cantidad: 0, equipos: [] } })
      return nuevo
    })
  }

  const handleCantidadCambio = (loteIdx, strValor) => {
    const max = parseInt(gruposInventario[loteIdx]?.cantidad) || 0
    let numValor = parseInt(strValor) || 0
    if (numValor > max) numValor = max
    if (numValor < 0) numValor = 0

    setDanosPorGrupo(prev => {
      const loteData = prev[loteIdx] || { cantidad: 0, equipos: [] }
      const equiposNuevos = [...(loteData.equipos || [])]
      // Agregamos preview: null para manejar la miniatura visual
      while (equiposNuevos.length < numValor) equiposNuevos.push({ descripcion: '', fotoPath: '', preview: null })
      return { ...prev, [loteIdx]: { cantidad: numValor, equipos: equiposNuevos.slice(0, numValor) } }
    })
  }

  const updateEquipo = (loteIdx, eqIdx, field, value) => {
    setDanosPorGrupo(prev => {
      const loteData = prev[loteIdx]
      const equiposAct = [...loteData.equipos]
      equiposAct[eqIdx] = { ...equiposAct[eqIdx], [field]: value }
      return { ...prev, [loteIdx]: { ...loteData, equipos: equiposAct } }
    })
  }

  // ─── NUEVA FUNCIÓN PARA SELECCIONAR Y PREVISUALIZAR IMAGEN NATIVAMENTE ───
  const handleImageSelect = (loteIdx, eqIdx, e) => {
    const file = e.target.files[0]
    if (!file) return

    const realPath = file.path // 💡 Propiedad exclusiva de Electron (Ruta absoluta en Windows)
    const previewUrl = URL.createObjectURL(file) // 💡 Crea una miniatura temporal en memoria al instante

    setDanosPorGrupo(prev => {
      const loteData = prev[loteIdx]
      const equiposAct = [...loteData.equipos]
      equiposAct[eqIdx] = { 
        ...equiposAct[eqIdx], 
        fotoPath: realPath,  // La ruta que el backend usará para copiar después
        preview: previewUrl  // La URL segura para mostrar en la interfaz ahora mismo
      }
      return { ...prev, [loteIdx]: { ...loteData, equipos: equiposAct } }
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const totalDanos = Object.values(danosPorGrupo).reduce((acc, lote) => acc + (lote.cantidad || 0), 0)
    onSubmit({ tieneDanos: totalDanos > 0 ? 'si' : 'no', danosPorGrupo, observacionesGenerales: obsGenerales })
  }

  const nombresSeleccionados = lotesSeleccionados.map(idx => opcionesLotes[idx])

  return (
    <FormCard titulo="Estado Físico" subtitulo="Condición física segmentada por lotes" icon={AlertTriangle} num={num} onSubmit={handleSubmit} onBack={onBack} isLoading={isLoading}>
      
      {gruposInventario.length > 0 ? (
        <>
          <ChipGroup label="¿Qué lote(s) de equipos presenta(n) daños físicos?" options={opcionesLotes} selected={nombresSeleccionados} onChange={handleLotesChange} multi={true} />

          {lotesSeleccionados.map((loteIdx) => {
            const maxLote = parseInt(gruposInventario[loteIdx].cantidad) || 0
            const loteData = danosPorGrupo[loteIdx] || { cantidad: 0, equipos: [] }

            return (
              <div key={loteIdx} style={{ marginTop: 24, padding: 20, background: 'rgba(71,133,255,0.05)', border: '1px solid rgba(71,133,255,0.2)', borderRadius: 12 }}>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)', marginBottom: 16 }}>Lote {loteIdx + 1}</h4>
                
                <Field label={`¿Cuántos equipos de este lote están dañados? (Máximo: ${maxLote})`} required>
                  <input className="input-field" type="number" min="1" max={maxLote} value={loteData.cantidad || ''} onChange={(e) => handleCantidadCambio(loteIdx, e.target.value)} style={{ maxWidth: 200, background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '8px 12px', borderRadius: '6px' }} required />
                </Field>

                {loteData.equipos.map((eq, eqIdx) => (
                  <div key={eqIdx} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, marginBottom: 12, marginTop: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 10 }}>Equipo #{eqIdx + 1} del Lote {loteIdx + 1}</div>
                    
                    <Field label="Descripción del daño" required>
                      <textarea className="input-field" rows={2} placeholder="Ej: Pantalla estrellada, carcasa rota..." value={eq.descripcion} onChange={(e) => updateEquipo(loteIdx, eqIdx, 'descripcion', e.target.value)} style={{ resize: 'vertical' }} required />
                    </Field>
                    
                    {/* ─── ZONA DE CARGA DE IMAGEN CON MINIATURA ─── */}
                    <div>
                      <label className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Camera size={13} style={{ opacity: 0.5 }} /> Fotografía de evidencia</label>
                      <div style={{ position: 'relative', overflow: 'hidden', padding: eq.preview ? '12px' : '20px', border: '1px dashed var(--border)', borderRadius: 8, background: 'var(--bg-secondary)', transition: 'all 0.2s' }}>
                        
                        {/* Input invisible flotante para capturar clics en todo el recuadro */}
                        <input type="file" accept="image/png, image/jpeg, image/jpg" onChange={(e) => handleImageSelect(loteIdx, eqIdx, e)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }} title="Haz clic para seleccionar una imagen" />

                        {eq.preview || eq.fotoPath ? (
                          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                            <img src={eq.preview || `file://${eq.fotoPath}`} alt="Evidencia" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} onError={(e) => { e.target.style.display = 'none' }} />
                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: 13, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                                <CheckCircle size={14} /> Imagen seleccionada
                              </span>
                              <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, wordBreak: 'break-all' }}>{eq.fotoPath}</p>
                              <span style={{ fontSize: 11, color: 'var(--accent)', textDecoration: 'underline', marginTop: 4, display: 'inline-block' }}>Clic para cambiar imagen</span>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                              <ImageIcon size={20} />
                            </div>
                            <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>Haz clic o arrastra una imagen aquí</span>
                            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>PNG, JPG hasta 5MB</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </>
      ) : (
        <div style={{ padding: 20, background: 'var(--warning-soft)', color: 'var(--warning)', borderRadius: 8, marginBottom: 20, fontSize: 14 }}>
          No se ha definido ningún inventario. Regresa a la sección anterior y define los equipos primero.
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <Field label="Observaciones generales sobre el estado físico">
          <textarea className="input-field" rows={3} placeholder="Observaciones adicionales..." value={obsGenerales} onChange={(e) => setObsGenerales(e.target.value)} style={{ resize: 'vertical' }} />
        </Field>
      </div>
    </FormCard>
  )
}