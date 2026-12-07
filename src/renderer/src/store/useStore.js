import { create } from 'zustand'
import { supabase } from '../config/supabaseClient'

// ─── STORE DE AUTENTICACIÓN (SUPABASE AUTH) ───
export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,

  // 1. Iniciar sesión conectándose a Supabase
  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error

    set({ user: data.user, isAuthenticated: true })
    return data
  },

  // 2. Cerrar sesión en Supabase y limpiar el estado local
  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, isAuthenticated: false })
  },

  // 3. Recuperar la sesión (ideal para llamar cuando la app arranca o se recarga)
  checkSession: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      set({ user: session.user, isAuthenticated: true })
    } else {
      set({ user: null, isAuthenticated: false })
    }
  }
}))


// ─── STORE DE AUDITORÍA ───

export const useAuditoriaStore = create((set, get) => ({
  seccionActual: 1, 
  datosWizard: {},
  auditoriaActual: null,
  isLoading: false,

  setSeccionActual: (seccion) => set({ seccionActual: seccion }),

  updateDatosWizard: (sectionNum, data) => set((state) => ({
    datosWizard: { ...state.datosWizard, [sectionNum]: data }
  })),

  // Guardar la sección actual en Supabase y pasar a la siguiente
  guardarYAvanzar: async (seccion, datos) => {
    try {
      const { auditoriaActual, datosWizard } = get()
      if (!auditoriaActual?.id) {
        throw new Error('No hay una auditoría activa seleccionada')
      }

      // 1. Mezclamos los datos de la sección actual dentro del JSON general
      const nuevosDatos = {
        ...datosWizard,
        [seccion]: datos
      }

      const siguienteSeccion = seccion < 8 ? seccion + 1 : 8
      const nuevaSeccionMax = Math.max(auditoriaActual.seccion_actual || 1, siguienteSeccion)


      const updatePayload = {
        datos_wizard: nuevosDatos,
        seccion_actual: nuevaSeccionMax 
      }

      // Si es la Sección 1, sincronizamos organización y área para que se vean en el Dashboard
      if (seccion === 1) {
        if (datos.organizacion) updatePayload.organizacion = datos.organizacion
        if (datos.area) updatePayload.area = datos.area
      }

      // Si es la última sección, marcamos la auditoría como completada
      if (seccion === 8) {
        updatePayload.estado = 'completada'
      }

      // 3. Actualizamos el registro en la nube
      const { data, error } = await supabase
        .from('auditorias')
        .update(updatePayload)
        .eq('id', auditoriaActual.id)
        .select()
        .single()

      if (error) throw error

      // 4. Actualizamos Zustand y avanzamos de sección
      set({
        auditoriaActual: data,
        datosWizard: nuevosDatos,
        seccionActual: seccion < 8 ? seccion + 1 : seccion
      })

      return { success: true, data }
    } catch (error) {
      console.error('Error guardando sección en Supabase:', error.message)
      return { success: false, error: error.message }
    }
  },


  crearAuditoria: async (titulo, fechaProgramada, password) => {
    try {
      const currentUser = useAuthStore.getState().user
      const payload = {
        titulo: titulo || 'Nueva Auditoría',
        auditor_id: currentUser?.id,
        estado: 'borrador',
        seccion_actual: 1, // <-- Nuevo
        fecha_programada: fechaProgramada,
        fecha_inicio: new Date().toISOString(), // <-- Envia la fecha
        password_hash: password,           // <-- Envia la contraseña
        datos_wizard: {}
      }

      const { data, error } = await supabase
        .from('auditorias')
        .insert(payload)
        .select()
        .single()

      if (error) throw error

      set({ auditoriaActual: data, datosWizard: {} })
      return { success: true, data }
    } catch (error) {
      console.error("Error creando auditoría:", error.message)
      return { success: false, error: error.message }
    }
  },


  cargarAuditorias: async () => {
    try {
      const currentUser = useAuthStore.getState().user
      // Por ahora, traemos todas las del usuario logueado
      const { data, error } = await supabase
        .from('auditorias')
        .select(`id, titulo, organizacion, area, estado, seccion_actual, fecha_programada, fecha_inicio, password_hash`)
        .eq('auditor_id', currentUser?.id)
        .order('fecha_inicio', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error("Error cargando auditorías:", error.message)
      return { success: false, data: [] }
    }
  },

  // Cargar una auditoría específica para editarla o ver el preview
  cargarAuditoriaPorId: async (id) => {
    try {
      const { data, error } = await supabase
        .from('auditorias')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      set({
        auditoriaActual: data,
        datosWizard: data.datos_wizard || {},
        seccionActual: data.seccion_actual || 1
      })
      return { success: true, data }
    } catch (error) {
      console.error("Error cargando auditoría:", error.message)
      return { success: false }
    }
  },

  // Guardar explícitamente el estado actual de la auditoría en Supabase (usado desde Vista Previa)
  guardarEnNube: async (titulo) => {
    try {
      const { auditoriaActual, datosWizard } = get()
      if (!auditoriaActual?.id) {
        throw new Error('No hay una auditoría activa seleccionada')
      }

      const d1 = datosWizard[1] || {}
      const updatePayload = {
        titulo: titulo || auditoriaActual.titulo || 'Auditoría TI',
        datos_wizard: datosWizard
      }
      if (d1.organizacion) updatePayload.organizacion = d1.organizacion
      if (d1.area) updatePayload.area = d1.area

      const { data, error } = await supabase
        .from('auditorias')
        .update(updatePayload)
        .eq('id', auditoriaActual.id)
        .select()
        .single()

      if (error) throw error

      set({ auditoriaActual: data })
      return { success: true, data }
    } catch (error) {
      console.error('Error guardando auditoría en la nube:', error.message)
      return { success: false, error: error.message }
    }
  },

  // Eliminar auditoría
  eliminarAuditoria: async (id) => {
    try {
      const { error } = await supabase.from('auditorias').delete().eq('id', id)
      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error("Error eliminando auditoría:", error.message)
      return { success: false, error: error.message }
    }
  },

}))