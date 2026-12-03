import { useState, useEffect } from 'react'
import { useAuthStore, useAuditoriaStore } from '../store/useStore'

export function useDashboard(onIniciarWizard) {
  // Extraemos datos y funciones de Zustand (Supabase)
  const { user, logout } = useAuthStore()
  const { cargarAuditorias, crearAuditoria, eliminarAuditoria, cargarAuditoriaPorId } = useAuditoriaStore()

  // Estados de UI y Modales
  const [tab, setTab] = useState('inicio') // 'inicio', 'reportes', 'continuar'
  const [showModal, setShowModal] = useState(false)
  const [newForm, setNewForm] = useState({ titulo: '', fechaProgramada: '', password: '' })
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState(null)

  // Estados de Datos
  const [auditorias, setAuditorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  // Variables para Admin y Reportes
  const isAdmin = user?.rol === 'admin'
  const [auditorFilter, setAuditorFilter] = useState('all')
  const [auditores, setAuditores] = useState([])
  const [metricas, setMetricas] = useState({})
  const [loadingMetricas, setLoadingMetricas] = useState(false)

  // Estados para Modal de Desbloqueo (Mantenemos la estructura para que la UI no rompa)
  const [showUnlockModal, setShowUnlockModal] = useState(false)
  const [selectedAuditoria, setSelectedAuditoria] = useState(null)
  const [unlockPassword, setUnlockPassword] = useState('')
  const [unlocking, setUnlocking] = useState(false)

  // 1. Cargar datos al iniciar
  useEffect(() => {
    fetchAuditorias()
  }, [])

  const fetchAuditorias = async () => {
    setLoading(true)
    const res = await cargarAuditorias()
    if (res.success) {
      setAuditorias(res.data)
    }
    setLoading(false)
  }

  // 2. Filtrado en memoria
  const auditoriasFiltradas = auditorias.filter(a => {
    const matchSearch = a.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.organizacion?.toLowerCase().includes(searchTerm.toLowerCase())
    // Agrega filtro por auditor si es admin (en el futuro)
    return matchSearch
  })

  const borradores = auditoriasFiltradas.filter(a => a.estado !== 'completada')
  const completadas = auditoriasFiltradas.filter(a => a.estado === 'completada')

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // 3. Crear Auditoría
  const handleCrear = async (e) => {
    if (e) e.preventDefault()
    setCreating(true)

    // Pasamos el título, la fecha y el password a la base de datos
    const res = await crearAuditoria(newForm.titulo, newForm.fechaProgramada, newForm.password)

    setCreating(false)
    if (res.success) {
      setShowModal(false)
      setNewForm({ titulo: '', fechaProgramada: '', password: '' })
      onIniciarWizard(res.data.id)
    } else {
      showToast('Error al crear auditoría: ' + res.error, 'error')
    }
  }

  // Continuar Auditoría
  const handleIntentarContinuar = async (param) => {
    const id = param?.id || param;

    // Buscamos la auditoría en la lista local para ver si tiene contraseña
    const auditoria = auditorias.find(a => a.id === id);

    if (auditoria && auditoria.password_hash) {
      // Si tiene contraseña registrada, abrimos tu modal y detenemos el flujo
      setSelectedAuditoria(auditoria);
      setShowUnlockModal(true);
      return;
    }

    // Si NO tiene contraseña, cargamos directo
    const res = await cargarAuditoriaPorId(id)
    if (res.success) {
      onIniciarWizard(id)
    } else {
      showToast('Error al cargar auditoría desde la nube', 'error')
    }
  }



  // 5. Eliminar Auditoría
  const handleEliminar = async (e, param) => {
    if (e && e.stopPropagation) e.stopPropagation()

    // Extraemos el ID del segundo parámetro
    const id = param?.id || param;

    const res = await eliminarAuditoria(id)
    if (res.success) {
      setAuditorias(prev => prev.filter(a => a.id !== id))
      showToast('Auditoría eliminada de Supabase')
    } else {
      showToast('Error al eliminar: ' + res.error, 'error')
    }
  }

  // Funciones pendientes de migrar a la nube
  const handleExportarCsv = () => showToast('Exportación CSV en desarrollo para la nube', 'error')
  const handleExportarExcel = () => showToast('Exportación Excel en desarrollo para la nube', 'error')

  const handleDesbloquear = async (e) => {
    e.preventDefault()
    setUnlocking(true)

    // Comparamos la contraseña (por ahora en texto plano como se está guardando)
    if (unlockPassword === selectedAuditoria.password_hash) {
      const res = await cargarAuditoriaPorId(selectedAuditoria.id)
      setUnlocking(false)

      if (res.success) {
        setShowUnlockModal(false)
        setUnlockPassword('')
        onIniciarWizard(selectedAuditoria.id)
      } else {
        showToast('Error de conexión con la nube', 'error')
      }
    } else {
      setUnlocking(false)
      showToast('Contraseña incorrecta', 'error')
    }
  }
  // Retornamos exactamente lo que DashboardPage espera pasarle a los componentes visuales
  return {
    user, isAdmin, tab, setTab, logout,
    showModal, setShowModal, newForm, setNewForm, creating, handleCrear,
    loading, borradores, completadas, auditorias,
    searchTerm, setSearchTerm, auditorFilter, setAuditorFilter, auditores,
    handleIntentarContinuar, handleEliminar,
    showUnlockModal, setShowUnlockModal, selectedAuditoria, unlockPassword, setUnlockPassword, handleDesbloquear, unlocking,
    handleExportarCsv, handleExportarExcel, metricas, loadingMetricas, toast
  }
}